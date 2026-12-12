import React, { useState, useEffect } from "react";
import axios from "axios";
import PnRNavbar from "./PnRNavbar"; // Import Navbar component
import "../../css/p&r/PnRNotifications.css";

function PnRNotifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/jobs");
        const jobs = response.data;
        // Transform jobs into notifications
        const jobNotifs = jobs.map(job => ({
          id: job.job_id,
          message: `New job posted: ${job.jobtitle} at ${job.job_company}. Apply before ${new Date(job.deadline).toLocaleDateString()}!`
        }));
        setNotifications(jobNotifs);
      } catch (error) {
        console.error("Error fetching jobs for notifications:", error);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div>
      <PnRNavbar /> {/* Navbar added here */}
      <div className="notifications">
        <h2>Notifications</h2>
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div key={notif.id} className="notification-card">
              <p>{notif.message}</p>
            </div>
          ))
        ) : (
          <div className="notification-card">
            <p>No new notifications at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PnRNotifications;
