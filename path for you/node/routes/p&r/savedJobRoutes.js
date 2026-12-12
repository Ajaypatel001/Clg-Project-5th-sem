const express = require('express');
const SavedJobController = require('../../controllers/module1Controller/savedJobController');
const router = express.Router();

router.post('/save', SavedJobController.saveJob);
router.delete('/:user_email/:job_id', SavedJobController.unsaveJob);
router.get('/:user_email', SavedJobController.getSavedJobs);

module.exports = router;

