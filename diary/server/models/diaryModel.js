const db = require('../config/db');

const Diary = {
    create: async (userId, entryDate, title, description) => {
        const query = 'INSERT INTO diary_entries (user_id, entry_date, title, description) VALUES (?, ?, ?, ?)';
        return db.execute(query, [userId, entryDate, title, description]);
    },
    findByUserId: async (userId) => {
        const query = 'SELECT * FROM diary_entries WHERE user_id = ? ORDER BY entry_date DESC';
        const [rows] = await db.execute(query, [userId]);
        return rows;
    },
    getTotalEntries: async () => {
        const query = 'SELECT COUNT(*) AS total FROM diary_entries';
        const [rows] = await db.execute(query);
        return rows[0].total;
    }
};

module.exports = Diary;
