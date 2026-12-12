import axios from 'axios';

const API_URL = 'http://localhost:5000/api/rp/guidance';

// Helper for multipart/form-data
const getHeaders = () => ({
    headers: { 'Content-Type': 'multipart/form-data' }
});

// THESIS
export const submitThesis = async (formData) => {
    const res = await axios.post(`${API_URL}/thesis/submit`, formData, getHeaders());
    return res.data;
};
export const getMyTheses = async (email) => {
    const res = await axios.get(`${API_URL}/thesis/my-submissions/${email}`);
    return res.data;
};

// SYNOPSIS
export const submitSynopsis = async (formData) => {
    const res = await axios.post(`${API_URL}/synopsis/submit`, formData, getHeaders());
    return res.data;
};
export const getMySynopses = async (email) => {
    const res = await axios.get(`${API_URL}/synopsis/my-submissions/${email}`);
    return res.data;
};

// PAPER
export const submitPaper = async (formData) => {
    const res = await axios.post(`${API_URL}/paper/submit`, formData, getHeaders());
    return res.data;
};
export const getMyPapers = async (email) => {
    const res = await axios.get(`${API_URL}/paper/my-submissions/${email}`);
    return res.data;
};

// PPT
export const submitPPT = async (formData) => {
    const res = await axios.post(`${API_URL}/ppt/submit`, formData, getHeaders());
    return res.data;
};
export const getMyPPTs = async (email) => {
    const res = await axios.get(`${API_URL}/ppt/my-submissions/${email}`);
    return res.data;
};

