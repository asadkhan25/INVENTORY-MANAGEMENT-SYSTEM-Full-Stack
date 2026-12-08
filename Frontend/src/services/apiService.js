import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add token to headers
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Demo API calls (Portfolio multi-role access)
export const demoAPI = {
  getAccounts: () => apiClient.get('/demo/accounts'),
  loginAsRole: (role) => apiClient.post('/demo/login', { role }),
  resetDemo: () => apiClient.post('/demo/reset'),
};

// Auth API calls
export const authAPI = {
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),

  register: (userData) =>
    apiClient.post('/auth/register', userData),

  logout: () =>
    apiClient.post('/auth/logout', {
      refreshToken: localStorage.getItem('refreshToken'),
    }),

  me: () =>
    apiClient.get('/auth/me'),

  getTokenInfo: () =>
    apiClient.get('/auth/token-info'),
};

// User API calls
export const userAPI = {
  getAll: () =>
    apiClient.get('/users'),

  getById: (id) =>
    apiClient.get(`/users/${id}`),

  update: (id, userData) =>
    apiClient.put(`/users/${id}`, userData),

  delete: (id) =>
    apiClient.delete(`/users/${id}`),
};

// Product API calls
export const productAPI = {
  getAll: () =>
    apiClient.get('/products'),

  getById: (id) =>
    apiClient.get(`/products/${id}`),

  create: (productData) =>
    apiClient.post('/products', productData),

  update: (id, productData) =>
    apiClient.put(`/products/${id}`, productData),

  delete: (id) =>
    apiClient.delete(`/products/${id}`),
};

// Order API calls
export const orderAPI = {
  getAll: () =>
    apiClient.get('/orders'),

  getById: (id) =>
    apiClient.get(`/orders/${id}`),

  getMyOrders: () =>
    apiClient.get('/orders/my'),

  create: (orderData) =>
    apiClient.post('/orders', orderData),

  updateStatus: (id, status) =>
    apiClient.put(`/orders/status/${id}/status`, { status }),

  delete: (id) =>
    apiClient.delete(`/orders/${id}`),
};

// Invoice API calls
export const invoiceAPI = {
  getMyInvoice: () =>
    apiClient.get('/invoices/my-invoice'),

  downloadInvoice: () =>
    apiClient.get('/invoices/download'),
};

export default apiClient;
