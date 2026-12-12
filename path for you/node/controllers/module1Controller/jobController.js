// controllers/module1Controller/jobController.js
const Job = require('../../models/module1Models/Job');
const jobService = require('../../services/module1Services/jobService');

exports.getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.getAllJobs();
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createJob = async (req, res) => {
    const newJob = req.body;
    try {
        const result = await Job.createJob(newJob);
        res.status(201).json({ message: 'Job created successfully', jobId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getJobById = async (req, res) => {
    const jobId = req.params.id;
    try {
        const job = await Job.getJobById(jobId);
        if (!job.length) {
            return res.status(404).json({ message: 'Job not found' });
        }
        res.json(job[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getJobByType = async (req, res) => {
    const jobType = req.params.type;
    try {
        const jobs = await Job.getJobByType(jobType);
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getJobByTypeById = async (req, res) => {
    const { type, id } = req.params;
    try {
        const job = await Job.getJobByTypeById(type, id);
        if (!job.length) {
            return res.status(404).json({ message: 'Job not found' });
        }
        res.json(job[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createJobByType = async (req, res) => {
    const { jobType } = req.params;
    const newJob = req.body;
    try {
        const result = await Job.createJobByType(jobType, newJob);
        res.status(201).json({ message: 'Job created successfully', jobId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateJob = async (req, res) => {
    const jobId = req.params.id;
    const updatedData = req.body;
    try {
        const result = await Job.updateJob(jobId, updatedData);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Job not found' });
        }
        res.json({ message: 'Job updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteJob = async (req, res) => {
    const jobId = req.params.id;
    try {
        const result = await Job.deleteJob(jobId);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Job not found' });
        }
        res.json({ message: 'Job deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
