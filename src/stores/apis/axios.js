import axios from 'axios';

// Prefer explicit env everywhere; fall back to dev proxy only in DEV
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL && String(import.meta.env.VITE_API_BASE_URL)) ||
  (import.meta.env.DEV ? '/api' : 'https://api.rtc-bb.camai.kh/api'); // empty means "must set VITE_API_BASE_URL in prod"

console.log('🌐 API Base URL:', API_BASE_URL || '(not set)');
console.log('🌐 Environment:', import.meta.env.DEV ? 'Development (proxy)' : 'Production');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Endpoints that must NOT send a Bearer token
const SKIP_AUTH = ['/auth/login', '/auth/register'];

api.interceptors.request.use(
  (config) => {
    // Attach token from either storage (rememberMe -> localStorage, session -> sessionStorage)
    const ls = localStorage.getItem('auth_token');
    const ss = sessionStorage.getItem('auth_token');
    const token = ls || ss;

    const url = `${config.baseURL || ''}${config.url || ''}`;
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${url}`);

    const needsAuth = token && !SKIP_AUTH.some((p) => (config.url || '').includes(p));
    if (needsAuth) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Added Bearer token to request');
    }

    // If sending FormData, let the browser set Content-Type with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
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
    const status = error.response?.status;
    const data = error.response?.data;
    console.error('❌ Response Error:', status, data);

    // Optional: handle 401 globally (e.g., redirect to login)
    // if (status === 401) { /* … */ }

    return Promise.reject(error);
  }
);

export default api;
