# 🎯 Token Storage - Visual Guide

## Token Kahan Jata Hai? (Step by Step)

### 📱 Screen 1: Login Page
```
┌─────────────────────────────────┐
│   LOGIN PAGE                    │
│                                 │
│   Email:   admin@example.com    │
│   Password: ••••••••••          │
│                                 │
│   [Login Button] ← User click   │
└──────────────┬──────────────────┘
               │
               ↓ Sends to backend
        POST /auth/login
```

---

### 🔄 Backend Processing
```
┌──────────────────────────────────────┐
│  BACKEND (Node.js)                   │
│                                      │
│  1. Check email/password ✓           │
│  2. Generate tokens                  │
│                                      │
│  accessToken:                        │
│  ┌──────────────────────────────┐   │
│  │ eyJhbGciOiJIUzI1NiIsInR5cCI  │   │
│  │ OiJKV1QifQ.eyJpZCI6MSwi      │   │
│  │ ZW1haWwiOiJhZG1pbkBleGFt     │   │
│  │ cGxlLmNvbSIsImlhdCI6MTc...   │   │
│  └──────────────────────────────┘   │
│  Validity: 1 ghanta (3600 seconds)   │
│                                      │
│  refreshToken:                       │
│  ┌──────────────────────────────┐   │
│  │ eyJhbGciOiJIUzI1NiIsInR5cCI  │   │
│  │ OiJKV1QifQ.eyJpZCI6MSwi      │   │
│  │ ZW1haWwiOiJhZG1pbkBleGFt     │   │
│  │ cGxlLmNvbSIsImlhdCI6MTc...   │   │
│  └──────────────────────────────┘   │
│  Validity: 7 din (604800 seconds)    │
│                                      │
│  user: {                             │
│    id: 1,                            │
│    name: "Admin",                    │
│    email: "admin@example.com",       │
│    role: "admin"                     │
│  }                                   │
│                                      │
│  3. Save tokens in database ✓        │
│  4. Send response to browser         │
└──────────────┬───────────────────────┘
               │
               ↓ Response
        200 OK {tokens}
```

---

### 💾 Browser Storage (localStorage)
```
┌────────────────────────────────────────────────┐
│  BROWSER (localStorage)                        │
│  F12 → Application → Storage → Local Storage   │
│                                                │
│  ┌──────────────────────────────────────────┐ │
│  │ Key                 Value                 │ │
│  ├──────────────────────────────────────────┤ │
│  │ accessToken         eyJhbGciOiJIUzI1... │ │
│  │                     (1 ghanta valid)     │ │
│  │                                          │ │
│  │ refreshToken        eyJhbGciOiJIUzI1... │ │
│  │                     (7 din valid)        │ │
│  │                                          │
│  │ user                {"id":1,"name":...}  │ │
│  │                                          │ │
│  └──────────────────────────────────────────┘ │
│                                                │
│  ✅ Sab tokens yahan save!                     │
└────────────────────────────────────────────────┘
```

---

### 🔐 Token Use Karte Hain (API Calls Mein)

#### API Call Karte Hain:
```
Browser code:
  GET /api/users

Request interceptor (apiService.js):
  1. localStorage se accessToken nikalo
  2. Request header mein dalo
  
Request bhejo:

GET http://localhost:4000/api/users
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Backend:
  1. Token validate karo
  2. JWT decode karo
  3. User ki info nikalo
  4. Data return karo
  
Response: 200 OK
  [
    { id: 1, name: "John", ... },
    { id: 2, name: "Jane", ... }
  ]
```

---

### ⏰ Token Expire Ho Gaya (1 Ghanta Baad)

```
TIME: 10:00 AM
User koi API call kare:
  GET /api/orders

But accessToken expired ❌

┌──────────────────────────┐
│ RESPONSE: 401            │
│ message: TOKEN_EXPIRED   │
└──────┬───────────────────┘
       │
       ↓ Response interceptor catch karta hai
       
┌──────────────────────────────────────┐
│  AUTO REFRESH LOGIC                  │
│                                      │
│  1. refreshToken nikalo localStorage│
│  2. Backend ko bhejo:                │
│                                      │
│  POST /api/auth/refresh-token        │
│  Body: { refreshToken: "..." }       │
│                                      │
│  3. Backend naya token deta hai:     │
│                                      │
│  Response: 200 OK                    │
│  {                                   │
│    accessToken: "NEW_TOKEN..."       │
│  }                                   │
│                                      │
│  4. localStorage update karo:        │
│  localStorage.setItem(               │
│    'accessToken',                    │
│    'NEW_TOKEN...'                    │
│  )                                   │
│                                      │
│  5. ORIGINAL REQUEST RETRY:          │
│  GET /api/orders (new token ke saath)
│                                      │
│  Response: 200 OK ✅                  │
│  [                                   │
│    { id: 101, amount: 5000, ... },   │
│    { id: 102, amount: 3000, ... }    │
│  ]                                   │
│                                      │
│  User ko pata hi nahin chala! 😊     │
└──────────────────────────────────────┘
```

---

### 🚪 Logout (Token Delete)

```
User [Logout] button click

POST /api/auth/logout
Body: { refreshToken: "..." }

Backend:
  1. Database mein token update
     is_revoked = true
  2. Response: 200 OK

Frontend:
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('user')
  
localStorage ab EMPTY! ❌

┌──────────────────────────────┐
│  BROWSER (localStorage)      │
│                              │
│  (empty - sab delete)        │
│                              │
└──────────────────────────────┘

Redirect /login
```

---

## 🔄 Complete Cycle (Visual)

```
                    ╔════════════════════════════════════╗
                    ║      USER OPENS APP                 ║
                    ║   http://localhost:5174             ║
                    ╚════════════════════════════════════╝
                                  │
                                  ↓
                    ╔════════════════════════════════════╗
                    ║   SEES LOGIN PAGE                   ║
                    ║   Email: [_____________]            ║
                    ║   Pass:  [_____________]            ║
                    ║   [Login]                           ║
                    ╚════════════════════════════════════╝
                                  │
                    User types email & password
                                  │
                                  ↓
                    ╔════════════════════════════════════╗
                    ║  CLICKS LOGIN                       ║
                    ║  POST /api/auth/login               ║
                    ╚════════════════════════════════════╝
                                  │
                                  ↓ Backend generates
                    ╔════════════════════════════════════╗
                    ║  TOKENS GENERATED                   ║
                    ║  - accessToken (1h)                 ║
                    ║  - refreshToken (7d)                ║
                    ╚════════════════════════════════════╝
                                  │
                                  ↓ Browser receives
                    ╔════════════════════════════════════╗
                    ║  TOKENS SAVED                       ║
                    ║  localStorage:                      ║
                    ║  - accessToken ✓                    ║
                    ║  - refreshToken ✓                   ║
                    ║  - user ✓                           ║
                    ╚════════════════════════════════════╝
                                  │
                                  ↓
                    ╔════════════════════════════════════╗
                    ║  REDIRECT TO DASHBOARD              ║
                    ║  (based on user role)               ║
                    ║  - Admin → /admin/dashboard         ║
                    ║  - User → /dashboard                ║
                    ╚════════════════════════════════════╝
                                  │
                    ┌─────────────┴─────────────┐
                    ↓                           ↓
         ╔════════════════════╗    ╔═════════════════════╗
         ║  ADMIN DASHBOARD   ║    ║  USER DASHBOARD     ║
         ║                    ║    ║                     ║
         ║  Total Users: 50   ║    ║  Products:          ║
         ║  Total Prods: 200  ║    ║  - Rice Rs. 50      ║
         ║  Total Orders: 1250║    ║  - Wheat Rs. 30     ║
         ║                    ║    ║                     ║
         ║  [Manage Users]    ║    ║  My Orders:         ║
         ║  [Manage Prods]    ║    ║  - Order #101       ║
         ║  [View Orders]     ║    ║  - Order #102       ║
         ║  [Settings]        ║    ║                     ║
         ╚────────┬───────────╝    ╚──────────┬──────────╝
                  │                           │
      (Token use every request)   (Token use every request)
                  │                           │
                  │ 1 ghanta baad             │
                  ├─ Token expires          │
                  │  Auto refresh triggers   │
                  │  New token generated     │
                  │  User doesn't notice!    │
                  │                           │
                  ↓                           ↓
         ╔════════════════════╗    ╔═════════════════════╗
         ║  STILL ON DASHBOARD║    ║  STILL ON DASHBOARD ║
         ║  (with new token)  ║    ║  (with new token)   ║
         ║                    ║    ║                     ║
         ║  7 din mein refresh║    ║  7 din mein refresh ║
         ║  token bhi expire  ║    ║  token bhi expire   ║
         ║  → User re-login   ║    ║  → User re-login    ║
         ╚────────┬───────────╝    ╚──────────┬──────────╝
                  │                           │
                  ↓ User clicks Logout       ↓ User clicks Logout
         ╔════════════════════╗    ╔═════════════════════╗
         ║  LOGOUT PROCESS    ║    ║  LOGOUT PROCESS     ║
         ║                    ║    ║                     ║
         ║  POST /logout      ║    ║  POST /logout       ║
         ║  Delete tokens     ║    ║  Delete tokens      ║
         ║  Clear localStorage║    ║  Clear localStorage ║
         ║  Redirect /login   ║    ║  Redirect /login    ║
         ╚────────┬───────────╝    ╚──────────┬──────────╝
                  │                           │
                  └─────────────┬─────────────┘
                                ↓
                    ╔════════════════════════════════════╗
                    ║      BACK TO LOGIN PAGE             ║
                    ║      (tokens cleared)               ║
                    ║      (process repeat)               ║
                    ╚════════════════════════════════════╝
```

---

## 🖥️ DevTools Mein Kya Dekho?

### 1️⃣ Login Ke Baad Check Karo

```
F12 → Application → Storage → Local Storage

http://localhost:5174

Key                          Value
─────────────────────────    ──────────────────────────
accessToken                  eyJhbGciOiJIUzI1NiIsInR5c...
refreshToken                 eyJhbGciOiJIUzI1NiIsInR5c...
user                         {"id":1,"name":"Admin",...}
```

### 2️⃣ Network Tab Mein Request Dekho

```
F12 → Network → (Any API call)

Request Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response:
  200 OK
  [data here]
```

### 3️⃣ Token Expire Dekho

```
1 ghanta baad Network tab kholo
Dekho:
  ❌ 401 Unauthorized (old token)
  ↓
  POST /api/auth/refresh-token (auto)
  ↓
  200 OK {new token}
  ↓
  GET /api/users (retry with new token)
  ↓
  200 OK [data]
```

### 4️⃣ Logout Ke Baad Check Karo

```
After logout:

F12 → Application → Storage → Local Storage

(empty - kuch nahin!)

Next page load:
  Redirect to /login
  (tokens nahin hain)
```

---

## 💡 Important Points

| Point | Detail |
|-------|--------|
| **Storage** | localStorage (permanent) |
| **Access Token** | 1 ghanta valid |
| **Refresh Token** | 7 din valid |
| **Use Karte Hain** | Request headers mein |
| **Expire Ho Gaya** | Auto refresh hota hai |
| **Logout** | localStorage clear hota hai |
| **Secured** | httpOnly cookies (production) |
| **View** | DevTools → Application → Local Storage |

---

## 🎯 Summary

```
LOGIN → Tokens Generate → Browser Save (localStorage)
          ↓
   Every Request → Token Add to Header
          ↓
   After 1 Hour → Token Expire → Auto Refresh
          ↓
   LOGOUT → Tokens Delete
```

**Bas itna samajh gaye tou complete clear ho gaya!** ✅
