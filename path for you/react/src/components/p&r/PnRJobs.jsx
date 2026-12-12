import React, { useEffect, useState, useMemo } from "react";
import "../../css/p&r/PnRJobs.css";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { FaBuilding, FaMapMarkerAlt } from "react-icons/fa";
import { MdOutlineBookmarkBorder, MdBookmark, MdClose } from "react-icons/md";
import PnRNavbar from "./PnRNavbar";
import { saveJob, unsaveJob, getSavedJobs } from "../../services/p&r/api";

// Hook to parse query parameters
function useQuery() {
  const { search } = useLocation();
  return React.useMemo(() => new URLSearchParams(search), [search]);
}

function PnRJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobType, setJobType] = useState("All");
  const [jobTimeType, setJobTimeType] = useState("");
  
  // Advanced Filters
  const [locationFilter, setLocationFilter] = useState("");
  const [expFilter, setExpFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 10;
  
  // Saved Jobs state
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  
  const navigate = useNavigate();
  const query = useQuery();
  const searchKeyword = query.get("search") || "";
  const userEmail = localStorage.getItem('userEmail');

  // Fetch Jobs & Saved Jobs
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const url = "http://localhost:5000/api/jobs";
  
        const response = await axios.get(url);
        setJobs(response.data);
  
        // Fetch saved jobs if logged in
        if (userEmail) {
           const saved = await getSavedJobs(userEmail);
           const savedIds = new Set(saved.map(j => j.job_id));
           setSavedJobIds(savedIds);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userEmail]);

  // Handle Bookmark
  const toggleBookmark = async (jobId) => {
      if (!userEmail) {
          alert("Please login to save jobs.");
          return;
      }
      try {
          if (savedJobIds.has(jobId)) {
              await unsaveJob(userEmail, jobId);
              setSavedJobIds(prev => {
                  const next = new Set(prev);
                  next.delete(jobId);
                  return next;
              });
          } else {
              await saveJob(userEmail, jobId);
              setSavedJobIds(prev => new Set(prev).add(jobId));
          }
      } catch (err) {
          alert("Failed to save job");
      }
  };

  // Filter & Sort logic
  const filteredJobs = useMemo(() => {
    let result = jobs;

    if (jobType !== "All") {
      result = result.filter(job => job.jobType === jobType);
    }

    if (searchKeyword) {
      const lowerSearch = searchKeyword.toLowerCase();
      result = result.filter(job => 
        (job.jobtitle && job.jobtitle.toLowerCase().includes(lowerSearch)) ||
        (job.job_company && job.job_company.toLowerCase().includes(lowerSearch)) ||
        (job.description && job.description.toLowerCase().includes(lowerSearch)) ||
        (job.jobLocation && job.jobLocation.toLowerCase().includes(lowerSearch))
      );
    }

    if (jobTimeType) {
      result = result.filter(job => {
        // Use DB column if it exists, otherwise fallback to string matching
        if (job.job_time_type) {
          return job.job_time_type === jobTimeType;
        }
        const lowerType = jobTimeType.toLowerCase();
        return (
          (job.jobtitle && job.jobtitle.toLowerCase().includes(lowerType)) ||
          (job.description && job.description.toLowerCase().includes(lowerType)) ||
          (job.job_work_profile && job.job_work_profile.toLowerCase().includes(lowerType))
        );
      });
    }

    if (locationFilter) {
        result = result.filter(job => job.jobLocation && job.jobLocation.toLowerCase().includes(locationFilter.toLowerCase()));
    }

    if (expFilter) {
        // Simple string match for experience for now
        result = result.filter(job => job.experience && job.experience.toLowerCase().includes(expFilter.toLowerCase()));
    }

    // Sort
    result.sort((a, b) => {
        if (sortBy === 'newest') {
            return new Date(b.createdAt) - new Date(a.createdAt);
        } else if (sortBy === 'deadline') {
            return new Date(a.deadline) - new Date(b.deadline);
        }
        return 0;
    });

    return result;
  }, [jobs, jobType, searchKeyword, jobTimeType, locationFilter, expFilter, sortBy]);

  // Pagination logic
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Navigate to more details
  const handleMoreDetails = (jobType, jobId) => {
    navigate(`/modulei/p&rjobdetails/${jobType}/${jobId}`);
  };

  return (
    <div>
      <PnRNavbar />
      <div className="job-listings-container">
        
        {searchKeyword && (
          <div style={{ padding: '10px 20px', background: '#e0f2fe', borderRadius: '5px', marginBottom: '15px' }}>
            Showing search results for: <strong>"{searchKeyword}"</strong>
            <button 
              onClick={() => navigate('/modulei/p&rjobs')}
              style={{ marginLeft: '15px', padding: '5px 10px', cursor: 'pointer' }}
            >
              Clear Search
            </button>
          </div>
        )}

        <div className="job-type-buttons">
          <button className="back-btn" onClick={() => navigate(-1)} style={{ backgroundColor: '#dc2626', color: 'white', fontWeight: 'bold', marginRight: '10px' }}>⬅ Back</button>
          <button className={`bt ${jobType === "All" ? "active" : ""}`} onClick={() => setJobType("All")}>All Jobs</button>
          <button className={`bt ${jobType === "Technical" ? "active" : ""}`} onClick={() => setJobType("Technical")}>Technical Jobs</button>
          <button className={`bt ${jobType === "Non-Technical" ? "active" : ""}`} onClick={() => setJobType("Non-Technical")}>Non-Technical Jobs</button>
          
          {/* Time Filters */}
          <span style={{ margin: '0 10px', color: '#666' }}>|</span>
          <button className={`bt ${jobTimeType === "Full-Time" ? "active" : ""}`} onClick={() => setJobTimeType(jobTimeType === "Full-Time" ? "" : "Full-Time")}>Full-Time</button>
          <button className={`bt ${jobTimeType === "Part-Time" ? "active" : ""}`} onClick={() => setJobTimeType(jobTimeType === "Part-Time" ? "" : "Part-Time")}>Part-Time</button>
        </div>

        {/* Advanced Filters */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', flexWrap: 'wrap' }}>
            <input 
                type="text" 
                placeholder="Filter by Location (e.g. Pune)" 
                value={locationFilter} 
                onChange={(e) => setLocationFilter(e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', flex: 1, minWidth: '200px' }}
            />
            <input 
                type="text" 
                placeholder="Filter by Experience (e.g. Fresher)" 
                value={expFilter} 
                onChange={(e) => setExpFilter(e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', flex: 1, minWidth: '200px' }}
            />
            <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
            >
                <option value="newest">Sort by: Newest First</option>
                <option value="deadline">Sort by: Deadline Approaching</option>
            </select>
        </div>

        <div className="job-div">
          <div className="job-cont1">
            {loading ? (
              <p className="no-jobs">Loading jobs, please wait...</p>
            ) : currentJobs.length > 0 ? (
              currentJobs.map((job) => (
                <div key={job.job_id} className="job-card">
                  <div className="job-header">
                    <p className="job-title">{job.jobtitle}</p>
                    <div className="job-icons">
                      {savedJobIds.has(job.job_id) ? (
                          <MdBookmark className="icon" style={{ color: '#004aad' }} onClick={() => toggleBookmark(job.job_id)} title="Unsave Job"/>
                      ) : (
                          <MdOutlineBookmarkBorder className="icon" onClick={() => toggleBookmark(job.job_id)} title="Save Job"/>
                      )}
                    </div>
                  </div>
                  <div className="job-info">
                    <p><FaBuilding /> {job.job_company}</p>
                    <p><FaMapMarkerAlt /> {job.jobLocation}</p>
                  </div>
                  <p className="job-description">{job.description && job.description.substring(0, 150)}...</p>

                  {/* Date Section */}
                  <div className="job-dates">
                    <div>📅 Posted: {new Date(job.createdAt).toLocaleDateString()}</div>
                    <div>⏳ Apply Start: {new Date(job.applyStartDate).toLocaleDateString()}</div>
                    <div>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</div>
                  </div>

                  <button onClick={() => handleMoreDetails(job.jobType, job.job_id)} className="apply-btn">
                    View More Details
                  </button>
                </div>
              ))
            ) : (
              <p className="no-jobs">No jobs found matching your criteria.</p>
            )}
          </div>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px', gap: '5px' }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                    <button 
                        key={number} 
                        onClick={() => paginate(number)}
                        style={{
                            padding: '8px 12px',
                            border: '1px solid #004aad',
                            background: currentPage === number ? '#004aad' : 'white',
                            color: currentPage === number ? 'white' : '#004aad',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {number}
                    </button>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default PnRJobs;
