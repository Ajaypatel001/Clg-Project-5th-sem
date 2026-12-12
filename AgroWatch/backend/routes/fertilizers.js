const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth, adminAuth } = require('../middleware/auth');
const { generateFertilizerBookingRef, generatePaymentRef } = require('../services/tokenGenerator');
const { createNotification } = require('../services/notificationService');

// ==================
// PUBLIC / FARMER: LIST FERTILIZER PRODUCTS & CENTERS
// ==================
router.get('/products', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT * FROM fertilizer_products WHERE is_active = TRUE ORDER BY name ASC'
    );
    res.json(products);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get fertilizer products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/centers', async (req, res) => {
  try {
    const [centers] = await pool.query(
      'SELECT * FROM fertilizer_centers WHERE is_active = TRUE ORDER BY name ASC'
    );
    const [stocks] = await pool.query(
      `SELECT fcs.*, fp.name AS product_name, fp.type AS product_type
       FROM fertilizer_center_stock fcs
       JOIN fertilizer_products fp ON fcs.product_id = fp.id`
    );

    const stockMap = new Map();
    for (const s of stocks) {
      if (!stockMap.has(s.center_id)) stockMap.set(s.center_id, []);
      stockMap.get(s.center_id).push(s);
    }

    res.json(centers.map(c => ({ ...c, stocks: stockMap.get(c.id) || [] })));
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get fertilizer centers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/stock', async (req, res) => {
  try {
    const { center_id, product_id } = req.query;
    if (!center_id || !product_id) {
      return res.status(400).json({ message: 'center_id and product_id are required' });
    }
    const [rows] = await pool.query(
      'SELECT stock_qty FROM fertilizer_center_stock WHERE center_id = ? AND product_id = ?',
      [Number(center_id), Number(product_id)]
    );
    res.json({ stock_qty: rows[0]?.stock_qty ?? 0 });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json({ stock_qty: 0 });
    console.error('Get fertilizer stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARMER: MY FERTILIZER BOOKINGS
// ==================
router.get('/bookings', auth, async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT fb.*, fp.name AS product_name, fp.type AS product_type, fp.unit,
              fc.name AS center_name, fc.district, fc.address,
              cc.crop_name, cc.variety AS crop_variety
       FROM fertilizer_bookings fb
       JOIN fertilizer_products fp ON fb.product_id = fp.id
       JOIN fertilizer_centers fc ON fb.center_id = fc.id
       LEFT JOIN crop_cycles cc ON fb.crop_cycle_id = cc.id
       WHERE fb.user_id = ?
       ORDER BY fb.created_at DESC`,
      [req.user.id]
    );
    res.json(bookings);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get fertilizer bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARMER: CREATE FERTILIZER BOOKING (Transactional Stock Reservation)
// ==================
router.post('/bookings', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { crop_cycle_id, product_id, center_id, quantity, collection_date, time_slot } = req.body;
    const qty = Number(quantity);

    if (!product_id || !center_id || !qty || qty <= 0 || !collection_date || !time_slot) {
      conn.release();
      return res.status(400).json({ message: 'Product, distribution center, valid quantity, collection date, and time slot are required' });
    }

    await conn.beginTransaction();

    // 1. Check duplicate active booking for same farmer, product, date, and slot
    const [dups] = await conn.query(
      `SELECT id FROM fertilizer_bookings
       WHERE user_id = ? AND product_id = ? AND center_id = ? AND collection_date = ? AND time_slot = ?
         AND status NOT IN ('Rejected', 'Cancelled')
       FOR UPDATE`,
      [req.user.id, Number(product_id), Number(center_id), collection_date, time_slot]
    );
    if (dups.length > 0) {
      await conn.rollback();
      conn.release();
      return res.status(409).json({ message: 'You already have an active booking for this fertilizer and time slot.' });
    }

    // 2. Check center daily slot capacity
    const [centerRows] = await conn.query(
      'SELECT * FROM fertilizer_centers WHERE id = ? AND is_active = TRUE FOR UPDATE',
      [Number(center_id)]
    );
    if (centerRows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Selected distribution center is unavailable' });
    }
    const center = centerRows[0];

    const [dayBookings] = await conn.query(
      `SELECT COUNT(*) AS cnt FROM fertilizer_bookings
       WHERE center_id = ? AND collection_date = ? AND status NOT IN ('Rejected', 'Cancelled')`,
      [Number(center_id), collection_date]
    );
    if (dayBookings[0].cnt >= center.daily_capacity) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: 'Selected distribution center is at full capacity for this date.' });
    }

    // 3. Lock product & stock row to prevent race condition / overselling
    const [prodRows] = await conn.query('SELECT * FROM fertilizer_products WHERE id = ? AND is_active = TRUE', [Number(product_id)]);
    if (prodRows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Fertilizer product not found' });
    }
    const product = prodRows[0];

    const [stockRows] = await conn.query(
      'SELECT * FROM fertilizer_center_stock WHERE center_id = ? AND product_id = ? FOR UPDATE',
      [Number(center_id), Number(product_id)]
    );
    const availableStock = stockRows[0]?.stock_qty ?? 0;
    if (availableStock < qty) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: `Insufficient stock at ${center.name}. Available: ${availableStock} ${product.unit}` });
    }

    // 4. Deduct stock atomically
    await conn.query(
      'UPDATE fertilizer_center_stock SET stock_qty = stock_qty - ? WHERE center_id = ? AND product_id = ?',
      [qty, Number(center_id), Number(product_id)]
    );

    const bookingRef = generateFertilizerBookingRef();
    const totalAmount = Number(product.price_per_unit) * qty;

    const [result] = await conn.query(
      `INSERT INTO fertilizer_bookings
        (booking_ref, user_id, crop_cycle_id, product_id, center_id, quantity, collection_date, time_slot, total_amount, status, booking_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'demo')`,
      [bookingRef, req.user.id, crop_cycle_id || null, Number(product_id), Number(center_id), qty, collection_date, time_slot, totalAmount]
    );

    // 5. Record demo payment ledger entry
    const paymentRef = generatePaymentRef();
    await conn.query(
      `INSERT INTO farmer_payments (payment_ref, user_id, category, reference_code, amount, payment_method, status, booking_mode, notes)
       VALUES (?, ?, 'fertilizer', ?, ?, 'Demo Pay-at-Center', 'pending', 'demo', ?)`,
      [paymentRef, req.user.id, bookingRef, totalAmount, `${product.name} × ${qty} (${center.name})`]
    );

    await conn.commit();
    conn.release();

    await createNotification({
      userId: req.user.id,
      type: 'fertilizer',
      title: `Fertilizer Booking Submitted: ${bookingRef}`,
      message: `${qty} × ${product.name} reserved at ${center.name} for ${collection_date} (${time_slot}) [Demo Mode].`,
      link: '/fertilizers'
    });

    res.status(201).json({
      message: 'Fertilizer booking submitted (Demo Simulation)',
      id: result.insertId,
      booking_ref: bookingRef,
      total_amount: totalAmount,
      status: 'Pending',
      booking_mode: 'demo'
    });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Create fertilizer booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARMER: CANCEL ELIGIBLE BOOKING (Restores Stock Atomically)
// ==================
router.put('/bookings/:id/cancel', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(
      'SELECT * FROM fertilizer_bookings WHERE id = ? AND user_id = ? FOR UPDATE',
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Booking not found' });
    }
    const booking = rows[0];
    if (!['Pending', 'Approved', 'Ready for Collection'].includes(booking.status)) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: `Cannot cancel booking with status: ${booking.status}` });
    }

    await conn.query("UPDATE fertilizer_bookings SET status = 'Cancelled' WHERE id = ?", [booking.id]);
    await conn.query(
      'UPDATE fertilizer_center_stock SET stock_qty = stock_qty + ? WHERE center_id = ? AND product_id = ?',
      [booking.quantity, booking.center_id, booking.product_id]
    );
    await conn.query(
      "UPDATE farmer_payments SET status = 'cancelled' WHERE reference_code = ? AND user_id = ?",
      [booking.booking_ref, req.user.id]
    );

    await conn.commit();
    conn.release();

    await createNotification({
      userId: req.user.id,
      type: 'fertilizer',
      title: `Booking Cancelled: ${booking.booking_ref}`,
      message: 'Your fertilizer booking was cancelled and reserved stock has been released.',
      link: '/fertilizers'
    });

    res.json({ message: 'Booking cancelled and stock restored', status: 'Cancelled' });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Cancel fertilizer booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// ADMIN: MANAGE PRODUCTS, CENTERS, STOCK & BOOKINGS
// ==================
router.get('/admin/overview', auth, adminAuth, async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM fertilizer_products ORDER BY id DESC');
    const [centers] = await pool.query('SELECT * FROM fertilizer_centers ORDER BY id DESC');
    const [stocks] = await pool.query(
      `SELECT fcs.*, fp.name AS product_name, fc.name AS center_name
       FROM fertilizer_center_stock fcs
       JOIN fertilizer_products fp ON fcs.product_id = fp.id
       JOIN fertilizer_centers fc ON fcs.center_id = fc.id`
    );
    const [bookings] = await pool.query(
      `SELECT fb.*, u.name AS farmer_name, u.mobile AS farmer_mobile,
              fp.name AS product_name, fp.unit, fc.name AS center_name,
              cc.crop_name
       FROM fertilizer_bookings fb
       JOIN users u ON fb.user_id = u.id
       JOIN fertilizer_products fp ON fb.product_id = fp.id
       JOIN fertilizer_centers fc ON fb.center_id = fc.id
       LEFT JOIN crop_cycles cc ON fb.crop_cycle_id = cc.id
       ORDER BY fb.created_at DESC`
    );
    res.json({ products, centers, stocks, bookings });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json({ products: [], centers: [], stocks: [], bookings: [] });
    console.error('Admin fertilizer overview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin/products', auth, adminAuth, async (req, res) => {
  try {
    const { name, type, unit, price_per_unit, subsidized_note, description } = req.body;
    if (!name || !type || !price_per_unit) {
      return res.status(400).json({ message: 'Name, type, and price are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO fertilizer_products (name, type, unit, price_per_unit, subsidized_note, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, type, unit || '50 kg Bag', Number(price_per_unit), subsidized_note || null, description || null]
    );
    res.status(201).json({ message: 'Product added', id: result.insertId });
  } catch (error) {
    console.error('Admin add fertilizer product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin/centers', auth, adminAuth, async (req, res) => {
  try {
    const { name, district, state, address, daily_capacity } = req.body;
    if (!name || !district || !state) {
      return res.status(400).json({ message: 'Center name, district, and state are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO fertilizer_centers (name, district, state, address, daily_capacity) VALUES (?, ?, ?, ?, ?)',
      [name, district, state, address || null, daily_capacity ? Number(daily_capacity) : 60]
    );
    res.status(201).json({ message: 'Distribution center added', id: result.insertId });
  } catch (error) {
    console.error('Admin add fertilizer center error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/admin/stock', auth, adminAuth, async (req, res) => {
  try {
    const { center_id, product_id, stock_qty } = req.body;
    if (!center_id || !product_id || stock_qty === undefined) {
      return res.status(400).json({ message: 'center_id, product_id, and stock_qty required' });
    }
    await pool.query(
      `INSERT INTO fertilizer_center_stock (center_id, product_id, stock_qty)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE stock_qty = VALUES(stock_qty)`,
      [Number(center_id), Number(product_id), Math.max(0, Number(stock_qty))]
    );
    res.json({ message: 'Stock updated' });
  } catch (error) {
    console.error('Admin update fertilizer stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/admin/bookings/:id/status', auth, adminAuth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { status, admin_remarks } = req.body;
    const valid = ['Pending', 'Approved', 'Ready for Collection', 'Collected', 'Rejected', 'Cancelled'];
    if (!valid.includes(status)) {
      conn.release();
      return res.status(400).json({ message: 'Invalid status' });
    }

    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM fertilizer_bookings WHERE id = ? FOR UPDATE', [req.params.id]);
    if (rows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Booking not found' });
    }
    const booking = rows[0];

    const wasActive = !['Rejected', 'Cancelled'].includes(booking.status);
    const nowInactive = ['Rejected', 'Cancelled'].includes(status);

    await conn.query(
      'UPDATE fertilizer_bookings SET status = ?, admin_remarks = ? WHERE id = ?',
      [status, admin_remarks || null, booking.id]
    );

    if (wasActive && nowInactive) {
      await conn.query(
        'UPDATE fertilizer_center_stock SET stock_qty = stock_qty + ? WHERE center_id = ? AND product_id = ?',
        [booking.quantity, booking.center_id, booking.product_id]
      );
      await conn.query(
        "UPDATE farmer_payments SET status = 'cancelled' WHERE reference_code = ?",
        [booking.booking_ref]
      );
    } else if (status === 'Collected') {
      await conn.query(
        "UPDATE farmer_payments SET status = 'paid' WHERE reference_code = ?",
        [booking.booking_ref]
      );
    }

    await conn.commit();
    conn.release();

    await createNotification({
      userId: booking.user_id,
      type: 'fertilizer',
      title: `Fertilizer Booking ${status}: ${booking.booking_ref}`,
      message: status === 'Ready for Collection'
        ? `Reminder: Your fertilizer order ${booking.booking_ref} is ready for collection on ${new Date(booking.collection_date).toLocaleDateString()} (${booking.time_slot}).`
        : `Your fertilizer booking ${booking.booking_ref} is now ${status}. ${admin_remarks || ''}`,
      link: '/fertilizers'
    });

    res.json({ message: 'Booking status updated', status });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Admin update fertilizer booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
