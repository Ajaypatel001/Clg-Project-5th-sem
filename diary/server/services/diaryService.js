const Diary = require('../models/diaryModel');

const DiaryService = {
    createEntry: async (userId, entryDate, title, description) => {
        if (!entryDate || !title || !description) {
            throw new Error('All fields (entryDate, title, description) are required');
        }
        return Diary.create(userId, entryDate, title, description);
    },

    getUserDiaryEntries: async (userId) => {
        return Diary.findByUserId(userId);
    },

    getTotalEntries: async () => {
        return Diary.getTotalEntries();
    }
};

module.exports = DiaryService;
