import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Users
export const loginUser = async (email, password) => {
  const res = await axios.post(`${API_URL}/login`, { email, password });
  return res.data;
};

export const loginAdmin = async (email, password) => {
  const res = await axios.post(`${API_URL}/admin/login`, { email, password });
  return res.data;
};

export const registerUser = async (name, email, password) => {
  const res = await axios.post(`${API_URL}/register`, { name, email, password });
  return res.data;
};

export const getUsers = async () => {
  const res = await axios.get(`${API_URL}/users`); // Admin only ideally
  return res.data;
};

// Complaints
export const getComplaints = async (userId, isAdmin) => {
  const res = await axios.get(`${API_URL}/complaints`, { params: { userId, isAdmin } });
  return res.data;
};

export const trackComplaint = async (id) => {
  const res = await axios.get(`${API_URL}/complaints/${id}`);
  return res.data;
};

export const saveComplaint = async (complaintData) => {
  const res = await axios.post(`${API_URL}/complaints`, complaintData);
  return res.data;
};

export const updateComplaintStatus = async (id, status) => {
  const res = await axios.patch(`${API_URL}/complaints/${id}`, { status });
  return res.data;
};

// Session
export const getSession = () => JSON.parse(localStorage.getItem('ciq_session'));
export const setSession = (user) => {
  if (user) localStorage.setItem('ciq_session', JSON.stringify(user));
  else localStorage.removeItem('ciq_session');
};
