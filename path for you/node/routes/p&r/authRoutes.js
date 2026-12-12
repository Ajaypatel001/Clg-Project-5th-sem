const express = require('express');
const router = express.Router();
const AuthController = require('../../controllers/module1Controller/authController');
const User = require('../../models/module1Models/UserModel');

// Existing routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// New route to get user details by email
router.get('/me/:email', async (req, res) => {
    try {
        const user = await User.findByEmail(req.params.email);
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        // Remove password hash before sending
        const { tp_upassword, ...safeUser } = user;
        res.json(safeUser);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
