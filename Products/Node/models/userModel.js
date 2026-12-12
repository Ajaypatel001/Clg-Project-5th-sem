const db = require('../config/db');

const User = {
    create: async (name, email, password) => {
        const query = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
        return db.execute(query, [name, email, password]);
    },
    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = ?';
        const [rows] = await db.execute(query, [email]);
        return rows[0];
    },
    findById: async (id) => {
        const query = 'SELECT * FROM users WHERE id = ?';
        const [rows] = await db.execute(query, [id]);
        return rows[0];
    },
    update: async (id, name, email, password) => {
        const query = 'UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?';
        return db.execute(query, [name, email, password, id]);
    }
};

module.exports = User;
