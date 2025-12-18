# 🔐 User Login ke Bad Token Kahan Dalte Hain?

## Simple Answer
**User login ke baad token browser ke `localStorage` mein save hote hain.**

---

## 📍 Token Kahan Save Hota Hai? (3 Tarikay)

### 1️⃣ **localStorage** (Zyada Popular - Hum Yeh Use Kar Rahe Hain)
```javascript
// Token save karte hain
localStorage.setItem('accessToken', 'eyJhbGc...');
localStorage.setItem('refreshToken', 'eyJhbGc...');
localStorage.setItem('user', JSON.stringify(user));
```

**Fائде:**
- Simple aur easy
- Har page reload par persist rehta hai
- DevTools mein dekh sakte ho

**Nuqsan:**
- XSS attack ke liye vulnerable
- Forever save rehta hai (logout tak)

---

### 2️⃣ **sessionStorage** (Ek Session Ke Liye)
```javascript
sessionStorage.setItem('accessToken', 'eyJhbGc...');
```

**Fائde:**
- Browser band karte hi delete ho jata hai
- Thoda safe

**Nuqsan:**
- Tab/window close hote hi token gaya

---

### 3️⃣ **Cookies + httpOnly** (Sabse Secure - Production Mein)
```javascript
// Server set karta hai automatically
document.cookie = "accessToken=eyJhbGc...; HttpOnly; Secure";
```

**Fائde:**
- JavaScript access nahin kar sakta
- XSS attack se safe

**Nuqsan:**
- CSRF attack ka risk
- Setup complicated

---

## 🔄 Complete Token Process

### Step 1: User Login
```
Browser:
User enters: admin@example.com / password

↓

POST http://localhost:4000/api/auth/login
{
  email: "admin@example.com",
  password: "password123"
}
```

### Step 2: Backend Response
```
Backend generates:
{
  accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  user: {
    id: 1,
    name: "Admin",
    email: "admin@example.com",
    role: "admin"
  }
}
```

### Step 3: Frontend Stores Tokens (Browser mein)
```javascript
// AuthContext.jsx - Login function mein

const response = await apiClient.post('/auth/login', {
  email,
  password
});

const { accessToken, refreshToken, user } = response.data;

// 🔑 TOKENS SAVE KARTE HAIN YAH:
localStorage.setItem('accessToken', accessToken);       // 1 ghanta valid
localStorage.setItem('refreshToken', refreshToken);     // 7 din valid
localStorage.setItem('user', JSON.stringify(user));     // User ki info

// State update
setUser(user);
setIsAuthenticated(true);

// Dashboard redirect
if (user.role === 'admin') {
  navigate('/admin/dashboard');
} else {
  navigate('/dashboard');
}
```

### Step 4: Token Use Karte Hain (API Call Mein)
```javascript
// apiService.js - Request Interceptor

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  
  if (token) {
    // 🔑 TOKEN HAR REQUEST MEIN HEADER MEIN DAALTE HAIN
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});
```

Toh jab user `/api/users` ko request karey:
```
GET http://localhost:4000/api/users
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Step 5: Token Expire Ho Jaye (1 Ghanta Baad)
```javascript
// Response Interceptor

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {  // Token Expired!
      
      // 🔄 AUTO REFRESH KARTE HAIN
      const refreshToken = localStorage.getItem('refreshToken');
      
      const response = await axios.post(
        'http://localhost:4000/api/auth/refresh-token',
        { refreshToken }
      );
      
      const { accessToken } = response.data;
      
      // 🔑 NEW TOKEN SAVE KARTE HAIN
      localStorage.setItem('accessToken', accessToken);
      
      // ORIGINAL REQUEST RETRY
      return apiClient(originalRequest);
    }
  }
);
```

### Step 6: Logout
```javascript
// User logout button click karta hai

await logout();

// Backend:
POST /api/auth/logout
{ refreshToken: "..." }
→ Backend token ko database mein revoke karta hai

// Frontend:
localStorage.removeItem('accessToken');   // ❌ Delete
localStorage.removeItem('refreshToken');  // ❌ Delete
localStorage.removeItem('user');           // ❌ Delete

setUser(null);
setIsAuthenticated(false);

navigate('/login');
```

---

## 📊 Visual Flow

```
USER LOGIN
    ↓
┌─────────────────────────────┐
│  Email: admin@example.com   │
│  Password: ••••••••         │
│  [Login Button]             │
└────┬────────────────────────┘
     │
     ↓ POST /auth/login
┌─────────────────────────────┐
│  BACKEND                    │
│  1. Email validate          │
│  2. Password hash check     │
│  3. Generate tokens         │
│  4. Save in database        │
│  5. Return response         │
└────┬────────────────────────┘
     │
     ↓ Response
┌─────────────────────────────┐
│ {                           │
│   accessToken: "...",       │
│   refreshToken: "...",      │
│   user: {...}               │
│ }                           │
└────┬────────────────────────┘
     │
     ↓ BROWSER STORAGE
┌─────────────────────────────┐
│  localStorage:              │
│  - accessToken              │
│  - refreshToken             │
│  - user                     │
└────┬────────────────────────┘
     │
     ↓ REDIRECT TO DASHBOARD
┌─────────────────────────────┐
│  Admin/User Dashboard       │
│  logged in ✅               │
└─────────────────────────────┘
     ↓
     ↓ EVERY API REQUEST
     └─→ Use token in header
         Authorization: Bearer <token>
```

---

## 🔍 Browser DevTools Mein Token Dekho

### Step 1: Open DevTools
```
Chrome/Edge: F12 or Right Click → Inspect
Firefox: F12 or Right Click → Inspect
```

### Step 2: Go to Storage
```
Application → Storage → Local Storage → http://localhost:5174
```

### Step 3: Dekho Tokens
```
Key                Value
────────────────   ──────────────────
accessToken        eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...
refreshToken       eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...
user               {"id":1,"name":"Admin","email":"admin@..."}
```

### Step 4: Network Tab Mein Request Dekho
```
1. DevTools → Network tab kholo
2. Koi API call karo
3. Request dekho:

GET /api/users

Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 💾 Hamare Code Mein Kya Hai?

### AuthContext.jsx (Token Save Karte Hain)
```javascript
const login = async (email, password) => {
  const response = await authAPI.login(email, password);
  const { accessToken, refreshToken, user } = response.data;

  // 🔑 YAH HAIN TOKEN SAVE KARNA:
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  localStorage.setItem('user', JSON.stringify(user));

  setUser(user);
  setIsAuthenticated(true);
  return { success: true, user };
};
```

### apiService.js (Token Use Karte Hain)
```javascript
// Request Interceptor - Token add karte hain
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor - Token refresh karte hain
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Auto refresh logic
      const refreshToken = localStorage.getItem('refreshToken');
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        { refreshToken }
      );
      localStorage.setItem('accessToken', response.data.accessToken);
      // Retry request
    }
  }
);
```

---

## 🎯 Token Lifecycle (Ek User Ke Perspective Se)

```
TIME: 09:00 AM
├─ User opens http://localhost:5174
├─ Sees Login page
├─ Enters: admin@example.com / password123
├─ Clicks [Login]

TIME: 09:00:02 AM
├─ Browser sends: POST /auth/login
├─ Backend generates tokens
├─ Response: {accessToken, refreshToken, user}
├─ Browser saves to localStorage

TIME: 09:00:05 AM
├─ Redirects to /admin/dashboard
├─ Page loaded with user data
├─ Token: ✅ ACTIVE

TIME: 09:00:30 AM
├─ User clicks "View Users"
├─ GET /api/users request
├─ Token in header: ✅ VALID
├─ Response: List of users

TIME: 10:00 AM (1 hour later)
├─ accessToken EXPIRED ❌
├─ User clicks "View Orders"
├─ GET /api/orders returns 401
├─ Auto-refresh triggers:
│  - POST /refresh-token
│  - Get new accessToken
│  - Save to localStorage
│  - Retry GET /api/orders
├─ User doesn't notice! ✅ SEAMLESS

TIME: 03:00 PM
├─ User clicks [Logout]
├─ POST /logout
├─ localStorage.clear()
├─ Redirect to /login
├─ Token: ❌ DELETED
```

---

## ❓ FAQs

### Q: Token kitne time valid hai?
**A:** 
- **accessToken**: 1 ghanta
- **refreshToken**: 7 din

### Q: Token expire ho gaya toh kya hota hai?
**A:** Auto-refresh ho jata hai! User ko kuch nahin pata chalta.

### Q: Logout karte hi token delete ho jata hai?
**A:** Haan! localStorage.clear() se sab delete.

### Q: Can I dekh sakta hoon token?
**A:** Haan! DevTools → Application → Local Storage

### Q: Token secure hai?
**A:** localStorage mein nahin bilkul secure nahin (XSS risk).
Production mein httpOnly cookies use karni chahiye.

### Q: Kya hoga agar refresh token expire ho?
**A:** User ko re-login karna padega.

### Q: Token kya hota hai?
**A:** Encoded string jo JWT format mein hota hai.
Decoded mein: userId, email, role, expiry time hota hai.

---

## 🔐 Security Tips

1. **localStorage shukriya nahin hai production ke liye**
   - XSS attack se vulnerable
   - httpOnly cookies use karo

2. **Token kabhi URL mein nahin dalna**
   ```
   ❌ GALAT: /api/users?token=eyJ...
   ✅ SAHI: Headers: Authorization: Bearer eyJ...
   ```

3. **Token kabhi share nahin karna**
   - Logout ke baad delete karo
   - Expired token delete karo

4. **HTTPS use karo production mein**
   - HTTP mein token intercept ho sakta hai

---

## 📝 Summary

| Cheez | Kahan | Kitna Valid |
|-------|-------|------------|
| **accessToken** | localStorage | 1 ghanta |
| **refreshToken** | localStorage | 7 din |
| **user info** | localStorage | Logout tak |
| Token use | Request headers | Har request mein |
| Token refresh | Auto | Expire hone se pehle |

---

## 🎊 Conclusion

**Token Flow:**
```
1. User LOGIN
   ↓
2. Server TOKENS DETA HAI
   ↓
3. Browser LOCALHOST MEIN SAVE KARTE HAIN
   ↓
4. EVERY REQUEST MEIN HEADER MEIN DAAL DETE HAIN
   ↓
5. TOKEN EXPIRE HOO TOU AUTO REFRESH
   ↓
6. LOGOUT KARTE JO DELETE HO JATE HAIN
```

**Bas itna hi process hai!** 🎉
