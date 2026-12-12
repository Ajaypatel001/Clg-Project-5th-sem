const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

const UserService = {
    getProfile: async (userId) => {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at
        };
    },

    updateProfile: async (userId, name, email, password) => {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }

        if (!name || !email) {
            throw new Error('Name and email are required');
        }

        let hashedPassword = user.password; // Keep the existing password
        if (password) {
            hashedPassword = await bcrypt.hash(password, 10);
        }

        await User.update(userId, name, email, hashedPassword);
        return { message: 'Profile updated successfully' };
    }
};

module.exports = UserService;
