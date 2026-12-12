const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');
const { generatePaymentRef } = require('../services/tokenGenerator');
const { createNotification } = require('../services/notificationService');

function computeAvailable(totalQtl, soldQtl) {
  return Math.max(0, Number((Number(totalQtl || 0) - Number(soldQtl || 0)).toFixed(2)));
}

// ==================
// GET MY CROP CYCLES / PRODUCTION RECORDS
// ==================
router.get('/', auth, async (req, res) => {
  try {
    const [cycles] = await pool.query(
      `SELECT cc.*, f.name AS farm_name, fz.name AS zone_name
       FROM crop_cycles cc
       JOIN farms f ON cc.farm_id = f.id
       LEFT JOIN farm_zones fz ON cc.zone_id = fz.id
       WHERE cc.user_id = ?
       ORDER BY cc.created_at DESC`,
      [req.user.id]
    );
    res.json(cycles.map(c => {
      const baseQty = c.actual_yield_qtl !== null && c.actual_yield_qtl !== undefined
        ? Number(c.actual_yield_qtl)
        : Number(c.expected_yield_qtl || 0);
      const sold = Number(c.sold_qtl || 0);
      const remaining = computeAvailable(baseQty, sold);
      return {
        ...c,
        available_for_sale_qtl: c.available_for_sale_qtl !== undefined ? Number(c.available_for_sale_qtl) : remaining
      };
    }));
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get crop cycles error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// CREATE CROP PRODUCTION RECORD
// ==================
router.post('/', auth, async (req, res) => {
  try {
    const {
      farm_id, zone_id, crop_name, variety, season,
      cultivated_area_acres, sowing_date, expected_harvest_date, actual_harvest_date,
      seed_qty_kg, fertilizer_qty_kg, irrigation_history, health_status,
      stage, expected_yield_qtl, actual_yield_qtl, sold_qtl, image_url, notes
    } = req.body;

    if (!farm_id || !crop_name || !sowing_date) {
      return res.status(400).json({ message: 'Farm, crop name, and sowing date are required' });
    }

    const totalProduction = actual_yield_qtl !== undefined && actual_yield_qtl !== ''
      ? Number(actual_yield_qtl)
      : Number(expected_yield_qtl || 0);
    const sold = Number(sold_qtl || 0);
    if (sold > totalProduction) {
      return res.status(400).json({ message: 'Sold quantity cannot exceed total production quantity' });
    }
    const availableForSale = computeAvailable(totalProduction, sold);

    try {
      const [result] = await pool.query(
        `INSERT INTO crop_cycles
          (user_id, farm_id, zone_id, crop_name, variety, season, cultivated_area_acres, sowing_date, expected_harvest_date, actual_harvest_date, seed_qty_kg, fertilizer_qty_kg, irrigation_history, health_status, stage, expected_yield_qtl, actual_yield_qtl, available_for_sale_qtl, sold_qtl, image_url, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id, farm_id, zone_id || null, crop_name, variety || null, season || 'Rabi',
          cultivated_area_acres ? Number(cultivated_area_acres) : 1.0,
          sowing_date, expected_harvest_date || null, actual_harvest_date || null,
          seed_qty_kg ? Number(seed_qty_kg) : 0,
          fertilizer_qty_kg ? Number(fertilizer_qty_kg) : 0,
          irrigation_history || null, health_status || 'healthy', stage || 'sowing',
          expected_yield_qtl ? Number(expected_yield_qtl) : null,
          actual_yield_qtl !== undefined && actual_yield_qtl !== '' ? Number(actual_yield_qtl) : null,
          availableForSale, sold, image_url || null, notes || null
        ]
      );
      return res.status(201).json({ message: 'Crop production record added', id: result.insertId, available_for_sale_qtl: availableForSale });
    } catch (colErr) {
      if (colErr.code !== 'ER_BAD_FIELD_ERROR') throw colErr;
      // Fallback for pre-007 schema
      const [result] = await pool.query(
        `INSERT INTO crop_cycles
          (user_id, farm_id, zone_id, crop_name, variety, season, sowing_date, expected_harvest_date, stage, expected_yield_qtl, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id, farm_id, zone_id || null, crop_name, variety || null, season || 'Rabi',
          sowing_date, expected_harvest_date || null, stage || 'sowing',
          expected_yield_qtl ? Number(expected_yield_qtl) : null, notes || null
        ]
      );
      return res.status(201).json({ message: 'Crop cycle started', id: result.insertId });
    }
  } catch (error) {
    console.error('Create crop cycle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE CROP PRODUCTION RECORD
// ==================
router.put('/:id', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [existingRows] = await conn.query(
      'SELECT * FROM crop_cycles WHERE id = ? AND user_id = ? FOR UPDATE',
      [req.params.id, req.user.id]
    );
    if (existingRows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Crop cycle not found' });
    }
    const existing = existingRows[0];

    const {
      stage, status, actual_harvest_date, expected_yield_qtl, actual_yield_qtl,
      sold_qtl, cultivated_area_acres, seed_qty_kg, fertilizer_qty_kg,
      irrigation_history, health_status, image_url, notes
    } = req.body;

    const nextActual = actual_yield_qtl !== undefined && actual_yield_qtl !== ''
      ? Number(actual_yield_qtl)
      : existing.actual_yield_qtl;
    const nextExpected = expected_yield_qtl !== undefined && expected_yield_qtl !== ''
      ? Number(expected_yield_qtl)
      : existing.expected_yield_qtl;
    const totalProd = nextActual !== null && nextActual !== undefined ? Number(nextActual) : Number(nextExpected || 0);
    const nextSold = sold_qtl !== undefined && sold_qtl !== '' ? Number(sold_qtl) : Number(existing.sold_qtl || 0);

    if (nextSold > totalProd) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: 'Sold quantity cannot exceed total harvested/expected production.' });
    }
    const nextAvailable = computeAvailable(totalProd, nextSold);

    try {
      await conn.query(
        `UPDATE crop_cycles
         SET stage = COALESCE(?, stage),
             status = COALESCE(?, status),
             actual_harvest_date = COALESCE(?, actual_harvest_date),
             expected_yield_qtl = ?,
             actual_yield_qtl = ?,
             available_for_sale_qtl = ?,
             sold_qtl = ?,
             cultivated_area_acres = COALESCE(?, cultivated_area_acres),
             seed_qty_kg = COALESCE(?, seed_qty_kg),
             fertilizer_qty_kg = COALESCE(?, fertilizer_qty_kg),
             irrigation_history = COALESCE(?, irrigation_history),
             health_status = COALESCE(?, health_status),
             image_url = COALESCE(?, image_url),
             notes = COALESCE(?, notes)
         WHERE id = ? AND user_id = ?`,
        [
          stage ?? null, status ?? null, actual_harvest_date ?? null,
          nextExpected, nextActual, nextAvailable, nextSold,
          cultivated_area_acres !== undefined && cultivated_area_acres !== '' ? Number(cultivated_area_acres) : null,
          seed_qty_kg !== undefined && seed_qty_kg !== '' ? Number(seed_qty_kg) : null,
          fertilizer_qty_kg !== undefined && fertilizer_qty_kg !== '' ? Number(fertilizer_qty_kg) : null,
          irrigation_history ?? null, health_status ?? null, image_url ?? null, notes ?? null,
          req.params.id, req.user.id
        ]
      );
    } catch (colErr) {
      if (colErr.code !== 'ER_BAD_FIELD_ERROR') throw colErr;
      await conn.query(
        `UPDATE crop_cycles
         SET stage = COALESCE(?, stage),
             status = COALESCE(?, status),
             actual_harvest_date = COALESCE(?, actual_harvest_date),
             actual_yield_qtl = COALESCE(?, actual_yield_qtl),
             notes = COALESCE(?, notes)
         WHERE id = ? AND user_id = ?`,
        [stage ?? null, status ?? null, actual_harvest_date ?? null, nextActual, notes ?? null, req.params.id, req.user.id]
      );
    }

    await conn.commit();
    conn.release();

    if (stage === 'ripening' || stage === 'harvested') {
      await createNotification({
        userId: req.user.id,
        type: 'crop',
        title: `Crop Stage Update: ${existing.crop_name}`,
        message: `${existing.crop_name} is now at "${stage}" stage. ${stage === 'ripening' ? 'Prepare harvesting & procurement token booking!' : `Available for sale: ${nextAvailable} Qtl.`}`,
        link: '/crop-management'
      });
    }

    res.json({ message: 'Crop cycle updated', available_for_sale_qtl: nextAvailable });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Update crop cycle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// RECORD CROP SALE (Transactional - Prevents Overselling)
// ==================
router.post('/:id/sell', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const qty = Number(req.body.quantity_qtl);
    const pricePerQtl = Number(req.body.price_per_qtl || 2275);
    const buyerNote = req.body.buyer_note || 'Local Mandi / Direct Sale';

    if (!qty || qty <= 0) {
      conn.release();
      return res.status(400).json({ message: 'Valid sale quantity (Qtl) is required' });
    }

    await conn.beginTransaction();
    const [rows] = await conn.query(
      'SELECT * FROM crop_cycles WHERE id = ? AND user_id = ? FOR UPDATE',
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Crop record not found' });
    }
    const crop = rows[0];
    const totalProd = crop.actual_yield_qtl !== null && crop.actual_yield_qtl !== undefined
      ? Number(crop.actual_yield_qtl)
      : Number(crop.expected_yield_qtl || 0);
    const currentAvailable = crop.available_for_sale_qtl !== undefined && crop.available_for_sale_qtl !== null
      ? Number(crop.available_for_sale_qtl)
      : computeAvailable(totalProd, crop.sold_qtl);

    if (qty > currentAvailable) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: `Cannot sell ${qty} Qtl. Only ${currentAvailable} Qtl available.` });
    }

    const nextSold = Number((Number(crop.sold_qtl || 0) + qty).toFixed(2));
    const nextAvailable = Number((currentAvailable - qty).toFixed(2));

    await conn.query(
      'UPDATE crop_cycles SET sold_qtl = ?, available_for_sale_qtl = ? WHERE id = ?',
      [nextSold, nextAvailable, crop.id]
    );

    const paymentRef = generatePaymentRef();
    const totalAmount = Number((qty * pricePerQtl).toFixed(2));
    await conn.query(
      `INSERT INTO farmer_payments (payment_ref, user_id, category, reference_code, amount, payment_method, status, booking_mode, notes)
       VALUES (?, ?, 'wheat_procurement', ?, ?, ?, 'credited', 'demo', ?)`,
      [paymentRef, req.user.id, `${crop.crop_name}-${crop.id}`, totalAmount, 'Direct Sale', `${qty} Qtl ${crop.crop_name} (${buyerNote})`]
    );

    await conn.commit();
    conn.release();

    await createNotification({
      userId: req.user.id,
      type: 'payment',
      title: `Crop Sale Recorded: ${paymentRef}`,
      message: `Sold ${qty} Qtl of ${crop.crop_name} for ₹${totalAmount.toLocaleString()} (Remaining: ${nextAvailable} Qtl).`,
      link: '/payments'
    });

    res.json({
      message: 'Sale recorded successfully',
      sold_qtl: nextSold,
      available_for_sale_qtl: nextAvailable,
      payment_ref: paymentRef,
      total_amount: totalAmount
    });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Record crop sale error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM crop_cycles WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Crop cycle not found' });
    res.json({ message: 'Crop cycle deleted' });
  } catch (error) {
    console.error('Delete crop cycle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
