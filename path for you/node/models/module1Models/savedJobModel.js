const db = require('../../config/db');

const SavedJob = {
    save: async (user_email, job_id) => {
        const query = 'INSERT INTO rp_saved_jobs (user_email, job_id) VALUES (?, ?)';
        const [results] = await db.execute(query, [user_email, job_id]);
        return results;
    },

    unsave: async (user_email, job_id) => {
        const query = 'DELETE FROM rp_saved_jobs WHERE user_email = ? AND job_id = ?';
        const [results] = await db.execute(query, [user_email, job_id]);
        return results;
    },

    getByEmail: async (user_email) => {
        const query = `
            SELECT s.*, j.jobtitle, j.job_company, j.jobLocation, j.jobType, j.description, j.experience, j.salary_LPA, j.applyStartDate, j.deadline
            FROM rp_saved_jobs s
            JOIN Jobs j ON s.job_id = j.job_id
            WHERE s.user_email = ?
            ORDER BY s.created_at DESC
        `;
        const [results] = await db.execute(query, [user_email]);
        return results;
    }
};

module.exports = SavedJob;

