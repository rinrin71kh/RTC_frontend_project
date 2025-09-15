// axios.js
import axios from 'axios';

//const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '/api' : 'https://ccunlms.com/api_smis_hospital/api');
const API_BASE_URL = import.meta.env.VITE_API_TARGET_URL || (import.meta.env.DEV ? 'http://localhost:5173' : 'https://ccunlms.com/api_smis_hospital');
console.log('🌐 meta:', import.meta.env);
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',   // default for JSON requests
  },
});

//  If we're sending FormData, let the browser set multipart boundary

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  // keep your auth header logic
  const skipAuthEndpoints = ['/auth/login'];
  const token = localStorage.getItem('auth_token');
  if (token && !skipAuthEndpoints.some((endpoint) => config.url.includes(endpoint))) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export default api;
