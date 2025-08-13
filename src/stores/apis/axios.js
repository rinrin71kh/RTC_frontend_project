import axios from 'axios';

// Use proxy for development, direct URL for production
const API_BASE_URL = import.meta.env.DEV 
  ? '/api'  // Use proxy in development
  : 'https://ccunlms.com/api_smis_hospital/api'; // Direct URL in production

console.log('🌐 API Base URL:', API_BASE_URL);
console.log('🌐 Environment:', import.meta.env.DEV ? 'Development (using proxy)' : 'Production');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    // Skip Authorization header for login endpoints
    const skipAuthEndpoints = ['/auth/login', '/auth/register'];
    const token = localStorage.getItem('auth_token');
    
    if (token && !skipAuthEndpoints.some((endpoint) => config.url.includes(endpoint))) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Added Bearer token to request');
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export default api;