// routes/p&r/jobRoutes.js
const express = require('express');
const router = express.Router();
const jobController = require('../../controllers/module1Controller/jobController');

// Routes
router.get('/jobs', jobController.getAllJobs);
router.get('/jobs/:type', jobController.getJobByType);
router.get('/jobs/:type/:id', jobController.getJobByTypeById);
router.post('/jobs/:type', jobController.createJobByType);
router.post('/jobs', jobController.createJob);
router.put('/jobs/:id', jobController.updateJob);
router.delete('/jobs/:id', jobController.deleteJob);
router.get('/jobs/:id', jobController.getJobById);

module.exports = router;