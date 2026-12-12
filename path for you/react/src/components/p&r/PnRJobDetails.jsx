import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { FaBuilding, FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaBriefcase, FaLaptopHouse, FaCheckCircle, FaEnvelope, FaPhone } from "react-icons/fa";
import "../../css/p&r/PnRJobDetails.css";
import PnRNavbar from "./PnRNavbar"; // Navbar import kiya hai

const PnRJobDetails = () => {
  const { jobType, jobId } = useParams();
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top on mount or job change
    window.scrollTo(0, 0);

    axios
      .get(`http://localhost:5000/api/jobs/${jobType}/${jobId}`)
      .then((response) => {
        if (response.data) {
          setJob(response.data);
          // Fetch similar jobs of the same type
          axios.get(`http://localhost:5000/api/jobs/${jobType}`)
               .then(res => {
                   // Exclude current job and pick top 3
                   const filtered = res.data.filter(j => j.job_id.toString() !== jobId.toString()).slice(0, 3);
                   setSimilarJobs(filtered);
               })
               .catch(err => console.log(err));
        } else {
          setError("Job not found.");
        }
      })
      .catch(() => {
        setError("Failed to fetch job details.");
      });
  }, [jobType, jobId]);

  if (error) return <p className="error">{error}</p>;
  if (!job) return <p className="loading">Loading job details...</p>;

  return (
    <div>
      <PnRNavbar /> {/* Navbar ko add kiya gaya hai */}
      <div className="job-container">
        <h1 className="job-title">{job.jobtitle}</h1>
 {/* Back Button */}
 <button className="back-btn" onClick={() => navigate(-1)}>⬅ Back</button>
        {/* Job Overview */}
        <section className="job-overview">
          <h2>Job Overview</h2>
          <div className="overview-grid">
            <div><FaBuilding /> <strong>Company:</strong> {job.job_company}</div>
            <div><FaMapMarkerAlt /> <strong>Location:</strong> {job.jobLocation}</div>
            <div><FaMoneyBillWave /> <strong>Salary (LPA):</strong> {job.salary_LPA}</div>
            <div><FaBriefcase /> <strong>Experience:</strong> {job.experience}</div>
            <div><FaLaptopHouse /> <strong>Work from Home:</strong> {job.working_home}</div>
          </div>
        </section>

        {/* Job Description */}
        <section className="job-description">
          <h2>Job Description</h2>
          <p>{job.description}</p>
          <h3>Key Responsibilities:</h3>
          <p>{job.responsibility}</p>
          <h3>Requirements:</h3>
          <p>{job.requirements}</p>
          <h3>Qualification:</h3>
          <p>{job.qualification}</p>
        </section>

        {/* Benefits & Perks */}
        <section className="benefits">
          <h2>Benefits & Perks</h2>
          <div className="benefits-grid">
            <div><FaCheckCircle /> <strong>HRA:</strong> {job.hra}</div>
            <div><FaCheckCircle /> <strong>PF:</strong> {job.pf}</div>
            <div><FaCheckCircle /> <strong>ESIC:</strong> {job.esic}</div>
            <div><FaCheckCircle /> <strong>Insurance:</strong> {job.insurance}</div>
            <div><FaCheckCircle /> <strong>Accommodation:</strong> {job.accommodation}</div>
            <div><FaCheckCircle /> <strong>Other Facilities:</strong> {job.other_facility}</div>
          </div>
        </section>

        {/* Apply Button */}
        {jobId && (
          <div className="apply-container">
            <button className="apply-btn" onClick={() => navigate(`/modulei/p&rJobForm`, { state: { jobId: job.job_id, jobTitle: job.jobtitle } })}>Apply Now</button>
          </div>
        )}

        {/* Contact Information */}
        <section className="contact-info">
          <h2>Contact Information</h2>
          <p><FaEnvelope /> <strong>Email:</strong> {job.contactEmail || "careers@company.com"}</p>
          <p><FaPhone /> <strong>Phone:</strong> {job.contactPhone || "+1 (555) 123-4567"}</p>
        </section>

        {/* Similar Jobs */}
        <section className="similar-jobs" style={{ marginTop: '40px', borderTop: '2px solid #f0f0f0', paddingTop: '20px' }}>
            <h2>Similar Jobs</h2>
            <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
                {similarJobs.length > 0 ? (
                    similarJobs.map(sj => (
                        <div key={sj.job_id} style={{ minWidth: '250px', background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>{sj.jobtitle}</h4>
                            <p style={{ margin: '5px 0', color: '#475569', fontSize: '14px' }}><FaBuilding /> {sj.job_company}</p>
                            <p style={{ margin: '5px 0', color: '#475569', fontSize: '14px' }}><FaMapMarkerAlt /> {sj.jobLocation}</p>
                            <button 
                                onClick={() => navigate(`/modulei/p&rjobdetails/${sj.jobType}/${sj.job_id}`)}
                                style={{ marginTop: '10px', padding: '5px 10px', background: 'transparent', border: '1px solid #004aad', color: '#004aad', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                View Job
                            </button>
                        </div>
                    ))
                ) : (
                    <p>No similar jobs found.</p>
                )}
            </div>
        </section>
      </div>
    </div>
  );
};

export default PnRJobDetails;
