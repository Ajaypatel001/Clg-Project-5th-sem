const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth, adminAuth } = require('../middleware/auth');
const { generateRegistrationCode, generateTokenCode, generatePaymentRef } = require('../services/tokenGenerator');
const { createNotification } = require('../services/notificationService');

const TIME_SLOTS = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'];

// ==================
// PUBLIC: ACTIVE SCHEMES, PROCUREMENT CENTERS & LIVE SLOT AVAILABILITY
// ==================
router.get('/schemes', async (req, res) => {
  try {
    const [schemes] = await pool.query('SELECT * FROM gov_schemes ORDER BY created_at DESC');
    res.json(schemes);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get gov schemes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/centers', async (req, res) => {
  try {
    const [centers] = await pool.query('SELECT * FROM procurement_centers WHERE is_active = TRUE ORDER BY name');
    res.json(centers);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get procurement centers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/slots', async (req, res) => {
  try {
    const { center_id, booking_date } = req.query;
    if (!center_id || !booking_date) {
      return res.status(400).json({ message: 'center_id and booking_date are required' });
    }
    const [centers] = await pool.query('SELECT * FROM procurement_centers WHERE id = ?', [Number(center_id)]);
    if (centers.length === 0) return res.status(404).json({ message: 'Center not found' });

    const dailyCap = centers[0].daily_slot_capacity || 40;
    const perSlotCap = Math.max(1, Math.floor(dailyCap / TIME_SLOTS.length));

    const [counts] = await pool.query(
      `SELECT time_slot, COUNT(*) AS booked
       FROM token_bookings
       WHERE center_id = ? AND booking_date = ? AND status != 'cancelled'
       GROUP BY time_slot`,
      [Number(center_id), booking_date]
    );
    const countMap = new Map(counts.map(c => [c.time_slot, Number(c.booked)]));

    const totalBooked = counts.reduce((s, c) => s + Number(c.booked), 0);
    res.json({
      center_id: Number(center_id),
      booking_date,
      daily_capacity: dailyCap,
      daily_remaining: Math.max(0, dailyCap - totalBooked),
      slots: TIME_SLOTS.map(slot => {
        const booked = countMap.get(slot) || 0;
        return {
          time_slot: slot,
          capacity: perSlotCap,
          booked,
          remaining: Math.max(0, perSlotCap - booked)
        };
      })
    });
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json({ daily_capacity: 40, daily_remaining: 40, slots: [] });
    console.error('Get slots error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARMER: MY CROP REGISTRATIONS
// ==================
router.get('/registrations', auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT cr.*, gs.title AS scheme_title, gs.code AS scheme_code, f.name AS farm_name
       FROM crop_registrations cr
       LEFT JOIN gov_schemes gs ON cr.scheme_id = gs.id
       LEFT JOIN farms f ON cr.farm_id = f.id
       WHERE cr.user_id = ?
       ORDER BY cr.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get crop registrations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/registrations', auth, async (req, res) => {
  try {
    const {
      farm_id, scheme_id, crop_cycle_id, crop_name, variety, season,
      survey_number, village_tehsil, area_acres, expected_quantity_qtl,
      bank_last4, quality_grade, moisture_content_pct
    } = req.body;

    if (!crop_name || !season || !survey_number || !village_tehsil || !area_acres || !expected_quantity_qtl) {
      return res.status(400).json({ message: 'All mandatory crop & land survey details are required' });
    }

    // Prevent duplicate registration for same survey + crop + season
    const [existing] = await pool.query(
      `SELECT id FROM crop_registrations
       WHERE user_id = ? AND crop_name = ? AND season = ? AND survey_number = ? AND status != 'rejected'`,
      [req.user.id, crop_name, season, survey_number]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'An active registration already exists for this crop, season, and survey number.' });
    }

    const registrationCode = generateRegistrationCode();

    try {
      const [result] = await pool.query(
        `INSERT INTO crop_registrations
          (registration_code, user_id, farm_id, scheme_id, crop_cycle_id, crop_name, variety, season, survey_number, village_tehsil, area_acres, expected_quantity_qtl, bank_last4, quality_grade, moisture_content_pct, booking_mode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'demo')`,
        [
          registrationCode, req.user.id, farm_id || null, scheme_id || null, crop_cycle_id || null,
          crop_name, variety || null, season, survey_number, village_tehsil,
          Number(area_acres), Number(expected_quantity_qtl), bank_last4 || null,
          quality_grade || 'Grade A (FAQ)', moisture_content_pct ? Number(moisture_content_pct) : null
        ]
      );

      await createNotification({
        userId: req.user.id,
        type: 'gov',
        title: 'Procurement Registration Submitted',
        message: `Registration ${registrationCode} for ${crop_name} (${expected_quantity_qtl} Qtl) is submitted [Demo Simulation].`,
        link: '/gov-portal'
      });

      return res.status(201).json({
        message: 'Crop registration submitted (Demo Mode)',
        id: result.insertId,
        registration_code: registrationCode,
        booking_mode: 'demo'
      });
    } catch (colErr) {
      if (colErr.code !== 'ER_BAD_FIELD_ERROR') throw colErr;
      const [result] = await pool.query(
        `INSERT INTO crop_registrations
          (registration_code, user_id, farm_id, scheme_id, crop_name, variety, season, survey_number, village_tehsil, area_acres, expected_quantity_qtl, bank_last4)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          registrationCode, req.user.id, farm_id || null, scheme_id || null,
          crop_name, variety || null, season, survey_number, village_tehsil,
          Number(area_acres), Number(expected_quantity_qtl), bank_last4 || null
        ]
      );
      return res.status(201).json({ message: 'Crop registration submitted', id: result.insertId, registration_code: registrationCode });
    }
  } catch (error) {
    console.error('Create crop registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARMER: TRANSACTIONAL TOKEN BOOKINGS (Prevents Duplicate, Over-Capacity & Overselling)
// ==================
router.get('/tokens', auth, async (req, res) => {
  try {
    const [tokens] = await pool.query(
      `SELECT tb.*, pc.name AS center_name, pc.district, pc.state, cr.registration_code
       FROM token_bookings tb
       JOIN procurement_centers pc ON tb.center_id = pc.id
       LEFT JOIN crop_registrations cr ON tb.registration_id = cr.id
       WHERE tb.user_id = ?
       ORDER BY tb.booking_date DESC, tb.created_at DESC`,
      [req.user.id]
    );
    res.json(tokens);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get token bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/tokens', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      registration_id, center_id, crop_cycle_id, crop_name,
      booking_date, time_slot, quantity_qtl, vehicle_number, quality_grade
    } = req.body;

    const qty = Number(quantity_qtl);
    if (!center_id || !crop_name || !booking_date || !time_slot || !qty || qty <= 0) {
      conn.release();
      return res.status(400).json({ message: 'Center, crop, date, time slot, and positive quantity are required' });
    }

    await conn.beginTransaction();

    // 1. Lock center & check active status + daily capacity
    const [centers] = await conn.query(
      'SELECT * FROM procurement_centers WHERE id = ? AND is_active = TRUE FOR UPDATE',
      [Number(center_id)]
    );
    if (centers.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Procurement center not found or inactive' });
    }
    const center = centers[0];

    // 2. Prevent duplicate booking for same user + center + date + time_slot
    const [dupSlots] = await conn.query(
      `SELECT id FROM token_bookings
       WHERE user_id = ? AND center_id = ? AND booking_date = ? AND time_slot = ? AND status != 'cancelled'
       FOR UPDATE`,
      [req.user.id, Number(center_id), booking_date, time_slot]
    );
    if (dupSlots.length > 0) {
      await conn.rollback();
      conn.release();
      return res.status(409).json({ message: 'Duplicate booking prevented: You already have a token for this center, date, and time slot.' });
    }

    if (registration_id) {
      const [dupReg] = await conn.query(
        `SELECT id FROM token_bookings WHERE registration_id = ? AND status != 'cancelled' FOR UPDATE`,
        [Number(registration_id)]
      );
      if (dupReg.length > 0) {
        await conn.rollback();
        conn.release();
        return res.status(409).json({ message: 'A token is already booked for this registration.' });
      }
    }

    // 3. Check daily and per-slot capacity atomically
    const [dayRows] = await conn.query(
      `SELECT COUNT(*) AS booked_count FROM token_bookings
       WHERE center_id = ? AND booking_date = ? AND status != 'cancelled' FOR UPDATE`,
      [Number(center_id), booking_date]
    );
    const bookedCount = dayRows[0].booked_count;
    if (bookedCount >= center.daily_slot_capacity) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: 'Selected date has reached daily slot capacity' });
    }

    const perSlotCap = Math.max(1, Math.floor((center.daily_slot_capacity || 40) / TIME_SLOTS.length));
    const [slotRows] = await conn.query(
      `SELECT COUNT(*) AS slot_count FROM token_bookings
       WHERE center_id = ? AND booking_date = ? AND time_slot = ? AND status != 'cancelled' FOR UPDATE`,
      [Number(center_id), booking_date, time_slot]
    );
    if (slotRows[0].slot_count >= perSlotCap) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ message: `Time slot ${time_slot} is full. Please choose another slot.` });
    }

    // 4. If linked to a crop_cycle (e.g. Wheat Selling), lock & deduct available_for_sale_qtl to prevent overselling
    if (crop_cycle_id) {
      const [cycleRows] = await conn.query(
        'SELECT * FROM crop_cycles WHERE id = ? AND user_id = ? FOR UPDATE',
        [Number(crop_cycle_id), req.user.id]
      );
      if (cycleRows.length === 0) {
        await conn.rollback();
        conn.release();
        return res.status(404).json({ message: 'Selected crop record not found' });
      }
      const cycle = cycleRows[0];
      const totalProd = cycle.actual_yield_qtl !== null && cycle.actual_yield_qtl !== undefined
        ? Number(cycle.actual_yield_qtl)
        : Number(cycle.expected_yield_qtl || 0);
      const avail = cycle.available_for_sale_qtl !== undefined && cycle.available_for_sale_qtl !== null
        ? Number(cycle.available_for_sale_qtl)
        : Math.max(0, totalProd - Number(cycle.sold_qtl || 0));

      if (qty > avail) {
        await conn.rollback();
        conn.release();
        return res.status(400).json({ message: `Overselling prevented: Only ${avail} Qtl available for ${cycle.crop_name}.` });
      }

      await conn.query(
        'UPDATE crop_cycles SET sold_qtl = sold_qtl + ?, available_for_sale_qtl = ? WHERE id = ?',
        [qty, Number((avail - qty).toFixed(2)), cycle.id]
      );
    }

    const tokenCode = generateTokenCode(center.district);
    const queueNumber = bookedCount + 1;

    try {
      const [result] = await conn.query(
        `INSERT INTO token_bookings
          (token_code, user_id, registration_id, center_id, crop_cycle_id, crop_name, booking_date, time_slot, quantity_qtl, vehicle_number, quality_grade, queue_number, booking_mode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'demo')`,
        [
          tokenCode, req.user.id, registration_id || null, Number(center_id),
          crop_cycle_id || null, crop_name, booking_date, time_slot, qty,
          vehicle_number || null, quality_grade || 'Grade A (FAQ)', queueNumber
        ]
      );

      // Record expected MSP demo payout in farmer_payments
      try {
        const estPayout = Number((qty * 2275).toFixed(2));
        await conn.query(
          `INSERT INTO farmer_payments (payment_ref, user_id, category, reference_code, amount, payment_method, status, booking_mode, notes)
           VALUES (?, ?, 'wheat_procurement', ?, ?, 'Demo MSP Direct Transfer', 'pending', 'demo', ?)`,
          [generatePaymentRef(), req.user.id, tokenCode, estPayout, `${qty} Qtl ${crop_name} (${quality_grade || 'Grade A'}) at ${center.name}`]
        );
      } catch (e) {}

      await conn.commit();
      conn.release();

      await createNotification({
        userId: req.user.id,
        type: 'token',
        title: `Procurement Token Confirmed: ${tokenCode}`,
        message: `Queue #${queueNumber} at ${center.name} on ${booking_date} (${time_slot}) for ${qty} Qtl ${crop_name} [Demo Simulation].`,
        link: '/wheat-selling'
      });

      return res.status(201).json({
        message: 'Token booked successfully (Demo Simulation)',
        id: result.insertId,
        token_code: tokenCode,
        queue_number: queueNumber,
        booking_mode: 'demo'
      });
    } catch (colErr) {
      if (colErr.code !== 'ER_BAD_FIELD_ERROR') throw colErr;
      const [result] = await conn.query(
        `INSERT INTO token_bookings
          (token_code, user_id, registration_id, center_id, crop_name, booking_date, time_slot, quantity_qtl, vehicle_number, queue_number)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [tokenCode, req.user.id, registration_id || null, Number(center_id), crop_name, booking_date, time_slot, qty, vehicle_number || null, queueNumber]
      );
      await conn.commit();
      conn.release();
      return res.status(201).json({ message: 'Token booked successfully', id: result.insertId, token_code: tokenCode, queue_number: queueNumber });
    }
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Book token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/tokens/:id/cancel', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(
      "SELECT * FROM token_bookings WHERE id = ? AND user_id = ? AND status = 'booked' FOR UPDATE",
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Active token not found' });
    }
    const token = rows[0];

    await conn.query("UPDATE token_bookings SET status = 'cancelled' WHERE id = ?", [token.id]);

    if (token.crop_cycle_id) {
      try {
        await conn.query(
          'UPDATE crop_cycles SET sold_qtl = GREATEST(0, sold_qtl - ?), available_for_sale_qtl = available_for_sale_qtl + ? WHERE id = ?',
          [token.quantity_qtl, token.quantity_qtl, token.crop_cycle_id]
        );
      } catch (e) {}
    }
    try {
      await conn.query("UPDATE farmer_payments SET status = 'cancelled' WHERE reference_code = ?", [token.token_code]);
    } catch (e) {}

    await conn.commit();
    conn.release();
    res.json({ message: 'Token cancelled and crop stock restored' });
  } catch (error) {
    try { await conn.rollback(); } catch (e) {}
    conn.release();
    console.error('Cancel token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// ADMIN: REVIEW REGISTRATIONS, CENTERS, SLOTS, TOKENS & REPORTS
// ==================
router.get('/admin/registrations', auth, adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT cr.*, u.name AS farmer_name, u.mobile AS farmer_mobile, gs.title AS scheme_title
       FROM crop_registrations cr
       JOIN users u ON cr.user_id = u.id
       LEFT JOIN gov_schemes gs ON cr.scheme_id = gs.id
       ORDER BY cr.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Admin get registrations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/admin/registrations/:id', auth, adminAuth, async (req, res) => {
  try {
    const { status, admin_remarks } = req.body;
    const valid = ['submitted', 'under_review', 'approved', 'rejected'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const [rows] = await pool.query('SELECT * FROM crop_registrations WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Registration not found' });

    await pool.query(
      'UPDATE crop_registrations SET status = ?, admin_remarks = ? WHERE id = ?',
      [status, admin_remarks || null, req.params.id]
    );

    await createNotification({
      userId: rows[0].user_id,
      type: 'gov',
      title: `Wheat / Crop Registration ${status.toUpperCase()}`,
      message: `${rows[0].registration_code} (${rows[0].crop_name}) is now ${status}. ${admin_remarks || ''}`,
      link: '/gov-portal'
    });

    res.json({ message: 'Registration status updated' });
  } catch (error) {
    console.error('Admin update registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/admin/centers', auth, adminAuth, async (req, res) => {
  try {
    const [centers] = await pool.query('SELECT * FROM procurement_centers ORDER BY id DESC');
    res.json(centers);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin/centers', auth, adminAuth, async (req, res) => {
  try {
    const { name, district, state, supported_crops, daily_slot_capacity } = req.body;
    if (!name || !district || !state) return res.status(400).json({ message: 'Name, district, state required' });
    const [result] = await pool.query(
      'INSERT INTO procurement_centers (name, district, state, supported_crops, daily_slot_capacity) VALUES (?, ?, ?, ?, ?)',
      [name, district, state, supported_crops || 'Wheat, Rice, Cotton', daily_slot_capacity ? Number(daily_slot_capacity) : 40]
    );
    res.status(201).json({ message: 'Procurement center created', id: result.insertId });
  } catch (error) {
    console.error('Admin add procurement center error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/admin/centers/:id', auth, adminAuth, async (req, res) => {
  try {
    const { daily_slot_capacity, is_active } = req.body;
    await pool.query(
      'UPDATE procurement_centers SET daily_slot_capacity = COALESCE(?, daily_slot_capacity), is_active = COALESCE(?, is_active) WHERE id = ?',
      [daily_slot_capacity !== undefined ? Number(daily_slot_capacity) : null, is_active !== undefined ? Boolean(is_active) : null, req.params.id]
    );
    res.json({ message: 'Procurement center updated' });
  } catch (error) {
    console.error('Admin update center error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/admin/tokens', auth, adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT tb.*, u.name AS farmer_name, u.mobile AS farmer_mobile, pc.name AS center_name
       FROM token_bookings tb
       JOIN users u ON tb.user_id = u.id
       JOIN procurement_centers pc ON tb.center_id = pc.id
       ORDER BY tb.booking_date DESC, tb.queue_number ASC`
    );
    res.json(rows);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Admin get tokens error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/admin/tokens/:id', auth, adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const [rows] = await pool.query('SELECT * FROM token_bookings WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Token not found' });

    await pool.query('UPDATE token_bookings SET status = ? WHERE id = ?', [status, req.params.id]);

    if (status === 'completed') {
      try {
        await pool.query("UPDATE farmer_payments SET status = 'credited' WHERE reference_code = ?", [rows[0].token_code]);
      } catch (e) {}
      await createNotification({
        userId: rows[0].user_id,
        type: 'payment',
        title: `Procurement Completed: ${rows[0].token_code}`,
        message: `Your ${rows[0].crop_name} (${rows[0].quantity_qtl} Qtl) delivery is marked completed [Demo Ledger Credited].`,
        link: '/payments'
      });
    }

    res.json({ message: 'Token updated' });
  } catch (error) {
    console.error('Admin update token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/admin/reports', auth, adminAuth, async (req, res) => {
  try {
    const safeCount = async (sql) => {
      try {
        const [r] = await pool.query(sql);
        return r[0];
      } catch (e) {
        return { count: 0, total: 0 };
      }
    };

    const farmers = await safeCount("SELECT COUNT(*) AS count FROM users WHERE role = 'user'");
    const farms = await safeCount("SELECT COUNT(*) AS count, COALESCE(SUM(area_acres), 0) AS total FROM farms");
    const wheatReg = await safeCount("SELECT COUNT(*) AS count, COALESCE(SUM(expected_quantity_qtl), 0) AS total FROM crop_registrations WHERE crop_name LIKE '%Wheat%'");
    const tokens = await safeCount("SELECT COUNT(*) AS count, COALESCE(SUM(quantity_qtl), 0) AS total FROM token_bookings WHERE status != 'cancelled'");
    const fertBookings = await safeCount("SELECT COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS total FROM fertilizer_bookings WHERE status != 'Cancelled'");

    res.json({
      totalFarmers: farmers.count,
      totalFarms: farms.count,
      totalLandAcres: Number(farms.total || 0),
      wheatRegistrations: wheatReg.count,
      wheatRegisteredQtl: Number(wheatReg.total || 0),
      activeTokens: tokens.count,
      bookedProcurementQtl: Number(tokens.total || 0),
      fertilizerBookings: fertBookings.count,
      fertilizerDemoValue: Number(fertBookings.total || 0)
    });
  } catch (error) {
    console.error('Admin reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
