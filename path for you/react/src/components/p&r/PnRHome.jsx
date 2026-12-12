import React, { useState, useEffect } from "react";
import Sidebar from "./PnRLeftSidebar";
import Footer from "./PnRFooter";
import PnRNavbar from "./PnRNavbar";
import { getJobs } from "../../services/p&r/PnRHomeService";
import { useNavigate } from "react-router-dom";
import "../../css/p&r/PnRHome.css";

function PnRHome() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      const jobData = await getJobs();
      console.log("Fetched jobs:", jobData); // Debugging log
      setJobs(jobData);
    };
    fetchJobs();
  }, []);
  

  const handleViewMore = (jobType, jobId) => {
    navigate(`/modulei/p&rjobdetails/${jobType}/${jobId}`);
  };
  

  return (
    <div className="page-container1">
      <PnRNavbar />
      <div className="content-container1">
        <Sidebar />
        <div className="main-content1">
          <div className="section1">
            <h2>🌟 Latest Jobs</h2>
            <h6>Explore the latest job opportunities available for you.</h6>
            <div className="card-list1">
              {jobs.length > 0 ? (
                jobs.map((job, index) => (
                  <div key={job.id || index} className="card1">
                    <p><strong>Title:</strong> {job.jobtitle || "Unknown Title"}</p>
                    <p><strong>Company:</strong> {job.job_company || "Unknown Company"}</p>
                    <p><strong>Location:</strong> {job.jobLocation || "Unknown Location"}</p>
                    <p><strong>Type:</strong> {job.jobType || "Unknown Type"}</p>
                    <button onClick={() => handleViewMore(job.jobType, job.job_id)}>View More</button>
                 </div>

                ))
                
              ) : (
                <p>Loading jobs...</p>
              )}
            </div>
          </div>
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default PnRHome;