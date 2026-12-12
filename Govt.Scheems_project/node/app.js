const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const cors = require('cors');

require('dotenv').config();

// Routes
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const schemeRoutes = require('./routes/schemeRoutes');
const eligibilityRoutes = require('./routes/eligibilityRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// 🔐 Security headers
app.use(helmet());

// ✅ CORS (Frontend ke liye FIXED)
app.use(cors({
  origin: 'http://localhost:5173', // Vite frontend
  credentials: true
}));

// 🧠 Body parser (express ka built-in)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🍪 Cookies
app.use(cookieParser());

// ⏱ Rate limiter
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
}));

// 🚏 Routes
app.use('/api/user', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/eligibilities', eligibilityRoutes);
app.use('/api/admin', adminRoutes);

// 🧪 Test route
app.get('/', (req, res) => {
  res.send('Backend is running');
});

module.exports = app;
