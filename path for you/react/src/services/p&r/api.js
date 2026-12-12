import axios from 'axios';

const JOBS_API_URL = 'http://localhost:5000/api/jobs';
const APPLICATIONS_API_URL = 'http://localhost:5000/api/applications';
const AUTH_API_URL = 'http://localhost:5000/api/auth';

// Job-related APIs
export const applyJob = async (formData) => {
  try {
    const response = await axios.post(`${APPLICATIONS_API_URL}/apply`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    console.error('Error applying for job:', error);
    throw error;
  }
};

export const getJobs = async () => {
    try {
        const response = await axios.get(JOBS_API_URL);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error.message;
    }
};

export const saveJob = async (userEmail, jobId) => {
    try {
        const response = await axios.post(`${JOBS_API_URL}/saved/save`, { user_email: userEmail, job_id: jobId });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error.message;
    }
};

export const unsaveJob = async (userEmail, jobId) => {
    try {
        const response = await axios.delete(`${JOBS_API_URL}/saved/${userEmail}/${jobId}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error.message;
    }
};

export const getSavedJobs = async (userEmail) => {
    try {
        const response = await axios.get(`${JOBS_API_URL}/saved/${userEmail}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error.message;
    }
};

export const getCourses = async () => {
    const res = await axios.get('http://localhost:5000/api/training/courses');
    return res.data;
};
export const getSessions = async () => {
    const res = await axios.get('http://localhost:5000/api/training/sessions');
    return res.data;
};
export const getEnrollments = async (email) => {
    const res = await axios.get(`http://localhost:5000/api/training/enrollments/${email}`);
    return res.data;
};
export const enroll = async (data) => {
    const res = await axios.post('http://localhost:5000/api/training/enroll', data);
    return res.data;
};
export const getUserProfile = async (email) => {
    const res = await axios.get(`http://localhost:5000/api/auth/me/${email}`);
    return res.data;
};

export const registerUser = async (userData) => {
    const res = await axios.post(`${AUTH_API_URL}/register`, userData);
    return res.data;
};

export const loginUser = async (credentials) => {
    const res = await axios.post(`${AUTH_API_URL}/login`, credentials);
    return res.data;
};
export const getUserApplications = async (userEmail) => {
    try {
        const response = await axios.get(`http://localhost:5000/api/applications/user/${userEmail}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error.message;
    }
};
