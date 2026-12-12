const Diary = require('../models/diaryModel');

const DiaryController = {
    createEntry: async (req, res) => {
        try {
            const { entryDate, title, description } = req.body;
            const userId = req.user.id;
            await Diary.create(userId, entryDate, title, description);
            res.status(201).json({ message: 'Diary entry created successfully' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },
    getMyDiary: async (req, res) => {
        try {
            const userId = req.user.id;
            const entries = await Diary.findByUserId(userId);
            res.json(entries);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },
    getTotalEntries: async (req, res) => {
        try {
            const total = await Diary.getTotalEntries();
            res.json({ total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

};

module.exports = DiaryController;
