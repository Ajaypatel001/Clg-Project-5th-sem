const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');

// ==================
// GET IRRIGATION SCHEDULES
// ==================
router.get('/', auth, async (req, res) => {
  try {
    let schedules = [];

    try {
      const [data] = await pool.query(
        'SELECT * FROM irrigation_schedules WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id]
      );
      schedules = data;
    } catch (e) {
      console.log('irrigation_schedules table not found, returning empty data');
    }

    res.json(schedules);

  } catch (error) {
    console.error('Get irrigation schedules error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// CREATE IRRIGATION SCHEDULE
// ==================
router.post('/', auth, async (req, res) => {
  try {
    const { farm_id, plot_name, crop_name, next_irrigation, duration_minutes, water_liters, auto_mode } = req.body;
    if (!plot_name || !crop_name || !next_irrigation) {
      return res.status(400).json({ message: 'Plot name, crop name, and schedule time are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO irrigation_schedules (user_id, farm_id, plot_name, crop_name, next_irrigation, duration_minutes, water_liters, status, auto_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`,
      [
        req.user.id,
        farm_id || null,
        plot_name,
        crop_name,
        next_irrigation,
        duration_minutes ? Number(duration_minutes) : 45,
        water_liters ? Number(water_liters) : 500,
        Boolean(auto_mode)
      ]
    );

    res.status(201).json({ message: 'Irrigation schedule created', id: result.insertId });
  } catch (error) {
    console.error('Create irrigation schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE / TOGGLE PUMP STATUS
// ==================
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, auto_mode } = req.body;
    const [result] = await pool.query(
      `UPDATE irrigation_schedules
       SET status = COALESCE(?, status), auto_mode = COALESCE(?, auto_mode)
       WHERE id = ? AND user_id = ?`,
      [status ?? null, auto_mode !== undefined ? Boolean(auto_mode) : null, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    res.json({ message: 'Schedule updated' });
  } catch (error) {
    console.error('Update irrigation schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM irrigation_schedules WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Schedule not found' });
    res.json({ message: 'Schedule deleted' });
  } catch (error) {
    console.error('Delete irrigation schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;