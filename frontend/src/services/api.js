import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const reqUrl = String(error.config?.url || '');
      if (!reqUrl.includes('/login') && !reqUrl.includes('/register')) {
        window.dispatchEvent(new Event('sn-auth-unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getInitialLang = () => {
  try {
    if (localStorage.getItem('lang_manual') !== '1') {
      if (localStorage.getItem('lang') !== 'id') {
        localStorage.setItem('lang', 'id');
      }
      return 'id';
    }
    return localStorage.getItem('lang') === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
};

export const toTitleCase = (value) =>
  String(value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

export const logoutSession = async (navigate) => {
  try {
    await api.post('/logout');
  } catch {
    // Tetap lanjutkan logout di sisi client meskipun token sudah kedaluwarsa
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('sn-auth-logout'));
    if (navigate) {
      navigate('/');
    }
  }
};

export default api;
