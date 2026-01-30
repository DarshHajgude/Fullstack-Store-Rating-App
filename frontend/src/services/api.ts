import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const auth = {
  signup: (data: any) => api.post('/auth/signup', data),
  login: (data: any) => api.post('/auth/login', data),
};

export const users = {
  getProfile: () => api.get('/users/me'),
  updatePassword: (data: any) => api.put('/users/password', data),
};

export const stores = {
  getAll: (params?: any) => api.get('/stores', { params }),
  getById: (id: number) => api.get(`/stores/${id}`),
  create: (data: any) => api.post('/stores', data),
  getMyStores: () => api.get('/stores/my/stores'),
};

export const ratings = {
  submitRating: (data: any) => api.post('/ratings', data),
  getStoreRatings: (storeId: number) => api.get(`/ratings/store/${storeId}`),
  getMyRatings: () => api.get('/ratings/my'),
  getStoreOwnerRatings: () => api.get('/ratings/store-owner'),
};

export default api;