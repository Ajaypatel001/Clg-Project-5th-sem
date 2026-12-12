import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserApplications, getSavedJobs, getEnrollments, getUserProfile } from '../../services/p&r/api';
import PnRNavbar from './PnRNavbar';
import { FaBookmark, FaBriefcase, FaAlignLeft, FaHeart, FaLaptopCode, FaCalendarAlt } from "react-icons/fa";
import "../../css/p&r/PnRDashboard.css"; 

const PnRDashboard = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [savedJobs, setSavedJobs] = useState([]);
    const [enrollments, setEnrollments] = useState({ courses: [], trainings: [] });
    const [userProfile, setUserProfile] = useState(null);
    const [activeTab, setActiveTab] = useState('applications');
    const [loading, setLoading] = useState(true);
    const userEmail = localStorage.getItem('userEmail');

    // Get display name from database profile, fallback to email prefix
    let rawName = userProfile?.tp_uname;
    if (!rawName) {
        rawName = userEmail ? userEmail.split('@')[0] : 'User';
    }
    
    // Capitalize first letter of each word
    const displayName = rawName.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    
    // Get initials based on real name
    const words = displayName.trim().split(/\s+/);
    let initials = '';
    if (words.length > 1) {
        initials = (words[0][0] + words[1][0]).toUpperCase();
    } else if (words[0]) {
        initials = words[0].substring(0, 2).toUpperCase();
    }

    useEffect(() => {
        if (!userEmail) {
            navigate('/modulei/p&rlogin');
            return;
        }
        
        const fetchData = async () => {
            setLoading(true);
            try {
                const [appsData, savedData, enrollData, profileData] = await Promise.all([
                    getUserApplications(userEmail).catch(() => []),
                    getSavedJobs(userEmail).catch(() => []),
                    getEnrollments(userEmail).catch(() => ({ courses: [], trainings: [] })),
                    getUserProfile(userEmail).catch(() => null)
                ]);
                setApplications(appsData);
                setSavedJobs(savedData);
                setEnrollments(enrollData);
                if (profileData) setUserProfile(profileData);
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [userEmail, navigate]);

    return (
        <div className="dashboard-container">
            <PnRNavbar />
            
            <div className="dashboard-top-banner">
                <div className="breadcrumb">Home &gt;</div>
                <h1 className="dashboard-title">Dashboard</h1>
            </div>

            <div className="dashboard-main-card">
                <div className="profile-section">
                    <div className="profile-avatar">{initials}</div>
                    <h2 className="profile-name">{displayName}</h2>
                    <p className="profile-subtitle">Learner From 2026</p>
                </div>
                
                <div className="stats-section">
                    <div className="stat-col">
                        <h4 className="stat-heading">Content Preferences:</h4>
                        <p className="stat-subtext">You don't have any content preferences yet.</p>
                        <button className="add-pref-btn">Add content preferences</button>
                    </div>

                    <div className="stat-col">
                        <h4 className="stat-heading">Progress & History &rarr;</h4>
                        <p className="stat-subtext">So far you have applied to</p>
                        <h3 className="stat-numbers">
                            <span className="big-num">{applications.length}</span> Jobs, <span className="big-num">{savedJobs.length}</span> Saved
                        </h3>
                        <p className="stat-subtext"><span className="big-num">{enrollments.trainings ? enrollments.trainings.length : 0}</span> Live Sessions</p>
                        
                        {enrollments.courses && enrollments.courses.length > 0 && (
                            <div className="learning-path">
                                <p className="path-label">Learning Path</p>
                                <p className="path-link" onClick={() => navigate('/modulei/p&rtraining')}>{enrollments.courses[0].course_name}</p>
                                <p className="path-percent">In Progress</p>
                            </div>
                        )}
                    </div>

                    <div className="stat-col">
                        <h4 className="stat-heading">Exams</h4>
                        <p className="stat-subtext">Upcoming exams</p>
                        <h3 className="stat-numbers"><span className="big-num">0</span> Exams Scheduled</h3>
                    </div>
                </div>
            </div>

            <div className="pref-banner">
                <div>
                    <strong>You have no content preferences selected yet</strong>
                    <p>Adding preferences help us tailor recommendations to your career goals</p>
                </div>
                <button className="add-pref-btn">Add your preferences</button>
            </div>

            <div className="continue-learning-section">
                <h2>Continue Learning</h2>
                <p className="continue-subtext">Continue where you left off.</p>
                
                <div className="dashboard-tabs">
                    <span className={`tab ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => setActiveTab('applications')}>
                        In Progress (My Applications)
                    </span>
                    <span className={`tab ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
                        My Favorites (Saved Jobs)
                    </span>
                    <span className={`tab ${activeTab === 'courses' ? 'active' : ''}`} onClick={() => setActiveTab('courses')}>
                        My Enrolled Courses
                    </span>
                    <span className={`tab ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>
                        My Live Sessions
                    </span>
                </div>

                <div className="tab-content">
                    {loading ? (
                        <p>Loading your data...</p>
                    ) : (
                        <div className="tab-content-grid">
                            {activeTab === 'applications' && (
                                applications.length > 0 ? (
                                    applications.map(app => (
                                        <div key={app.id} className="dash-course-card">
                                            <div className="card-tag">
                                                <FaAlignLeft /> Multiple
                                            </div>
                                            <h3 className="card-title">{app.jobtitle || "Job Application"}</h3>
                                            
                                            <div className="card-badges">
                                                <span className="badge badge-blue">Job</span>
                                                <span className={`badge ${app.application_status === 'Accepted' ? 'badge-green' : 'badge-purple'}`}>
                                                    {app.application_status}
                                                </span>
                                            </div>
                                            
                                            <p className="card-duration">
                                                Applied on<br/>
                                                {new Date(app.created_at).toLocaleDateString()}
                                            </p>
                                            
                                            <div className="card-footer">
                                                <span style={{ fontSize: '12px', color: '#666' }}>{app.job_company || "Company"}</span>
                                                <FaBookmark style={{ color: '#0070ba', cursor: 'pointer' }} />
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <h3>You haven't applied to any jobs yet.</h3>
                                        <button className="browse-btn" onClick={() => navigate('/modulei/p&rjobs')}>Browse Jobs</button>
                                    </div>
                                )
                            )}

                            {activeTab === 'saved' && (
                                savedJobs.length > 0 ? (
                                    savedJobs.map(job => (
                                        <div key={job.job_id} className="dash-course-card">
                                            <div className="card-tag">
                                                <FaAlignLeft /> Saved
                                            </div>
                                            <h3 className="card-title">{job.jobtitle}</h3>
                                            
                                            <div className="card-badges">
                                                <span className="badge badge-purple">Saved Job</span>
                                            </div>
                                            
                                            <p className="card-duration">
                                                Location<br/>
                                                {job.jobLocation}
                                            </p>
                                            
                                            <div className="card-footer">
                                                <button 
                                                    style={{ border: 'none', background: 'none', color: '#0070ba', cursor: 'pointer', padding: 0, fontWeight: 'bold' }}
                                                    onClick={() => navigate(`/modulei/p&rjobdetails/${job.jobType}/${job.job_id}`)}
                                                >
                                                    View Details
                                                </button>
                                                <FaHeart style={{ color: '#dc2626' }} />
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <h3>You haven't saved any jobs.</h3>
                                        <button className="browse-btn" onClick={() => navigate('/modulei/p&rjobs')}>Browse Jobs</button>
                                    </div>
                                )
                            )}

                            {activeTab === 'courses' && (
                                enrollments.courses && enrollments.courses.length > 0 ? (
                                    enrollments.courses.map(course => (
                                        <div key={course.course_id} className="dash-course-card">
                                            <div className="card-tag">
                                                <FaLaptopCode /> Course
                                            </div>
                                            <h3 className="card-title">{course.course_name}</h3>
                                            
                                            <div className="card-badges">
                                                <span className="badge badge-blue">Online</span>
                                            </div>
                                            
                                            <p className="card-duration">
                                                {course.course_description}
                                            </p>
                                            
                                            <div className="card-footer">
                                                <button style={{ border: 'none', background: 'none', color: '#0070ba', cursor: 'pointer', padding: 0, fontWeight: 'bold' }}>
                                                    Continue Course
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <h3>You are not enrolled in any courses.</h3>
                                        <button className="browse-btn" onClick={() => navigate('/modulei/p&rtraining')}>Explore Courses</button>
                                    </div>
                                )
                            )}

                            {activeTab === 'sessions' && (
                                enrollments.trainings && enrollments.trainings.length > 0 ? (
                                    enrollments.trainings.map(session => (
                                        <div key={session.training_id} className="dash-course-card">
                                            <div className="card-tag">
                                                <FaCalendarAlt /> Live Session
                                            </div>
                                            <h3 className="card-title">{session.training_name}</h3>
                                            
                                            <div className="card-badges">
                                                <span className="badge badge-green">Scheduled</span>
                                            </div>
                                            
                                            <p className="card-duration">
                                                Session Date<br/>
                                                {new Date(session.training_date).toLocaleDateString()}
                                            </p>
                                            
                                            <div className="card-footer">
                                                <button style={{ border: 'none', background: 'none', color: '#0070ba', cursor: 'pointer', padding: 0, fontWeight: 'bold' }}>
                                                    Join Session
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <h3>You don't have any upcoming live sessions.</h3>
                                        <button className="browse-btn" onClick={() => navigate('/modulei/p&rtraining')}>Find Sessions</button>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PnRDashboard;
