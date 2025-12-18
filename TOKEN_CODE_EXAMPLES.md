# 🔑 Token Handling - Code Examples

## 1️⃣ Login Ke Time Token Save Karna (AuthContext.jsx)

### Full Code
```javascript
// src/context/AuthContext.jsx

const login = useCallback(async (email, password) => {
  setLoading(true);
  setError(null);
  
  try {
    // Backend ko login request bhejo
    const response = await authAPI.login(email, password);
    
    // Response mein 3 cheezain hain:
    const { accessToken, refreshToken, user } = response.data;
    
    console.log("✅ Response Mila:");
    console.log("accessToken:", accessToken);     // 1 ghanta valid
    console.log("refreshToken:", refreshToken);   // 7 din valid
    console.log("user:", user);                   // User ki info

    // 🔑 STEP 1: TOKENS SAVE KARTE HAIN LOCALSTORAGE MEIN
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    
    console.log("💾 Tokens saved to localStorage");
    console.log("localStorage contents:");
    console.log(localStorage.getItem('accessToken'));
    console.log(localStorage.getItem('refreshToken'));
    console.log(localStorage.getItem('user'));

    // 🔑 STEP 2: STATE UPDATE KARTE HAIN
    setUser(user);
    setIsAuthenticated(true);
    
    console.log("✅ User state updated");
    console.log("isAuthenticated:", true);

    // 🔑 STEP 3: REDIRECT KARTE HAIN ROLE KE BASIS PAR
    return { success: true, user };
    
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Login failed';
    setError(errorMessage);
    return { success: false, error: errorMessage };
  } finally {
    setLoading(false);
  }
}, []);
```

### SimpleCode (Bas Zarori Part)
```javascript
const response = await authAPI.login(email, password);
const { accessToken, refreshToken, user } = response.data;

// 🔑 TOKENS SAVE KARNA:
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);
localStorage.setItem('user', JSON.stringify(user));

// State update
setUser(user);
setIsAuthenticated(true);
```

---

## 2️⃣ Token Use Karte Hain API Calls Mein (apiService.js)

### Request Interceptor (Token Add Karna)
```javascript
// src/services/apiService.js

const apiClient = axios.create({
  baseURL: 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🔑 REQUEST INTERCEPTOR - HEADER MEIN TOKEN ADD
apiClient.interceptors.request.use(
  (config) => {
    console.log("🔄 Request interceptor called");
    
    // localStorage se token nikalo
    const token = localStorage.getItem('accessToken');
    console.log("Token nikala:", token?.substring(0, 50) + "...");
    
    if (token) {
      // 🔑 HEADER MEIN DALO
      config.headers.Authorization = `Bearer ${token}`;
      console.log("✅ Token added to header");
      console.log("Headers:", config.headers);
    } else {
      console.log("⚠️ No token found in localStorage");
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### Response Interceptor (Token Refresh Karna)
```javascript
// RESPONSE INTERCEPTOR - TOKEN EXPIRE CHECK
apiClient.interceptors.response.use(
  (response) => {
    console.log("✅ Response received:", response.status);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    console.log("❌ Error received:", error.response?.status);
    
    // Check if 401 (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log("🔄 Token expired, attempting refresh...");
      originalRequest._retry = true;

      try {
        // localStorage se refresh token nikalo
        const refreshToken = localStorage.getItem('refreshToken');
        console.log("refreshToken nikala:", refreshToken?.substring(0, 50) + "...");
        
        if (!refreshToken) {
          console.log("⚠️ No refresh token, redirecting to login");
          localStorage.clear();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // 🔄 BACKEND KO REFRESH REQUEST BHEJO
        console.log("🔄 Sending refresh request to backend...");
        const response = await axios.post(
          'http://localhost:4000/api/auth/refresh-token',
          { refreshToken: refreshToken }
        );

        const { accessToken } = response.data;
        console.log("✅ New token received:", accessToken.substring(0, 50) + "...");

        // 🔑 NEW TOKEN SAVE KARTE HAIN
        localStorage.setItem('accessToken', accessToken);
        console.log("💾 New token saved to localStorage");

        // 🔄 ORIGINAL REQUEST RETRY KARTE HAIN
        console.log("🔄 Retrying original request with new token...");
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
        
      } catch (refreshError) {
        console.log("❌ Refresh failed, redirecting to login");
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

---

## 3️⃣ Logout Mein Token Delete Karna (AuthContext.jsx)

```javascript
// src/context/AuthContext.jsx

const logout = useCallback(async () => {
  setLoading(true);
  
  try {
    // Backend ko logout request bhejo
    console.log("📤 Sending logout request to backend...");
    await authAPI.logout();
    console.log("✅ Logout response received");
    
  } catch (err) {
    console.error('Logout error:', err);
  } finally {
    // 🔑 TOKENS DELETE KARTE HAIN
    console.log("🗑️ Clearing localStorage...");
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    console.log("✅ All tokens deleted");
    console.log("localStorage now contains:", Object.keys(localStorage));

    // State reset
    setUser(null);
    setIsAuthenticated(false);
    console.log("✅ User state cleared");
    
    setLoading(false);
  }
}, []);
```

---

## 4️⃣ API Calls (Using Token)

### User List Fetch Karna
```javascript
// src/pages/AdminDashboard.jsx

useEffect(() => {
  const fetchUsers = async () => {
    try {
      console.log("📤 Fetching users...");
      console.log("accessToken from localStorage:", 
        localStorage.getItem('accessToken')?.substring(0, 50) + "...");
      
      // GET REQUEST - TOKEN AUTOMATICALLY ADD HO JAEGA INTERCEPTOR SE
      const response = await userAPI.getAll();
      
      console.log("✅ Users received:", response.data.users.length);
      setUsers(response.data.users);
      
    } catch (err) {
      console.error('❌ Error fetching users:', err);
      if (err.response?.status === 401) {
        console.log("⚠️ Token expired, will auto-refresh");
      }
    }
  };

  fetchUsers();
}, []);
```

---

## 5️⃣ DevTools Mein Dekho

### Browser Console Mein
```javascript
// Ye commands browser console mein run kar sakte ho:

// 1. Access Token dekho
console.log(localStorage.getItem('accessToken'));
// Output: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6...

// 2. Refresh Token dekho
console.log(localStorage.getItem('refreshToken'));
// Output: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6...

// 3. User info dekho
console.log(JSON.parse(localStorage.getItem('user')));
// Output: { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' }

// 4. Logout simulate karo
localStorage.clear();
window.location.href = '/login';
```

---

## 6️⃣ Network Tab Mein Request Dekho

### Step 1: DevTools Open Karo
```
Chrome: F12
```

### Step 2: Network Tab Select Karo
```
F12 → Network
```

### Step 3: Koi API Call Karo
```
Browser: Click any button that makes API call
```

### Step 4: Request Dekho
```
Network tab mein:

GET /api/users

Request Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  
Response:
  200
  [
    { id: 1, name: 'John', ... },
    { id: 2, name: 'Jane', ... }
  ]
```

---

## 7️⃣ Token Structure Dekho

### Token Decode Karna
```javascript
// Browser console mein:

// 1. Token nikalo
const token = localStorage.getItem('accessToken');

// 2. Parts split karo (header.payload.signature)
const parts = token.split('.');

// 3. Payload decode karo
const payload = JSON.parse(atob(parts[1]));

console.log(payload);

// Output:
// {
//   userId: 1,
//   email: "admin@example.com",
//   role: "admin",
//   iat: 1702123456,
//   exp: 1702127056
// }

// iat = issued at time
// exp = expiry time (iat + 3600 seconds = 1 hour)
```

---

## 8️⃣ Complete Login to API Call Flow

```javascript
// Step 1: Login
const { accessToken, refreshToken, user } = loginResponse;
// accessToken: "eyJ..." (1 hour)
// refreshToken: "eyJ..." (7 days)

// Step 2: Save
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// Step 3: API Call
// Request interceptor automatically:
// - Gets accessToken from localStorage
// - Adds to header: Authorization: Bearer <token>

// Step 4: Backend validates
// - Decode token
// - Check signature
// - Check expiry
// - Return data if valid

// Step 5: Response
// 200 OK with data

// Step 6: After 1 hour
// Another API call tries
// Token check → Expired!
// Response interceptor catches 401

// Step 7: Auto refresh
// - Get refreshToken from localStorage
// - POST /refresh-token
// - Get new accessToken
// - Save to localStorage
// - Retry original request

// Step 8: Original request succeeds
// 200 OK with data
```

---

## ✅ Testing Code

### Logout Trigger Karna (Manually)
```javascript
// Browser console mein:

// Option 1: Clear everything
localStorage.clear();
window.location.href = '/login';

// Option 2: Just clear token
localStorage.removeItem('accessToken');
```

### Token Refresh Trigger Karna (Manually)
```javascript
// Browser console mein:

// Token ko 1 ghanta expire ho gaya fake karte ho:
const token = localStorage.getItem('accessToken');
const parts = token.split('.');
const payload = JSON.parse(atob(parts[1]));

// exp time ko past mein set karo
payload.exp = Math.floor(Date.now() / 1000) - 3600;

// Save back (fake)
// Note: Ye ek test purpose hai, actual mein backend se ata hai
```

---

## 📝 Summary Table

| Operation | Code | Where | Validity |
|-----------|------|-------|----------|
| **Login** | `localStorage.setItem('accessToken', ...)` | Browser | 1 hour |
| **Use** | Added to `Authorization` header | Request | Valid until expire |
| **Refresh** | `POST /refresh-token` | Backend | Auto on 401 |
| **Logout** | `localStorage.removeItem()` | Browser | Immediately |
| **Check** | `localStorage.getItem('accessToken')` | DevTools | Current |

---

## 🎯 Key Points

```
✅ LOGIN → Token generate (backend)
✅ SAVE → localStorage (browser)
✅ USE → Header mein add (request interceptor)
✅ VALIDATE → Backend check (signature + expiry)
✅ EXPIRE → 1 ghanta baad
✅ REFRESH → Auto POST /refresh-token
✅ RETRY → Original request with new token
✅ LOGOUT → localStorage.clear()
```

---

**Ye sab understand ho gaya na!** ✅ 🎉
