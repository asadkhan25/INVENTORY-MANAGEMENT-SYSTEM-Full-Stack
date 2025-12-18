# Code Examples & Integration Guide

Quick code snippets for integrating JWT authentication into your frontend or other services.

---

## 🎯 Frontend Integration Examples

### React.js Example

#### 1. Login Component
```javascript
import { useState } from 'react';
import axios from 'axios';

function LoginComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Call login endpoint
      const response = await axios.post(
        'http://localhost:4000/api/auth/login',
        { email, password }
      );

      const { accessToken, refreshToken, user } = response.data;

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
}

export default LoginComponent;
```

#### 2. API Interceptor (Auto Refresh)
```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:4000/api'
});

// Request interceptor - Add token to headers
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 with TOKEN_EXPIRED, try to refresh
    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        // Get new access token
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(
          'http://localhost:4000/api/auth/refresh-token',
          { refreshToken }
        );

        const { accessToken } = response.data;

        // Update token in storage
        localStorage.setItem('accessToken', accessToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return API(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default API;
```

#### 3. Protected Route Component
```javascript
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const accessToken = localStorage.getItem('accessToken');

  if (!accessToken) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default ProtectedRoute;

// Usage:
// <ProtectedRoute>
//   <Dashboard />
// </ProtectedRoute>
```

#### 4. Logout Component
```javascript
import axios from 'axios';

function LogoutButton() {
  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');

      // Notify server to revoke token
      await axios.post('http://localhost:4000/api/auth/logout', {
        refreshToken
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      // Redirect to login
      window.location.href = '/login';
    }
  };

  return <button onClick={handleLogout}>Logout</button>;
}

export default LogoutButton;
```

---

### Vue.js Example

#### 1. Login with Vuex
```javascript
// store.js
import axios from 'axios';

const state = {
  accessToken: localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  user: JSON.parse(localStorage.getItem('user')) || null
};

const mutations = {
  setTokens(state, { accessToken, refreshToken }) {
    state.accessToken = accessToken;
    state.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  },
  setUser(state, user) {
    state.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  },
  clearAuth(state) {
    state.accessToken = null;
    state.refreshToken = null;
    state.user = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }
};

const actions = {
  async login({ commit }, { email, password }) {
    const response = await axios.post(
      'http://localhost:4000/api/auth/login',
      { email, password }
    );

    const { accessToken, refreshToken, user } = response.data;
    commit('setTokens', { accessToken, refreshToken });
    commit('setUser', user);

    return user;
  },

  async logout({ state, commit }) {
    try {
      await axios.post('http://localhost:4000/api/auth/logout', {
        refreshToken: state.refreshToken
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    commit('clearAuth');
  },

  async refreshToken({ state, commit }) {
    try {
      const response = await axios.post(
        'http://localhost:4000/api/auth/refresh-token',
        { refreshToken: state.refreshToken }
      );

      const { accessToken } = response.data;
      commit('setTokens', {
        accessToken,
        refreshToken: state.refreshToken
      });

      return accessToken;
    } catch (error) {
      commit('clearAuth');
      throw error;
    }
  }
};

export default {
  state,
  mutations,
  actions
};
```

#### 2. HTTP Interceptor (Composition API)
```javascript
// composables/useApi.js
import { ref } from 'vue';
import axios from 'axios';
import { useStore } from 'vuex';

export function useApi() {
  const store = useStore();
  const loading = ref(false);

  const api = axios.create({
    baseURL: 'http://localhost:4000/api'
  });

  api.interceptors.request.use((config) => {
    const token = store.state.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (
        error.response?.status === 401 &&
        error.response?.data?.code === 'TOKEN_EXPIRED'
      ) {
        try {
          await store.dispatch('refreshToken');
          return api(error.config);
        } catch (err) {
          await store.dispatch('logout');
          throw err;
        }
      }
      return Promise.reject(error);
    }
  );

  return { api, loading };
}
```

---

## 🎯 Backend Integration Examples

### Express Middleware Integration

#### Using Token Info in Routes
```javascript
// src/routes/protected.js
import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { getTokenInfo } from '../services/tokenService.js';

const router = express.Router();

// Protected route
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get token metadata
    const tokenInfo = await getTokenInfo(userId);

    res.json({
      user: req.user,
      tokenInfo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

#### Custom Middleware for Admin Only
```javascript
// src/middlewares/admin.js
import { authMiddleware } from './auth.js';

export const adminMiddleware = (req, res, next) => {
  // First validate token
  authMiddleware(req, res, () => {
    // Then check role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  });
};

// Usage:
// router.delete('/users/:id', adminMiddleware, deleteUser);
```

---

## 🔌 Third-Party Service Integration

### API Call to Inventory Service
```javascript
// src/services/inventoryService.js
import axios from 'axios';
import { verifyAccessToken } from './tokenService.js';

/**
 * Make authenticated call to inventory service
 */
export async function callInventoryAPI(token, endpoint, method = 'GET', data = null) {
  try {
    // Verify token locally first
    const decoded = verifyAccessToken(token);

    // Make call with token
    const response = await axios({
      method,
      url: `https://inventory.example.com/api${endpoint}`,
      headers: {
        Authorization: `Bearer ${token}`,
        'X-User-ID': decoded.id,
        'X-User-Role': decoded.role
      },
      data
    });

    return response.data;
  } catch (error) {
    throw new Error(`Inventory API call failed: ${error.message}`);
  }
}
```

---

## 📱 Mobile App Integration

### React Native with AsyncStorage
```javascript
// services/authService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE = 'http://localhost:4000/api';

export const authService = {
  async login(email, password) {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email,
      password
    });

    const { accessToken, refreshToken } = response.data;

    // Store tokens securely
    await AsyncStorage.setItem('accessToken', accessToken);
    await AsyncStorage.setItem('refreshToken', refreshToken);

    return response.data;
  },

  async getAccessToken() {
    return await AsyncStorage.getItem('accessToken');
  },

  async getRefreshToken() {
    return await AsyncStorage.getItem('refreshToken');
  },

  async refreshToken() {
    const refreshToken = await AsyncStorage.getItem('refreshToken');

    const response = await axios.post(`${API_BASE}/auth/refresh-token`, {
      refreshToken
    });

    const { accessToken } = response.data;
    await AsyncStorage.setItem('accessToken', accessToken);

    return accessToken;
  },

  async logout() {
    const refreshToken = await AsyncStorage.getItem('refreshToken');

    try {
      await axios.post(`${API_BASE}/auth/logout`, { refreshToken });
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Clear storage
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
  }
};
```

---

## 🧪 Testing Examples

### Jest Unit Tests
```javascript
// __tests__/tokenService.test.js
import { generateTokens, verifyAccessToken } from '../services/tokenService.js';

describe('Token Service', () => {
  const mockUser = { id: 1, role: 'user' };

  test('generates valid tokens', () => {
    const { accessToken, refreshToken } = generateTokens(mockUser);

    expect(accessToken).toBeDefined();
    expect(refreshToken).toBeDefined();
    expect(typeof accessToken).toBe('string');
    expect(typeof refreshToken).toBe('string');
  });

  test('verifies valid access token', () => {
    const { accessToken } = generateTokens(mockUser);
    const decoded = verifyAccessToken(accessToken);

    expect(decoded.id).toBe(mockUser.id);
    expect(decoded.role).toBe(mockUser.role);
  });

  test('rejects invalid token', () => {
    expect(() => {
      verifyAccessToken('invalid.token.here');
    }).toThrow();
  });

  test('rejects expired token', () => {
    // Use a token that's already expired
    const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
    
    expect(() => {
      verifyAccessToken(expiredToken);
    }).toThrow();
  });
});
```

### API Integration Tests
```javascript
// __tests__/auth.integration.test.js
import request from 'supertest';
import app from '../app.js';
import { pool } from '../db/pool.js';

describe('Auth API', () => {
  const testUser = {
    email: 'test@example.com',
    password: 'TestPassword123!'
  };

  beforeAll(async () => {
    // Setup test database
  });

  afterAll(async () => {
    await pool.end();
  });

  test('POST /auth/login returns tokens', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send(testUser);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
  });

  test('GET /auth/me requires valid token', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid');

    expect(response.status).toBe(401);
  });

  test('POST /auth/refresh-token generates new access token', async () => {
    // Login first
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send(testUser);

    const { refreshToken } = loginRes.body;

    // Refresh token
    const refreshRes = await request(app)
      .post('/api/auth/refresh-token')
      .send({ refreshToken });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body).toHaveProperty('accessToken');
  });
});
```

---

## 🔄 Workflow Examples

### Complete User Session Flow
```javascript
// Frontend workflow

// 1. User registers
const registerResponse = await api.post('/auth/register', {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'SecurePassword123!'
});

// 2. User logs in
const loginResponse = await api.post('/auth/login', {
  email: 'john@example.com',
  password: 'SecurePassword123!'
});

const { accessToken, refreshToken, user } = loginResponse.data;

// Save tokens
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// 3. User makes API call
const userResponse = await api.get('/auth/me', {
  headers: { Authorization: `Bearer ${accessToken}` }
});
// Returns: { user: { id: 1, role: 'user' } }

// 4. View token info
const tokenInfo = await api.get('/auth/token-info', {
  headers: { Authorization: `Bearer ${accessToken}` }
});
// Returns token creation/expiry times

// 5. After 1 hour - refresh token
const newTokenResponse = await api.post('/auth/refresh-token', {
  refreshToken
});

const { accessToken: newAccessToken } = newTokenResponse.data;
localStorage.setItem('accessToken', newAccessToken);

// 6. Continue using API...

// 7. User logs out
await api.post('/auth/logout', { refreshToken });

// Clear tokens
localStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');
```

---

## 🛡️ Error Handling Examples

### Try-Catch Pattern
```javascript
async function makeAuthenticatedRequest(endpoint) {
  try {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(
      `http://localhost:4000/api${endpoint}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.status === 401) {
      const data = await response.json();

      if (data.code === 'TOKEN_EXPIRED') {
        // Token expired - refresh it
        const refreshToken = localStorage.getItem('refreshToken');
        const newTokenResponse = await fetch(
          'http://localhost:4000/api/auth/refresh-token',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
          }
        );

        if (newTokenResponse.ok) {
          const { accessToken } = await newTokenResponse.json();
          localStorage.setItem('accessToken', accessToken);

          // Retry original request
          return makeAuthenticatedRequest(endpoint);
        } else {
          // Refresh failed - logout
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
}
```

---

## 📊 Sample Response Objects

### Login Response
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZWxlIjoiYWRtaW4iLCJpYXQiOjE3MDIxMDE0OTYsImV4cCI6MTcwMjEwNTA5Nn0.xxx",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzAyMTAxNDk2LCJleHAiOjE3MDI3MDY0OTZ9.xxx",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  },
  "tokenExpiry": {
    "accessTokenExpiresIn": "1 hour",
    "refreshTokenExpiresIn": "7 days"
  }
}
```

### Token Info Response
```json
{
  "message": "Token information retrieved successfully",
  "tokenInfo": {
    "id": 1,
    "user_id": 1,
    "created_at": "2024-12-08T10:00:00Z",
    "access_expires_at": "2024-12-08T11:00:00Z",
    "refresh_expires_at": "2024-12-15T10:00:00Z",
    "is_active": true,
    "access_token_expires_in": "1 hour",
    "refresh_token_expires_in": "7 days"
  }
}
```

---

## 🎯 Common Integration Patterns

### Pattern 1: Store Tokens in Cookie
```javascript
// Server-side set cookie
res.cookie('accessToken', accessToken, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 3600000 // 1 hour
});

res.cookie('refreshToken', refreshToken, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 604800000 // 7 days
});

// Client automatically sends cookies
// Middleware extracts from req.cookies instead of header
```

### Pattern 2: Store in LocalStorage
```javascript
// Browser-side storage
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// Include in requests manually
fetch(url, {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
});
```

### Pattern 3: Memory + Refresh Token
```javascript
// Store access token in memory (lost on page reload)
let accessToken = null;

// Store refresh token in cookie (persists across reloads)
// Automatically refresh on page load
window.addEventListener('load', async () => {
  const refreshToken = getCookie('refreshToken');
  if (refreshToken) {
    const response = await fetch('/api/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
    accessToken = (await response.json()).accessToken;
  }
});
```

---

These examples cover most common integration scenarios. Adapt them to your specific needs!
