const express = require('express');
const DiaryController = require('../controllers/diaryController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/entry', authMiddleware, DiaryController.createEntry);
router.get('/my-diary', authMiddleware, DiaryController.getMyDiary);
router.get('/total-entries', DiaryController.getTotalEntries);
module.exports = router;
