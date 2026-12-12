const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { buildChatbotReply } = require('../services/advisoryEngine');

// ==================
// POST CHATBOT MESSAGE
// ==================
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const context = {};
    try {
      const authHeader = req.header('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const decoded = jwt.verify(authHeader.replace('Bearer ', ''), process.env.JWT_SECRET);
        const [users] = await pool.query('SELECT location, primary_crop FROM users WHERE id = ?', [decoded.id]);
        if (users[0]) {
          context.location = users[0].location;
          context.crop = users[0].primary_crop;
        }
        try {
          const [soil] = await pool.query('SELECT * FROM soil_data ORDER BY id DESC LIMIT 1');
          if (soil[0]) context.latestSoil = soil[0];
        } catch (e) {}
        try {
          const [weather] = await pool.query('SELECT * FROM weather ORDER BY id DESC LIMIT 1');
          if (weather[0]) context.weather = weather[0];
        } catch (e) {}
      }
    } catch (e) {}

    const botReply = buildChatbotReply(message, context);

    res.json({
      userMessage: message,
      botReply
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;