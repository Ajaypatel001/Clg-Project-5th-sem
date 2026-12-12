// MasterJobsManagement.js
import React, { useState } from 'react';
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate, Outlet } from 'react-router-dom';
import '../../css/masteradmin/MasterJobsManagement.css';

const initialJobs = [
  { id: 1, title: 'Software Engineer', company: 'Tech Corp', location: 'New York' },
  { id: 2, title: 'Marketing Intern', company: 'Ad Agency', location: 'San Francisco' },
];

const MasterJobsManagement = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState(initialJobs);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);

  const handleAddJob = () => {
    // Relative navigation to the nested route
    navigate("add-new-job");
  };

  const handleEditJob = (job) => {
    console.log("Edit job:", job);
  };

  const handleDeleteJob = (job) => {
    setJobToDelete(job);
    setShowDeletePopup(true);
  };

  const confirmDelete = () => {
    setJobs(jobs.filter(j => j.id !== jobToDelete.id));
    setShowDeletePopup(false);
    setJobToDelete(null);
  };

  return (
    <>
      <div className="jobs-management">
        <h1 className="jobs-management__title">Jobs Management</h1>
        <div className="jobs-management__top-bar">
          <button className="jobs-management__btn" onClick={handleAddJob}>Add New Job</button>
          <button className="jobs-management__btn">Export</button>
          <input className="jobs-management__search-input" type="text" placeholder="Search jobs by title or company" />
          <select className="jobs-management__select">
            <option value="all">All Types</option>
            <option value="full-time">Full-Time</option>
            <option value="part-time">Part-Time</option>
            <option value="internship">Internship</option>
          </select>
        </div>
        <table className="jobs-management__table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Job Title</th>
              <th>Company Name</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.id}</td>
                <td>{job.title}</td>
                <td>{job.company}</td>
                <td>{job.location}</td>
                <td>
                  <button className="jobs-management__btn-edit" onClick={() => handleEditJob(job)}><FaEdit /></button>
                  <button className="jobs-management__btn-delete" onClick={() => handleDeleteJob(job)}><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {showDeletePopup && (
          <div className="jobs-management__delete-popup">
            <p>Are you sure you want to delete {jobToDelete.title}?</p>
            <button className="jobs-management__btn-confirm" onClick={confirmDelete}>Confirm</button>
            <button className="jobs-management__btn-cancel" onClick={() => setShowDeletePopup(false)}>Cancel</button>
          </div>
        )}
      </div>
      {/* Render nested routes (like MasterAddNewJob) here */}
      <Outlet />
    </>
  );
};

export default MasterJobsManagement;
