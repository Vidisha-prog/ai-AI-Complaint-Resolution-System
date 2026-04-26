// Storage keys
const USERS_KEY = 'ciq_users';
const SESSION_KEY = 'ciq_session';
const COMPLAINTS_KEY = 'ciq_complaints';

export const getUsers = () => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUser = (user) => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getSession = () => {
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
};

export const setSession = (user) => {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
};

export const getComplaints = () => {
  const data = localStorage.getItem(COMPLAINTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const setComplaints = (complaints) => {
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
};

export const saveComplaint = (complaint) => {
  const complaints = getComplaints();
  complaints.unshift(complaint);
  setComplaints(complaints);
};

export const getNextComplaintId = () => {
  const complaints = getComplaints();
  const maxId = complaints.reduce((max, c) => {
    const num = parseInt(c.id.replace('CIQ-', ''), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `CIQ-${String(maxId + 1).padStart(3, '0')}`;
};

export const updateComplaintStatus = (id, newStatus) => {
  const complaints = getComplaints();
  const updated = complaints.map(c => c.id === id ? { ...c, status: newStatus } : c);
  setComplaints(updated);
};

export const deleteComplaint = (id) => {
  const complaints = getComplaints();
  setComplaints(complaints.filter(c => c.id !== id));
};
