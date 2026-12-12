const express = require('express');
const UserController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Route to get user profile
router.get('/profile', authMiddleware, UserController.getProfile);

// Route to update user profile
router.put('/profile', authMiddleware, UserController.updateProfile);

module.exports = router;
