const SavedJobService = require('../../services/module1Services/savedJobService');

const SavedJobController = {
    saveJob: async (req, res) => {
        try {
            const { user_email, job_id } = req.body;
            if (!user_email || !job_id) {
                return res.status(400).json({ error: 'Missing user_email or job_id' });
            }
            await SavedJobService.saveJob(user_email, job_id);
            res.status(201).json({ message: 'Job saved successfully' });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Job already saved' });
            }
            res.status(500).json({ error: error.message });
        }
    },

    unsaveJob: async (req, res) => {
        try {
            const { user_email, job_id } = req.params;
            await SavedJobService.unsaveJob(user_email, job_id);
            res.status(200).json({ message: 'Job unsaved successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getSavedJobs: async (req, res) => {
        try {
            const { user_email } = req.params;
            const savedJobs = await SavedJobService.getSavedJobs(user_email);
            res.status(200).json(savedJobs);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = SavedJobController;

