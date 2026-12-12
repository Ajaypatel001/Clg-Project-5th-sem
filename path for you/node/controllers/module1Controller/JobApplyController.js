// controllers/jobApplyController.js
const JobApplyService = require('../../services/module1Services//jobApplyService');
const nodemailer = require('nodemailer');

// Configure Nodemailer Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // Use your email provider
  auth: {
    user: process.env.EMAIL_USER || 'your_email@gmail.com', // Must add in .env
    pass: process.env.EMAIL_PASS || 'your_app_password' // Must add in .env
  }
});

const JobApplyController = {
  createJobApply: async (req, res) => {
    try {
      console.log('JobApplyController.createJobApply: Received job application request');
      console.log('req.body:', req.body);
      const jobData = { ...req.body };

      if (!jobData.application_status) {
        jobData.application_status = "Pending";
      }

      const strictFields = ['dob', 'gender', 'passing_year'];
      for (const field of strictFields) {
        if (jobData[field] === "") {
          jobData[field] = null;
        }
      }

      if (jobData.work_experience === "" || !jobData.work_experience) {
        jobData.work_experience = 0;
      }
      
      if (!jobData.resume_path) jobData.resume_path = null;
      if (!jobData.photo_path) jobData.photo_path = null;

      if (req.files) {
        if (req.files.resume && req.files.resume.length > 0) {
          jobData.resume_path = req.files.resume[0].path;
        } else {
          jobData.resume_path = null;
        }
        if (req.files.photo && req.files.photo.length > 0) {
          jobData.photo_path = req.files.photo[0].path;
        } else {
          jobData.photo_path = null;
        }
      }

      await JobApplyService.createJobApply(jobData);
      
      // --- Send Automatic Email Confirmation ---
      try {
        const appliedJob = jobData.job_title ? jobData.job_title : 'General Application';
        const mailOptions = {
          from: process.env.EMAIL_USER || 'no-reply@pathforyou.com',
          to: jobData.email,
          subject: `Job Application Successful - ${appliedJob}`,
          text: `Dear ${jobData.name},\n\nYour job application for the position of "${appliedJob}" has been successfully submitted! We will review your profile and get back to you soon.\n\nThank you,\nPath For You Team`,
          html: `<h3>Dear ${jobData.name},</h3><p>Your job application for the position of <b>"${appliedJob}"</b> has been successfully submitted!</p><p>We will review your profile and get back to you soon.</p><br><p>Thank you,</p><p><b>Path For You Team</b></p>`
        };
        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.error("Error sending confirmation email:", error);
          } else {
            console.log("Confirmation email sent to:", jobData.email);
          }
        });
      } catch (mailError) {
        console.error("Mail Catch Error:", mailError);
      }
      // ------------------------------------------

      res.status(201).json({ message: 'Job application submitted successfully!' });
    } catch (error) {
      console.error('JobApplyController.createJobApply: Error creating job application:', error);
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email or Aadhar number already exists.' });
      }
      res.status(500).json({ error: error.message });
    }
  },

  getAllJobApplies: async (req, res) => {
    try {
      console.log('JobApplyController.getAllJobApplies: Fetching all job applications');
      const jobs = await JobApplyService.getAllJobApplies();
      console.log(`JobApplyController.getAllJobApplies: Retrieved ${jobs.length} job applications`);
      res.json(jobs);
    } catch (error) {
      console.error('JobApplyController.getAllJobApplies: Error fetching job applications:', error);
      res.status(500).json({ error: error.message });
    }
  },

  getJobApplyById: async (req, res) => {
    try {
      console.log(`JobApplyController.getJobApplyById: Fetching job application with id: ${req.params.id}`);
      const job = await JobApplyService.getJobApplyById(req.params.id);
      if (!job) {
        console.log(`JobApplyController.getJobApplyById: No job application found with id: ${req.params.id}`);
        return res.status(404).json({ message: 'Job application not found' });
      }
      console.log('JobApplyController.getJobApplyById: Retrieved job application:', job);
      res.json(job);
    } catch (error) {
      console.error('JobApplyController.getJobApplyById: Error fetching job application:', error);
      res.status(500).json({ error: error.message });
    }
  },

  updateJobApplyStatus: async (req, res) => {
    try {
      console.log(`JobApplyController.updateJobApplyStatus: Updating status for job application with id: ${req.params.id}`);
      await JobApplyService.updateJobApplyStatus(req.params.id, req.body.status);
      console.log('JobApplyController.updateJobApplyStatus: Status updated successfully');
      res.json({ message: 'Application status updated!' });
    } catch (error) {
      console.error('JobApplyController.updateJobApplyStatus: Error updating status:', error);
      res.status(500).json({ error: error.message });
    }
  },

  deleteJobApply: async (req, res) => {
    try {
      console.log(`JobApplyController.deleteJobApply: Deleting job application with id: ${req.params.id}`);
      await JobApplyService.deleteJobApply(req.params.id);
      console.log('JobApplyController.deleteJobApply: Job application deleted successfully');
      res.json({ message: 'Application deleted!' });
    } catch (error) {
      console.error('JobApplyController.deleteJobApply: Error deleting job application:', error);
      res.status(500).json({ error: error.message });
    }
  },

  getUserApplications: async (req, res) => {
    try {
      const email = req.params.email;
      const applications = await JobApplyService.getByEmail(email);
      res.status(200).json(applications);
    } catch (error) {
      console.error('JobApplyController.getUserApplications Error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = JobApplyController;
