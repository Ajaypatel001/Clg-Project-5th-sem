const Job = require('../../models/module1Models/Job');

exports.getJobs = (callback) => {
    Job.getAllJobs(callback);
};

exports.addJob = (jobData, callback) => {
    Job.createJob(jobData, callback);
};

exports.getJobByType = (jobType, callback) => {
    Job.getJobByType(jobType, callback);
};

exports.getJobByTypeById = (jobType, jobId, callback) => {
    Job.getJobByTypeById(jobType, jobId, callback);
};

exports.addJobByType = (jobType, jobData, callback) => {
    Job.createJobByType(jobType, jobData, callback);
};

exports.updateJob = (jobId, jobData, callback) => {
    Job.updateJob(jobId, jobData, callback);
};

exports.deleteJob = (jobId, callback) => {
    Job.deleteJob(jobId, callback);
};

exports.getJobById = (jobId, callback) => {
    Job.getJobById(jobId, callback);
};