import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/auth';

const authApi = {

  register: async (userData) => {
    const response = await axios.post(`${API_URL}/register`, userData);
    return response.data;
  },

  login: async (loginData) => {
    const response = await axios.post(`${API_URL}/login`, loginData);
    return response.data;
  },

  getProfile: async (token) => {
    const response = await axios.get(`${API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};

export default authApi;
