const db = require('../../config/db');

// Helper to generate IDs
const generateId = (prefix) => `${prefix}_${Date.now()}`;

class GuidanceController {
    // --- THESIS ---
    static async submitThesis(req, res) {
        try {
            const { title, description, research_area, user_email } = req.body;
            const file_url = req.file ? req.file.path : null;
            
            // Get user_id from email
            const [users] = await db.execute('SELECT user_id FROM rp_publication_users WHERE email = ?', [user_email]);
            if (!users.length) return res.status(404).json({ error: "User not found" });
            const user_id = users[0].user_id;

            const thesis_id = generateId('THESIS');
            const query = `INSERT INTO rp_theses (thesis_id, thesis_title, description, research_area, file_url, requested_by) VALUES (?, ?, ?, ?, ?, ?)`;
            await db.execute(query, [thesis_id, title, description, research_area, file_url, user_id]);
            
            res.status(201).json({ message: "Thesis submitted successfully", thesis_id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getMyTheses(req, res) {
        try {
            const { email } = req.params;
            const query = `
                SELECT t.* FROM rp_theses t
                JOIN rp_publication_users u ON t.requested_by = u.user_id
                WHERE u.email = ? ORDER BY t.requested_at DESC
            `;
            const [rows] = await db.execute(query, [email]);
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // --- SYNOPSIS ---
    static async submitSynopsis(req, res) {
        try {
            const { title, description, domain, user_email } = req.body;
            const file_url = req.file ? req.file.path : null;
            
            const [users] = await db.execute('SELECT user_id FROM rp_publication_users WHERE email = ?', [user_email]);
            if (!users.length) return res.status(404).json({ error: "User not found" });
            const user_id = users[0].user_id;

            const synopsis_id = generateId('SYN');
            const query = `INSERT INTO rp_synopses (synopsis_id, title, description, domain, file_url, submitted_by) VALUES (?, ?, ?, ?, ?, ?)`;
            await db.execute(query, [synopsis_id, title, description, domain, file_url, user_id]);
            
            res.status(201).json({ message: "Synopsis submitted successfully", synopsis_id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getMySynopses(req, res) {
        try {
            const { email } = req.params;
            const query = `
                SELECT s.* FROM rp_synopses s
                JOIN rp_publication_users u ON s.submitted_by = u.user_id
                WHERE u.email = ? ORDER BY s.submitted_at DESC
            `;
            const [rows] = await db.execute(query, [email]);
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // --- PAPERS ---
    static async submitPaper(req, res) {
        try {
            const { title, abstract, keywords, user_email } = req.body;
            const file_url = req.file ? req.file.path : null;
            
            const [users] = await db.execute('SELECT user_id FROM rp_publication_users WHERE email = ?', [user_email]);
            if (!users.length) return res.status(404).json({ error: "User not found" });
            const user_id = users[0].user_id;

            const paper_id = generateId('PPR');
            const query = `INSERT INTO rp_papers (paper_id, title, abstract, keywords, file_url, submitted_by) VALUES (?, ?, ?, ?, ?, ?)`;
            await db.execute(query, [paper_id, title, abstract, keywords, file_url, user_id]);
            
            res.status(201).json({ message: "Paper submitted successfully", paper_id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getMyPapers(req, res) {
        try {
            const { email } = req.params;
            const query = `
                SELECT p.* FROM rp_papers p
                JOIN rp_publication_users u ON p.submitted_by = u.user_id
                WHERE u.email = ? ORDER BY p.submitted_at DESC
            `;
            const [rows] = await db.execute(query, [email]);
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // --- PPT ---
    static async submitPPT(req, res) {
        try {
            const { topic, description, target_audience, user_email } = req.body;
            const file_url = req.file ? req.file.path : null;
            
            const [users] = await db.execute('SELECT user_id FROM rp_publication_users WHERE email = ?', [user_email]);
            if (!users.length) return res.status(404).json({ error: "User not found" });
            const user_id = users[0].user_id;

            const presentation_id = generateId('PPT');
            const query = `INSERT INTO rp_presentations (presentation_id, topic, description, target_audience, file_url, submitted_by) VALUES (?, ?, ?, ?, ?, ?)`;
            await db.execute(query, [presentation_id, topic, description, target_audience, file_url, user_id]);
            
            res.status(201).json({ message: "Presentation submitted successfully", presentation_id });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getMyPPTs(req, res) {
        try {
            const { email } = req.params;
            const query = `
                SELECT p.* FROM rp_presentations p
                JOIN rp_publication_users u ON p.submitted_by = u.user_id
                WHERE u.email = ? ORDER BY p.submitted_at DESC
            `;
            const [rows] = await db.execute(query, [email]);
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
}

module.exports = GuidanceController;

