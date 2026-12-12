const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');

// ==================
// GET ALL FARMS
// ==================
router.get('/', auth, async (req, res) => {
  try {
    const [data] = await pool.query(
      'SELECT * FROM farms WHERE user_id = ?',
      [req.user.id]
    );

    res.json(data);

  } catch (error) {
    console.error('Get farms error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// CREATE FARM
// ==================
router.post('/', auth, async (req, res) => {
  try {
    const { name, location, area_acres, soil_type, crop_type, irrigation_type, status } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Farm name is required' });
    }

    const [result] = await pool.query(
      `INSERT INTO farms (user_id, name, location, area_acres, soil_type, crop_type, irrigation_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        name,
        location || null,
        area_acres ? Number(area_acres) : null,
        soil_type || null,
        crop_type || null,
        irrigation_type || null,
        status || 'active'
      ]
    );

    res.status(201).json({
      message: 'Farm created',
      id: result.insertId
    });

  } catch (error) {
    console.error('Create farm error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE FARM
// ==================
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, location, area_acres, soil_type, crop_type, irrigation_type, status } = req.body;

    const [result] = await pool.query(
      `UPDATE farms
       SET name = ?, location = ?, area_acres = ?, soil_type = ?, crop_type = ?, irrigation_type = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [
        name,
        location || null,
        area_acres ? Number(area_acres) : null,
        soil_type || null,
        crop_type || null,
        irrigation_type || null,
        status || 'active',
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    res.json({ message: 'Farm updated' });

  } catch (error) {
    console.error('Update farm error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FARM ZONES (Zone A/B/C Monitoring)
// ==================
router.get('/:farmId/zones', auth, async (req, res) => {
  try {
    const [zones] = await pool.query(
      'SELECT * FROM farm_zones WHERE farm_id = ? AND user_id = ? ORDER BY id ASC',
      [req.params.farmId, req.user.id]
    );
    res.json(zones);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get farm zones error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:farmId/zones', auth, async (req, res) => {
  try {
    const { name, crop_name, area_acres, health_index, moisture_pct, light_level, status } = req.body;
    if (!name) return res.status(400).json({ message: 'Zone name is required' });

    const [result] = await pool.query(
      `INSERT INTO farm_zones (farm_id, user_id, name, crop_name, area_acres, health_index, moisture_pct, light_level, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.params.farmId,
        req.user.id,
        name,
        crop_name || null,
        area_acres ? Number(area_acres) : 1.0,
        health_index !== undefined ? Number(health_index) : 85,
        moisture_pct !== undefined ? Number(moisture_pct) : 55,
        light_level !== undefined ? Number(light_level) : 75,
        status || 'healthy'
      ]
    );
    res.status(201).json({ message: 'Zone created', id: result.insertId });
  } catch (error) {
    console.error('Create farm zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:farmId/zones/:zoneId', auth, async (req, res) => {
  try {
    const { name, crop_name, area_acres, health_index, moisture_pct, light_level, status, last_irrigated_at } = req.body;
    const [result] = await pool.query(
      `UPDATE farm_zones
       SET name = COALESCE(?, name),
           crop_name = COALESCE(?, crop_name),
           area_acres = COALESCE(?, area_acres),
           health_index = COALESCE(?, health_index),
           moisture_pct = COALESCE(?, moisture_pct),
           light_level = COALESCE(?, light_level),
           status = COALESCE(?, status),
           last_irrigated_at = COALESCE(?, last_irrigated_at)
       WHERE id = ? AND farm_id = ? AND user_id = ?`,
      [
        name ?? null,
        crop_name ?? null,
        area_acres !== undefined ? Number(area_acres) : null,
        health_index !== undefined ? Number(health_index) : null,
        moisture_pct !== undefined ? Number(moisture_pct) : null,
        light_level !== undefined ? Number(light_level) : null,
        status ?? null,
        last_irrigated_at ?? null,
        req.params.zoneId,
        req.params.farmId,
        req.user.id
      ]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Zone not found' });
    res.json({ message: 'Zone updated' });
  } catch (error) {
    console.error('Update farm zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:farmId/zones/:zoneId', auth, async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM farm_zones WHERE id = ? AND farm_id = ? AND user_id = ?',
      [req.params.zoneId, req.params.farmId, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Zone not found' });
    res.json({ message: 'Zone deleted' });
  } catch (error) {
    console.error('Delete farm zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// DELETE FARM
// ==================
router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM farms WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    res.json({ message: 'Farm deleted' });

  } catch (error) {
    console.error('Delete farm error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;