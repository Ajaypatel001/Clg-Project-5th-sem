import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/diary';

const diaryApi = {
  createEntry: async (entryData, token) => {
    const response = await axios.post(`${API_URL}/entry`, entryData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getMyDiaryEntries: async (token) => {
    const response = await axios.get(`${API_URL}/my-diary`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getTotalEntries: async () => {
    const response = await axios.get(`${API_URL}/total-entries`);  // Ensure this API exists in the backend
    return response.data.total;
  }
};

export default diaryApi;
