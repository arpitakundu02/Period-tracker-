import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bloom-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bloom-token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Set auth token
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auth API
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getCurrentUser = () => api.get('/auth/me');
export const logout = () => api.post('/auth/logout');
export const updateDetails = (data) => api.put('/auth/updatedetails', data);
export const updatePassword = (data) => api.put('/auth/updatepassword', data);
export const forgotPassword = (email) => api.post('/auth/forgotpassword', { email });
export const resetPassword = (token, data) => api.put(`/auth/resetpassword/${token}`, data);

// User API
export const updateSettings = (data) => api.put('/users/settings', data);
export const updatePreferences = (data) => api.put('/users/preferences', data);
export const deleteAccount = () => api.delete('/users/me');

// Cycle API
export const getCycleEntries = (params) => api.get('/cycles', { params });
export const getTodayCycle = () => api.get('/cycles/today');
export const getCycleStats = () => api.get('/cycles/stats');
export const createCycleEntry = (data) => api.post('/cycles', data);
export const getCycleEntry = (id) => api.get(`/cycles/${id}`);
export const updateCycleEntry = (id, data) => api.put(`/cycles/${id}`, data);
export const deleteCycleEntry = (id) => api.delete(`/cycles/${id}`);

// Period API
export const getPeriodHistory = () => api.get('/periods');
export const getPeriodPredictions = () => api.get('/periods/predictions');
export const logPeriod = (data) => api.post('/periods/log', data);

// PCOD API
export const getPCODEntries = (params) => api.get('/pcod', { params });
export const getPCODStats = () => api.get('/pcod/stats');
export const createPCODEntry = (data) => api.post('/pcod', data);
export const getPCODEntry = (id) => api.get(`/pcod/${id}`);
export const updatePCODEntry = (id, data) => api.put(`/pcod/${id}`, data);
export const deletePCODEntry = (id) => api.delete(`/pcod/${id}`);

// Contact API
export const submitContact = (data) => api.post('/contact', data);
export const submitFeedback = (data) => api.post('/contact/feedback', data);

// Admin API
export const getAdminUsers = (params) => api.get('/admin/users', { params });
export const getAdminUser = (id) => api.get(`/admin/users/${id}`);
export const updateAdminUser = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteAdminUser = (id) => api.delete(`/admin/users/${id}`);
export const getAdminStats = () => api.get('/admin/stats');
export const getAdminEntries = (params) => api.get('/admin/entries', { params });

export default api;
