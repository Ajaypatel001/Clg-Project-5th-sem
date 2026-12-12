const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/auth');

// ==================
// GET MY NOTIFICATIONS + UPCOMING REMINDERS
// ==================
router.get('/', auth, async (req, res) => {
  try {
    let rows = [];
    try {
      const [dbRows] = await pool.query(
        'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
        [req.user.id]
      );
      rows = dbRows;
    } catch (e) {
      if (e.code !== 'ER_NO_SUCH_TABLE') throw e;
    }

    const mapped = rows.map(r => ({
      id: r.id,
      user_id: r.user_id,
      type: r.type || 'system',
      title: r.title || 'AgroWatch Update',
      message: r.message,
      link: r.link || null,
      is_read: Boolean(r.is_read),
      created_at: r.created_at
    }));

    // Dynamic reminders: upcoming procurement tokens within 48 hours & harvests within 7 days
    const reminders = [];
    try {
      const [upcomingTokens] = await pool.query(
        `SELECT tb.id, tb.token_code, tb.booking_date, tb.time_slot, pc.name AS center_name
         FROM token_bookings tb
         JOIN procurement_centers pc ON tb.center_id = pc.id
         WHERE tb.user_id = ? AND tb.status = 'booked'
           AND tb.booking_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 2 DAY)`,
        [req.user.id]
      );
      for (const t of upcomingTokens) {
        reminders.push({
          id: `rem-tok-${t.id}`,
          user_id: req.user.id,
          type: 'token',
          title: `Upcoming Appointment: ${t.token_code}`,
          message: `Reminder: Your procurement slot at ${t.center_name} is on ${new Date(t.booking_date).toLocaleDateString()} (${t.time_slot}).`,
          link: '/wheat-selling',
          is_read: false,
          created_at: new Date().toISOString()
        });
      }
    } catch (e) {}

    try {
      const [upcomingHarvests] = await pool.query(
        `SELECT id, crop_name, expected_harvest_date
         FROM crop_cycles
         WHERE user_id = ? AND status = 'active' AND stage != 'harvested'
           AND expected_harvest_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)`,
        [req.user.id]
      );
      for (const c of upcomingHarvests) {
        reminders.push({
          id: `rem-crop-${c.id}`,
          user_id: req.user.id,
          type: 'crop',
          title: `Harvest Reminder: ${c.crop_name}`,
          message: `${c.crop_name} expected harvest date is ${new Date(c.expected_harvest_date).toLocaleDateString()}.`,
          link: '/crop-management',
          is_read: false,
          created_at: new Date().toISOString()
        });
      }
    } catch (e) {}

    res.json([...reminders, ...mapped]);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// MARK ONE OR ALL READ
// ==================
router.put('/read-all', auth, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    if (error.code === 'ER_BAD_FIELD_ERROR') return res.json({ message: 'Migration 006 required for read tracking' });
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/read', auth, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    if (error.code === 'ER_BAD_FIELD_ERROR') return res.json({ message: 'Updated' });
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
