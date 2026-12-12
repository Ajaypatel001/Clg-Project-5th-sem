const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth, adminAuth } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');

// ==================
// FARMER: MY PAYMENTS & PAYOUTS LEDGER
// ==================
router.get('/my', auth, async (req, res) => {
  try {
    let payments = [];
    try {
      const [rows] = await pool.query(
        'SELECT * FROM farmer_payments WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id]
      );
      payments = rows;
    } catch (e) {
      if (e.code !== 'ER_NO_SUCH_TABLE') throw e;
    }

    let seedOrders = [];
    try {
      const [orders] = await pool.query(
        `SELECT id, order_number, total_amount, payment_method, status, created_at,
                CASE WHEN buyer_id = ? THEN 'purchase' ELSE 'sale' END AS role_type
         FROM seed_orders
         WHERE buyer_id = ? OR seller_id = ?
         ORDER BY created_at DESC`,
        [req.user.id, req.user.id, req.user.id]
      );
      seedOrders = orders;
    } catch (e) {}

    res.json({ payments, seedOrders });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// ADMIN: UPDATE PAYMENT STATUS
// ==================
router.put('/admin/:id/status', auth, adminAuth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const valid = ['pending', 'paid', 'credited', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid payment status' });
    }

    const [rows] = await pool.query('SELECT * FROM farmer_payments WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Payment record not found' });

    await pool.query(
      'UPDATE farmer_payments SET status = ?, notes = COALESCE(?, notes) WHERE id = ?',
      [status, notes || null, req.params.id]
    );

    await createNotification({
      userId: rows[0].user_id,
      type: 'payment',
      title: `Payment Update: ${rows[0].payment_ref}`,
      message: `Amount ₹${Number(rows[0].amount).toFixed(2)} (${rows[0].category.replace('_', ' ')}) is now ${status.toUpperCase()}.`,
      link: '/payments'
    });

    res.json({ message: 'Payment status updated' });
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
