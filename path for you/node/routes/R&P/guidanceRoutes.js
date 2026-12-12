const express = require('express');
const router = express.Router();
const GuidanceController = require('../../controllers/module2Controller/guidanceController');
const upload = require('../../middleware/uploadMiddeware'); // Fixed spelling of filename

// Thesis
router.post('/thesis/submit', upload.single('file'), GuidanceController.submitThesis);
router.get('/thesis/my-submissions/:email', GuidanceController.getMyTheses);

// Synopsis
router.post('/synopsis/submit', upload.single('file'), GuidanceController.submitSynopsis);
router.get('/synopsis/my-submissions/:email', GuidanceController.getMySynopses);

// Paper
router.post('/paper/submit', upload.single('file'), GuidanceController.submitPaper);
router.get('/paper/my-submissions/:email', GuidanceController.getMyPapers);

// PPT
router.post('/ppt/submit', upload.single('file'), GuidanceController.submitPPT);
router.get('/ppt/my-submissions/:email', GuidanceController.getMyPPTs);

module.exports = router;

