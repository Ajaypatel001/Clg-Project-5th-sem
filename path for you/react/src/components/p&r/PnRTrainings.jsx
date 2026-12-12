import React, { useEffect, useState } from "react";
import PnRNavbar from "./PnRNavbar"; 
import "../../css/p&r/PnRTrainings.css";
import { getCourses, getSessions, enroll } from '../../services/p&r/api';

function PnRTrainings() {
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const userEmail = localStorage.getItem('userEmail');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cData, sData] = await Promise.all([
          getCourses(),
          getSessions()
        ]);
        setCourses(cData);
        setSessions(sData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleEnroll = async (type, id) => {
    if (!userEmail) {
      alert("Please login first to enroll.");
      return;
    }
    try {
      const data = { user_email: userEmail };
      if (type === 'course') data.course_id = id;
      if (type === 'session') data.training_id = id;
      
      await enroll(data);
      alert("Enrolled successfully! You can see it in your dashboard.");
    } catch (err) {
      alert("Failed to enroll.");
    }
  };

  return (
    <div style={{ backgroundColor: '#f9f9f9', minHeight: '100vh', paddingBottom: '50px' }}>
      <PnRNavbar />
      <div className="trainings" style={{ padding: '40px 5%' }}>
        
        {loading ? (
          <p>Loading trainings...</p>
        ) : (
          <>
            <h2 style={{ marginBottom: '20px' }}>Available Courses</h2>
            <div className="training-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginBottom: '50px' }}>
              {courses.map(course => (
                <div key={course.course_id} className="training-card" style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <h3>{course.course_name}</h3>
                  <p>{course.course_description}</p>
                  <button 
                    onClick={() => handleEnroll('course', course.course_id)}
                    style={{ background: '#0070ba', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '4px', cursor: 'pointer', marginTop: '15px' }}
                  >
                    Enroll Now
                  </button>
                </div>
              ))}
            </div>

            <h2 style={{ marginBottom: '20px' }}>Live Sessions & Workshops</h2>
            <div className="training-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {sessions.map(session => (
                <div key={session.training_id} className="training-card" style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <h3>{session.training_name}</h3>
                  <p>{session.training_description}</p>
                  <p style={{ fontWeight: 'bold', color: '#555' }}>Date: {new Date(session.training_date).toLocaleDateString()}</p>
                  <button 
                    onClick={() => handleEnroll('session', session.training_id)}
                    style={{ background: '#0070ba', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '4px', cursor: 'pointer', marginTop: '15px' }}
                  >
                    Enroll Now
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PnRTrainings;
