import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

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
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 (Unauthorized) and if it's a token expiry issue
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          // No refresh token, redirect to login
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // Call refresh token endpoint
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken: refreshToken,
        });

        const { accessToken } = response.data;

        // Update token in localStorage
        localStorage.setItem('accessToken', accessToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  
  register: (userData) =>
    apiClient.post('/auth/register', userData),
  
  logout: () =>
    apiClient.post('/auth/logout'),
  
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
  
  getTotalCount: () =>
    apiClient.get('/users/count'),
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
  
  getTotalCount: () =>
    apiClient.get('/products/count'),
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
  
  update: (id, orderData) =>
    apiClient.put(`/orders/${id}`, orderData),
  
  delete: (id) =>
    apiClient.delete(`/orders/${id}`),
  
  getTotalCount: () =>
    apiClient.get('/orders/count'),
};

// Order Status API calls
export const orderStatusAPI = {
  getAll: () =>
    apiClient.get('/order-status'),
  
  getById: (id) =>
    apiClient.get(`/order-status/${id}`),
};

// Invoice API calls
export const invoiceAPI = {
  getMyInvoice: () =>
    apiClient.get('/invoices/my-invoice'),
  
  downloadInvoice: () =>
    apiClient.get('/invoices/download'),
};

export default apiClient;
