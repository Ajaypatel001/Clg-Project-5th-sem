const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

const UserController = {
    getProfile: async (req, res) => {
        try {
            const user = req.user; // Assuming `authMiddleware` sets `req.user`
            res.json({
                id: user.id,
                name: user.name,
                email: user.email,
                created_at: user.created_at
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to retrieve profile' });
        }
    },

    updateProfile: async (req, res) => {
        try {
            const userId = req.user.id; // Assuming `authMiddleware` sets `req.user`
            const { name, email, password } = req.body;

            if (!name || !email) {
                return res.status(400).json({ error: 'Name and email are required' });
            }

            // Hash password if provided
            let hashedPassword = null;
            if (password) {
                hashedPassword = await bcrypt.hash(password, 10);
            }

            // Update user details
            await User.update(userId, name, email, hashedPassword || req.user.password);

            res.json({ message: 'Profile updated successfully' });
        } catch (error) {
            res.status(400).json({ error: 'Failed to update profile' });
        }
    }
};

module.exports = UserController;
