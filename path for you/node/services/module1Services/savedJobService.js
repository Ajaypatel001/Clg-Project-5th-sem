const SavedJob = require('../../models/module1Models/savedJobModel');

const SavedJobService = {
    saveJob: async (user_email, job_id) => {
        return await SavedJob.save(user_email, job_id);
    },

    unsaveJob: async (user_email, job_id) => {
        return await SavedJob.unsave(user_email, job_id);
    },

    getSavedJobs: async (user_email) => {
        return await SavedJob.getByEmail(user_email);
    }
};

module.exports = SavedJobService;

