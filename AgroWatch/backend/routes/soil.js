const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');

// ==================
// GET SOIL METRICS (with filter)
// ==================
router.get('/', async (req, res) => {
  try {
    const { location, farm_id, limit } = req.query;

    let query = 'SELECT * FROM soil_data';
    const conditions = [];
    const params = [];

    if (location) {
      conditions.push('location LIKE ?');
      params.push(`%${location}%`);
    }
    if (farm_id) {
      conditions.push('farm_id = ?');
      params.push(parseInt(farm_id));
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY id DESC';
    query += ' LIMIT ?';
    params.push(limit ? parseInt(limit) : 12);

    const [metrics] = await pool.query(query, params);
    res.json(metrics);

  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.json([]);
    }
    console.error('Get soil metrics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// LOG SOIL READING
// ==================
router.post('/', auth, async (req, res) => {
  try {
    const { farm_id, zone_id, location, moisture, ph, temperature, nitrogen, phosphorus, potassium, ec, notes } = req.body;
    if (moisture === undefined || ph === undefined) {
      return res.status(400).json({ message: 'Moisture and pH are required' });
    }

    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const [result] = await pool.query(
      `INSERT INTO soil_data (user_id, farm_id, zone_id, location, time, moisture, ph, temperature, nitrogen, phosphorus, potassium, ec, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        farm_id || null,
        zone_id || null,
        location || 'My Farm',
        timeLabel,
        Number(moisture),
        Number(ph),
        temperature !== undefined && temperature !== '' ? Number(temperature) : 26.0,
        nitrogen !== undefined && nitrogen !== '' ? Number(nitrogen) : null,
        phosphorus !== undefined && phosphorus !== '' ? Number(phosphorus) : null,
        potassium !== undefined && potassium !== '' ? Number(potassium) : null,
        ec !== undefined && ec !== '' ? Number(ec) : null,
        notes || null
      ]
    );

    if (zone_id) {
      try {
        await pool.query('UPDATE farm_zones SET moisture_pct = ? WHERE id = ? AND user_id = ?', [
          Number(moisture), zone_id, req.user.id
        ]);
      } catch (e) {}
    }

    res.status(201).json({ message: 'Soil reading logged', id: result.insertId });
  } catch (error) {
    console.error('Log soil metric error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;