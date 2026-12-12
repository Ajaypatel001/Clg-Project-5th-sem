const pool = require('../config/db');

/**
 * Safely creates a notification row. Falls back gracefully if 006_notifications_comm.sql
 * columns are not yet migrated.
 */
async function createNotification({ userId, type = 'system', title = 'Notification', message, link = null }) {
  if (!userId || !message) return null;
  try {
    const [result] = await pool.query(
      'INSERT INTO notifications (user_id, type, title, message, link, is_read) VALUES (?, ?, ?, ?, ?, FALSE)',
      [userId, type, title, message, link]
    );
    return result.insertId;
  } catch (err) {
    if (err.code === 'ER_BAD_FIELD_ERROR') {
      try {
        const [fallback] = await pool.query(
          'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
          [userId, `${title}: ${message}`]
        );
        return fallback.insertId;
      } catch (innerErr) {
        console.warn('Notification fallback failed:', innerErr.message);
      }
    } else {
      console.warn('Notification insert skipped:', err.message);
    }
    return null;
  }
}

module.exports = { createNotification };
