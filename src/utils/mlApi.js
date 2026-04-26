import axios from 'axios';

const localFallback = (text) => {
  const t = (text || '').toLowerCase();
  let category = 'maintenance';
  let department = 'Maintenance Department';
  if (/light|fan|power|electric|switch|voltage|bulb|wiring|plug|circuit|current|generator|socket/.test(t)) {
    category = 'electricity'; department = 'Electrical Department';
  } else if (/water|tap|leak|pipe|drain|flood|pump|supply|tank|overflow|plumb/.test(t)) {
    category = 'water'; department = 'Water Department';
  } else if (/garbage|dirty|clean|trash|smell|dustbin|toilet|sewage|hygiene|waste|sweeping|litter/.test(t)) {
    category = 'sanitation'; department = 'Sanitation Department';
  } else if (/security|guard|threat|safe|theft|robbery|trespas|cctv|lock|key|suspicious/.test(t)) {
    category = 'security'; department = 'Security Department';
  } else if (/internet|wifi|network|computer|system|server|software|hardware|printer|it|tech/.test(t)) {
    category = 'it_support'; department = 'IT Support';
  }
  const priority = /urgent|burst|not working|short circuit|overflow|no water|no power|emergency|immediately/.test(t)
    ? 'HIGH' : 'NORMAL';
  return { Complaint: text, Category: category, Priority: priority, Department: department, Status: 'Pending' };
};

export const localAnalyzeClient = localFallback;

export const predictComplaint = async (text) => {
  const baseURL = localStorage.getItem('ngrok_url') || 'http://localhost:8000';
  try {
    const res = await axios.post(`${baseURL}/predict`, { text }, { timeout: 2000 });
    return res.data;
  } catch (err) {
    console.warn('ML API down or slow, using high-speed local AI fallback');
    return localFallback(text);
  }
};

export const testConnection = async () => {
  const baseURL = localStorage.getItem('ngrok_url') || 'http://localhost:8000';
  try {
    await axios.get(`${baseURL}/health`);
    return true;
  } catch {
    return false;
  }
};
