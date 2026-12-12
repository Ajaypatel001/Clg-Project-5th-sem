const express = require('express');
const router = express.Router();
const db = require('../../config/db');

// Get all courses
router.get('/courses', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Courses');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all training
router.get('/sessions', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Training');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Enroll in a course or training
router.post('/enroll', async (req, res) => {
    try {
        const { user_email, course_id, training_id } = req.body;
        if (!user_email) return res.status(400).json({ error: 'Email required' });
        
        await db.execute('INSERT INTO tp_enrollments (user_email, course_id, training_id) VALUES (?, ?, ?)', 
            [user_email, course_id || null, training_id || null]);
        res.status(201).json({ message: 'Enrolled successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get user enrollments
router.get('/enrollments/:email', async (req, res) => {
    try {
        const { email } = req.params;
        const [courses] = await db.execute(`
            SELECT c.* FROM Courses c
            JOIN tp_enrollments e ON c.course_id = e.course_id
            WHERE e.user_email = ?
        `, [email]);
        
        const [trainings] = await db.execute(`
            SELECT t.* FROM Training t
            JOIN tp_enrollments e ON t.training_id = e.training_id
            WHERE e.user_email = ?
        `, [email]);
        
        res.json({ courses, trainings });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

