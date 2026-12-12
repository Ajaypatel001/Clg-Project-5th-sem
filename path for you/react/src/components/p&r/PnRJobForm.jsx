import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { State, City } from 'country-state-city';
import { applyJob } from '../../services/p&r/api';
import '../../css/p&r/PnRjobForm1.css';

const JobForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { jobId, jobTitle } = location.state || {}; // Get job info from router state

  const [formData, setFormData] = useState({
    name: '', 
    email: localStorage.getItem('userEmail') || '', 
    phone: '', dob: '', gender: '', qualification: '',
    specialization: '', passing_year: '', university: '', work_experience: '',
    skills: '', resume: null, aadhar_no: '', photo: null, state: '', district: '', city: ''
  });

  const [statesList, setStatesList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);

  // Load all Indian states on mount
  useEffect(() => {
    const indiaStates = State.getStatesOfCountry('IN');
    setStatesList(indiaStates);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'state') {
      const selectedStateObj = statesList.find(s => s.name === value);
      if (selectedStateObj) {
        const stateCities = City.getCitiesOfState('IN', selectedStateObj.isoCode);
        setCitiesList(stateCities);
      } else {
        setCitiesList([]);
      }
      setFormData({ ...formData, state: value, district: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files.length > 0) {
      const file = files[0];
      if (name === 'resume' && file.size > 100 * 1024 * 1024) {
        alert("Resume file size must be less than 100MB");
        e.target.value = null;
        return;
      }
      setFormData({ ...formData, [name]: file });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    
    // Append jobId FIRST (multer likes text fields before files)
    if (jobId) {
      data.append('job_id', jobId);
      data.append('job_title', jobTitle);
    }
    
    for (const key in formData) {
      data.append(key, formData[key]);
    }

    try {
      await applyJob(data);
      
      setFormData({
        name: '', email: localStorage.getItem('userEmail') || '', phone: '', dob: '', gender: '', qualification: '',
        specialization: '', passing_year: '', university: '', work_experience: '',
        skills: '', resume: null, aadhar_no: '', photo: null, state: '', district: '', city: ''
      });
      setCitiesList([]);
      e.target.reset();

      // Navigate to success page instead of alert
      navigate('/modulei/p&rsuccess');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        alert(`Form Submit Failed: ${error.response.data.error}`);
      } else {
        alert('Error submitting job application! Please check console for details.');
      }
    }
  };

  return (
    <div className="job-form-wrapper">
      <div className="form-top-actions">
        <button type="button" className="action-btn" onClick={() => navigate(-1)}>
          <i className="fa-solid fa-arrow-left"></i> Back
        </button>
      </div>

      <form className="job-form" onSubmit={handleSubmit}>
        <h2>Job Application Form</h2>
        {jobTitle && (
          <div style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#555', fontSize: '15px' }}>
            Applying for: <strong>{jobTitle}</strong>
          </div>
        )}

        <h3>Personal Information</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Name <span className="required">*</span></label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
          </div>
          <div className="form-group">
            <label>Email <span className="required">*</span></label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Phone <span className="required">*</span></label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required placeholder="10-digit number" />
          </div>
          <div className="form-group">
            <label>Date of Birth <span className="required">*</span></label>
            <input type="date" name="dob" value={formData.dob} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Gender <span className="required">*</span></label>
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Aadhar Number <span className="required">*</span></label>
            <input type="text" name="aadhar_no" value={formData.aadhar_no} onChange={handleChange} required placeholder="12-digit Aadhar" maxLength="12" />
          </div>
        </div>

        <h3>Qualification & Experience</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Qualification <span className="required">*</span></label>
            <input type="text" name="qualification" value={formData.qualification} onChange={handleChange} required placeholder="e.g. B.Tech" />
          </div>
          <div className="form-group">
            <label>Specialization <span className="required">*</span></label>
            <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required placeholder="e.g. Computer Science" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Passing Year <span className="required">*</span></label>
            <input type="number" name="passing_year" value={formData.passing_year} onChange={handleChange} required placeholder="YYYY" min="1980" max="2030" />
          </div>
          <div className="form-group">
            <label>University <span className="required">*</span></label>
            <input type="text" name="university" value={formData.university} onChange={handleChange} required placeholder="University Name" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Work Exp (Years) <span className="required">*</span></label>
            <input type="number" name="work_experience" value={formData.work_experience} onChange={handleChange} required placeholder="e.g. 2" min="0" />
          </div>
          <div className="form-group">
            <label>Skills <span className="required">*</span></label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} required placeholder="React, Node, SQL..." />
          </div>
        </div>

        <h3>Address</h3>
        <div className="form-row">
          <div className="form-group">
            <label>State <span className="required">*</span></label>
            <select name="state" value={formData.state} onChange={handleChange} required>
              <option value="">Select State</option>
              {statesList.map(stateObj => (
                <option key={stateObj.isoCode} value={stateObj.name}>{stateObj.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>District/City <span className="required">*</span></label>
            <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state}>
              <option value="">Select District</option>
              {citiesList.map(cityObj => (
                <option key={cityObj.name} value={cityObj.name}>{cityObj.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group full-width">
            <label>Local City/Town <span className="required">*</span></label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} required placeholder="Local City or Town Name" />
          </div>
        </div>

        <h3>Document Upload</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Resume (PDF, max 100MB) <span className="required">*</span></label>
            <input type="file" name="resume" accept=".pdf" onChange={handleFileChange} required />
          </div>
          <div className="form-group">
            <label>Photo (Image) <span className="required">*</span></label>
            <input type="file" name="photo" accept="image/*" onChange={handleFileChange} required />
          </div>
        </div>

        <button type="submit">Submit Application</button>
      </form>
    </div>
  );
};

export default JobForm;
