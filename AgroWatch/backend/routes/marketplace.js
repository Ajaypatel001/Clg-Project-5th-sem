const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');
const { generateOrderNumber } = require('../services/tokenGenerator');
const { createNotification } = require('../services/notificationService');

// ==================
// GET ALL SEED LISTINGS (with filters)
// ==================
router.get('/listings', async (req, res) => {
  try {
    const { crop_type, season, organic, search, seller_id } = req.query;
    let query = `
      SELECT sl.*, u.name AS seller_name, u.location AS seller_location, u.mobile AS seller_phone,
             COALESCE(AVG(sr.rating), 0) AS avg_rating, COUNT(sr.id) AS review_count
      FROM seed_listings sl
      JOIN users u ON sl.seller_id = u.id
      LEFT JOIN seed_reviews sr ON sr.listing_id = sl.id
    `;
    const conditions = [];
    const params = [];

    if (crop_type && crop_type !== 'all') {
      conditions.push('sl.crop_type LIKE ?');
      params.push(`%${crop_type}%`);
    }
    if (season && season !== 'all') {
      conditions.push('sl.season = ?');
      params.push(season);
    }
    if (organic === 'true') {
      conditions.push('sl.is_organic = TRUE');
    }
    if (seller_id) {
      conditions.push('sl.seller_id = ?');
      params.push(parseInt(seller_id));
    }
    if (search) {
      conditions.push('(sl.title LIKE ? OR sl.variety LIKE ? OR sl.company LIKE ? OR sl.location LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY sl.id ORDER BY sl.created_at DESC';

    const [listings] = await pool.query(query, params);
    res.json(listings);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get seed listings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// CREATE SEED LISTING (Sell Seeds)
// ==================
router.post('/listings', auth, async (req, res) => {
  try {
    const {
      title, company, crop_type, variety, season,
      price_per_unit, unit, pack_size, stock_qty,
      germination_rate, yield_per_acre, is_organic, is_certified,
      location, image_url, description
    } = req.body;

    if (!title || !crop_type || !price_per_unit) {
      return res.status(400).json({ message: 'Title, crop type, and price are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO seed_listings
        (seller_id, title, company, crop_type, variety, season, price_per_unit, unit, pack_size, stock_qty, germination_rate, yield_per_acre, is_organic, is_certified, location, image_url, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        company || 'Independent Farmer',
        crop_type,
        variety || null,
        season || 'Rabi',
        Number(price_per_unit),
        unit || 'kg',
        pack_size || '1 kg',
        stock_qty !== undefined ? Number(stock_qty) : 50,
        germination_rate ? Number(germination_rate) : 90,
        yield_per_acre || null,
        Boolean(is_organic),
        is_certified !== undefined ? Boolean(is_certified) : true,
        location || null,
        image_url || null,
        description || null
      ]
    );

    res.status(201).json({ message: 'Seed listing published', id: result.insertId });
  } catch (error) {
    console.error('Create seed listing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE / DELETE SEED LISTING (Seller or Admin)
// ==================
router.put('/listings/:id', auth, async (req, res) => {
  try {
    const { price_per_unit, stock_qty, status, description } = req.body;
    const [result] = await pool.query(
      `UPDATE seed_listings
       SET price_per_unit = COALESCE(?, price_per_unit),
           stock_qty = COALESCE(?, stock_qty),
           status = COALESCE(?, status),
           description = COALESCE(?, description)
       WHERE id = ? AND seller_id = ?`,
      [
        price_per_unit !== undefined ? Number(price_per_unit) : null,
        stock_qty !== undefined ? Number(stock_qty) : null,
        status ?? null,
        description ?? null,
        req.params.id,
        req.user.id
      ]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Listing not found' });
    res.json({ message: 'Listing updated' });
  } catch (error) {
    console.error('Update seed listing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/listings/:id', auth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const [result] = isAdmin
      ? await pool.query('DELETE FROM seed_listings WHERE id = ?', [req.params.id])
      : await pool.query('DELETE FROM seed_listings WHERE id = ? AND seller_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Listing not found' });
    res.json({ message: 'Listing deleted' });
  } catch (error) {
    console.error('Delete seed listing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// PLACE SEED ORDER
// ==================
router.post('/orders', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { items, delivery_address, contact_phone, payment_method, notes } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !delivery_address || !contact_phone) {
      conn.release();
      return res.status(400).json({ message: 'Items, delivery address, and phone are required' });
    }

    await conn.beginTransaction();

    // Group items by seller
    const listingIds = items.map(i => i.listing_id);
    const [listings] = await conn.query(
      `SELECT * FROM seed_listings WHERE id IN (${listingIds.map(() => '?').join(',')}) FOR UPDATE`,
      listingIds
    );
    const listingMap = new Map(listings.map(l => [l.id, l]));

    const bySeller = new Map();
    for (const item of items) {
      const listing = listingMap.get(Number(item.listing_id));
      const qty = Number(item.quantity || 1);
      if (!listing) {
        await conn.rollback();
        conn.release();
        return res.status(404).json({ message: `Listing ${item.listing_id} not found` });
      }
      if (listing.stock_qty < qty) {
        await conn.rollback();
        conn.release();
        return res.status(400).json({ message: `Insufficient stock for ${listing.title}` });
      }
      if (!bySeller.has(listing.seller_id)) bySeller.set(listing.seller_id, []);
      bySeller.get(listing.seller_id).push({ listing, qty });
    }

    const createdOrders = [];
    for (const [sellerId, sellerItems] of bySeller.entries()) {
      const totalAmount = sellerItems.reduce((sum, x) => sum + Number(x.listing.price_per_unit) * x.qty, 0);
      const orderNumber = generateOrderNumber();

      const [orderRes] = await conn.query(
        `INSERT INTO seed_orders (order_number, buyer_id, seller_id, total_amount, delivery_address, contact_phone, payment_method, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderNumber, req.user.id, sellerId, totalAmount, delivery_address, contact_phone, payment_method || 'cod', notes || null]
      );

      for (const { listing, qty } of sellerItems) {
        await conn.query(
          'INSERT INTO seed_order_items (order_id, listing_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
          [orderRes.insertId, listing.id, qty, listing.price_per_unit]
        );
        await conn.query(
          `UPDATE seed_listings
           SET stock_qty = stock_qty - ?,
               status = CASE WHEN stock_qty - ? <= 0 THEN 'out_of_stock' ELSE status END
           WHERE id = ?`,
          [qty, qty, listing.id]
        );
      }

      createdOrders.push({ id: orderRes.insertId, order_number: orderNumber, seller_id: sellerId, total_amount: totalAmount });

      await createNotification({
        userId: sellerId,
        type: 'order',
        title: 'New Seed Order Received',
        message: `Order ${orderNumber} placed for ₹${totalAmount.toFixed(2)}.`,
        link: '/orders'
      });
    }

    await conn.commit();
    conn.release();
    res.status(201).json({ message: 'Order placed successfully', orders: createdOrders });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Place seed order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// GET MY ORDERS (Buyer & Seller views)
// ==================
router.get('/orders/my', auth, async (req, res) => {
  try {
    const [buying] = await pool.query(
      `SELECT o.*, u.name AS seller_name, u.location AS seller_location
       FROM seed_orders o JOIN users u ON o.seller_id = u.id
       WHERE o.buyer_id = ? ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    const [selling] = await pool.query(
      `SELECT o.*, u.name AS buyer_name, u.location AS buyer_location
       FROM seed_orders o JOIN users u ON o.buyer_id = u.id
       WHERE o.seller_id = ? ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    const allIds = [...buying, ...selling].map(o => o.id);
    const itemsMap = new Map();
    if (allIds.length > 0) {
      const [items] = await pool.query(
        `SELECT oi.*, sl.title, sl.crop_type, sl.unit, sl.pack_size
         FROM seed_order_items oi
         JOIN seed_listings sl ON oi.listing_id = sl.id
         WHERE oi.order_id IN (${allIds.map(() => '?').join(',')})`,
        allIds
      );
      for (const item of items) {
        if (!itemsMap.has(item.order_id)) itemsMap.set(item.order_id, []);
        itemsMap.get(item.order_id).push(item);
      }
    }

    res.json({
      buying: buying.map(o => ({ ...o, items: itemsMap.get(o.id) || [] })),
      selling: selling.map(o => ({ ...o, items: itemsMap.get(o.id) || [] }))
    });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json({ buying: [], selling: [] });
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE ORDER STATUS (Seller or Buyer cancel)
// ==================
router.put('/orders/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const [orders] = await pool.query('SELECT * FROM seed_orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) return res.status(404).json({ message: 'Order not found' });
    const order = orders[0];

    const isSeller = Number(order.seller_id) === Number(req.user.id);
    const isBuyer = Number(order.buyer_id) === Number(req.user.id);
    if (!isSeller && !(isBuyer && status === 'cancelled')) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    await pool.query('UPDATE seed_orders SET status = ? WHERE id = ?', [status, req.params.id]);

    const notifyTarget = isSeller ? order.buyer_id : order.seller_id;
    await createNotification({
      userId: notifyTarget,
      type: 'order',
      title: `Order ${order.order_number} ${status.toUpperCase()}`,
      message: `Your seed order status was updated to ${status}.`,
      link: '/orders'
    });

    res.json({ message: 'Order status updated', status });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// REVIEWS FOR LISTING
// ==================
router.get('/listings/:id/reviews', async (req, res) => {
  try {
    const [reviews] = await pool.query(
      `SELECT sr.*, u.name AS reviewer_name, u.location AS reviewer_location
       FROM seed_reviews sr JOIN users u ON sr.user_id = u.id
       WHERE sr.listing_id = ? ORDER BY sr.created_at DESC`,
      [req.params.id]
    );
    res.json(reviews);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get seed reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/listings/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating between 1 and 5 is required' });
    }
    const [result] = await pool.query(
      'INSERT INTO seed_reviews (listing_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, Number(rating), comment || null]
    );
    res.status(201).json({ message: 'Review added', id: result.insertId });
  } catch (error) {
    console.error('Add seed review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
