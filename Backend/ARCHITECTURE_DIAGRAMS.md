# Architecture & Data Flow Diagrams

## 1. Token Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      JWT TOKENS                             │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ACCESS TOKEN (1 Hour)         REFRESH TOKEN (7 Days)        │
│  ┌──────────────────────────┐  ┌─────────────────────────┐  │
│  │ ┌──────────────────────┐ │  │ ┌───────────────────────┐│  │
│  │ │ HEADER (Algorithm)   │ │  │ │ HEADER (Algorithm)    ││  │
│  │ └──────────────────────┘ │  │ └───────────────────────┘│  │
│  │ ┌──────────────────────┐ │  │ ┌───────────────────────┐│  │
│  │ │ PAYLOAD (id, role)   │ │  │ │ PAYLOAD (id)          ││  │
│  │ │ EXP: now + 1h        │ │  │ │ EXP: now + 7d         ││  │
│  │ └──────────────────────┘ │  │ └───────────────────────┘│  │
│  │ ┌──────────────────────┐ │  │ ┌───────────────────────┐│  │
│  │ │ SIGNATURE            │ │  │ │ SIGNATURE (Different) ││  │
│  │ │ Secret: JWT_SECRET   │ │  │ │ Secret: JWT_REFRESH   ││  │
│  │ │                      │ │  │ │ _SECRET               ││  │
│  │ └──────────────────────┘ │  │ └───────────────────────┘│  │
│  └──────────────────────────┘  └─────────────────────────┘  │
│                                                               │
│  Used For:                       Used For:                    │
│  • API Authentication            • Getting New Access Token   │
│  • Request Authorization         • Long-term User Identity    │
│  • User Identification           • Logout/Revocation          │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Request-Response Flow

### 2.1 Login Request

```
CLIENT                                    SERVER
  │                                         │
  ├─────────POST /api/auth/login───────────>│
  │ {                                       │
  │   "email": "user@example.com",         │
  │   "password": "password123"             │
  │ }                                       │
  │                                         │
  │                                    Register Handler
  │                                    ├─ Validate input
  │                                    ├─ Check user exists
  │                                    ├─ Verify password
  │                                    │
  │                                    Token Service
  │                                    ├─ Generate Access Token
  │                                    ├─ Generate Refresh Token
  │                                    ├─ Calculate expiry times
  │                                    ├─ Save to Database
  │                                    │
  │<────────────────200 OK─────────────┤
  │ {                                   │
  │   "accessToken": "eyJhbGc...",     │
  │   "refreshToken": "eyJhbGc...",    │
  │   "user": {                         │
  │     "id": 1,                        │
  │     "name": "John",                 │
  │     "email": "john@...",            │
  │     "role": "user"                  │
  │   },                                │
  │   "tokenExpiry": {                  │
  │     "accessTokenExpiresIn": "1 hour",
  │     "refreshTokenExpiresIn": "7 days"
  │   }                                 │
  │ }                                   │
  │                                     │
  └─ Store in memory/localStorage
```

### 2.2 Protected Route Request

```
CLIENT                                    SERVER
  │                                         │
  ├──GET /api/auth/me ─────────────────────>│
  │ Headers: {                              │
  │   "Authorization": "Bearer eyJhbGc..."  │
  │ }                                       │
  │                                         │
  │                                    Auth Middleware
  │                                    ├─ Extract token
  │                                    ├─ Verify signature
  │                                    ├─ Check expiry
  │                                    ├─ Validate payload
  │                                    │
  │<────────────────200 OK─────────────┤
  │ {                                   │
  │   "user": {                         │
  │     "id": 1,                        │
  │     "role": "user"                  │
  │   }                                 │
  │ }                                   │
  │                                     │
```

### 2.3 Token Refresh Flow

```
CLIENT                                    SERVER
  │                                         │
  │ (Access Token Expired - Got 401)        │
  │                                         │
  ├──POST /api/auth/refresh-token──────────>│
  │ {                                       │
  │   "refreshToken": "eyJhbGc..."          │
  │ }                                       │
  │                                         │
  │                                    Refresh Handler
  │                                    ├─ Verify refresh token
  │                                    ├─ Check database record
  │                                    ├─ Verify not revoked
  │                                    ├─ Generate new access token
  │                                    ├─ Update in database
  │                                    │
  │<────────────────200 OK─────────────┤
  │ {                                   │
  │   "accessToken": "eyJhbGc...",     │
  │   "tokenExpiry": {                  │
  │     "expiresIn": "1 hour"           │
  │   }                                 │
  │ }                                   │
  │                                     │
  └─ Update stored access token
```

---

## 3. Service Layer Architecture

```
┌────────────────────────────────────────────────────────┐
│                   EXPRESS ROUTES                       │
│  (Receive HTTP requests, send responses)               │
└─────────────────────┬──────────────────────────────────┘
                      │
┌─────────────────────▼──────────────────────────────────┐
│               AUTH CONTROLLER                          │
│  • login()                                             │
│  • register()                                          │
│  • refreshAccessToken()                                │
│  • getTokenDetails()                                   │
│  • logout()                                            │
│  • me()                                                │
│  • deleteUser()                                        │
│                                                        │
│  Business Logic:                                       │
│  ├─ Validate user credentials                         │
│  ├─ Orchestrate token operations                       │
│  ├─ Format response data                              │
│  └─ Handle error scenarios                            │
└──────────┬────────────────────────────┬────────────────┘
           │                            │
           ▼                            ▼
┌──────────────────────────┐ ┌─────────────────────────┐
│  TOKEN SERVICE           │ │  AUTH MIDDLEWARE        │
│                          │ │                         │
│  • generateTokens()      │ │  • authMiddleware()     │
│  • saveTokensToDB()      │ │  • adminMiddleware()    │
│  • verifyAccessToken()   │ │                         │
│  • verifyRefreshToken()  │ │  Usage:                 │
│  • getTokenByRefresh()   │ │  ├─ Token validation    │
│  • getTokenInfo()        │ │  ├─ User extraction     │
│  • revokeToken()         │ │  └─ Error handling      │
│  • isTokenValid()        │ │                         │
│                          │ └─────────────────────────┘
│  JWT Operations:         │
│  ├─ Sign tokens          │
│  ├─ Verify tokens        │
│  └─ Calculate expiry      │
└──────────┬───────────────┘
           │
           ▼
┌────────────────────────────────────────────────────────┐
│                  DATABASE POOL                         │
│  (PostgreSQL connection management)                    │
│                                                        │
│  • Execute queries                                     │
│  • Manage connections                                 │
│  • Handle transactions                                │
└──────────┬───────────────────────────────────────────┬─┘
           │                                             │
    ┌──────▼──────┐                          ┌──────────▼──┐
    │  Users      │                          │   Tokens     │
    │  Table      │                          │   Table      │
    │             │                          │              │
    │ - id        │                          │ - id         │
    │ - name      │                          │ - user_id    │
    │ - email     │                          │ - access_... │
    │ - password  │                          │ - refresh..  │
    │ - role      │                          │ - created_at │
    │ - ...       │                          │ - expires_at │
    └─────────────┘                          │ - is_revoked │
                                             └──────────────┘
```

---

## 4. Database Relationships

```
┌──────────────────────────────────┐
│        USERS TABLE               │
├──────────────────────────────────┤
│ id (PK) ◄─────────┐              │
│ name               │              │
│ email              │              │
│ password           │              │
│ role               │              │
│ created_at         │              │
└──────────────────────────────────┘
                                   │
                                   │ 1:Many
                                   │ (Foreign Key)
                                   │
                    ┌──────────────▼─────────────────────┐
                    │      TOKENS TABLE                  │
                    ├────────────────────────────────────┤
                    │ id (PK)                            │
                    │ user_id (FK) ─────────────────────>│
                    │ access_token                       │
                    │ refresh_token (UNIQUE)             │
                    │ created_at                         │
                    │ access_expires_at                  │
                    │ refresh_expires_at                 │
                    │ is_revoked                         │
                    │ revoked_at                         │
                    └────────────────────────────────────┘

EXAMPLE DATA:
┌─────────────────────────────────────────┐
│ USERS                                   │
├─────┬──────────┬───────────────────────┤
│ id  │ name     │ email                 │
├─────┼──────────┼───────────────────────┤
│  1  │ John     │ john@example.com      │
│  2  │ Jane     │ jane@example.com      │
└─────┴──────────┴───────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ TOKENS                                                       │
├───┬────────┬──────────────┬──────────────┬──────────────────┤
│id │user_id │created_at    │access_exp... │refresh_exp...   │
├───┼────────┼──────────────┼──────────────┼──────────────────┤
│ 1 │   1    │2024-12-08... │2024-12-08... │2024-12-15...     │
│ 2 │   2    │2024-12-08... │2024-12-08... │2024-12-15...     │
│ 3 │   1    │2024-12-07... │2024-12-07... │2024-12-14... (R) │
└───┴────────┴──────────────┴──────────────┴──────────────────┘
                                                               
(R) = is_revoked = true
```

---

## 5. Error Handling Flow

```
REQUEST
  │
  ▼
┌───────────────────────────┐
│ Extract Authorization     │
│ Header                    │
└───┬───────────────────────┘
    │
    ├─ NO HEADER?
    │   └──> 401: "No token provided"
    │
    └─ HAS HEADER
        │
        ▼
        ┌────────────────────────────┐
        │ Parse Bearer Token         │
        └────┬───────────────────────┘
             │
             ├─ INVALID FORMAT?
             │   └──> 401: "No token provided"
             │
             └─ VALID FORMAT
                 │
                 ▼
                 ┌──────────────────────────┐
                 │ Verify JWT Signature     │
                 └────┬─────────────────────┘
                      │
                      ├─ SIGNATURE INVALID?
                      │   └──> 401: "Invalid token"
                      │
                      └─ SIGNATURE VALID
                          │
                          ▼
                          ┌─────────────────────┐
                          │ Check Token Expiry  │
                          └────┬────────────────┘
                               │
                               ├─ TOKEN EXPIRED?
                               │   └──> 401: "Access token expired" + code: TOKEN_EXPIRED
                               │
                               └─ TOKEN VALID
                                   │
                                   ▼
                                   ┌──────────────────────┐
                                   │ Extract User ID      │
                                   │ Set req.user         │
                                   └──────────────────────┘
                                   │
                                   ▼
                                   ✅ ALLOW REQUEST
```

---

## 6. Token Lifecycle Timeline

```
USER LOGS IN
    │
    ├─ Timestamp: 2024-12-08 10:00:00 (T0)
    │
    ▼
CREATE TOKENS
    │
    ├─ Access Token expires: T0 + 1 hour = 2024-12-08 11:00:00
    ├─ Refresh Token expires: T0 + 7 days = 2024-12-15 10:00:00
    │
    ▼
RETURN TO CLIENT
    │
    ├─ Store accessToken in memory
    ├─ Store refreshToken in localStorage/cookie
    │
    ▼
TIME: 10:30 AM (30 minutes later)
    │
    ├─ User makes API request with accessToken
    ├─ Token verified (30 min < 60 min expiry)
    ├─ Request succeeds ✓
    │
    ▼
TIME: 11:00 AM (1 hour later) ⏰
    │
    ├─ Access Token EXPIRES
    ├─ User makes API request with accessToken
    ├─ Token verification fails (Expired)
    ├─ Return 401: TOKEN_EXPIRED
    │
    ▼
CLIENT USES REFRESH TOKEN
    │
    ├─ POST /api/auth/refresh-token
    ├─ Send refreshToken (not expired yet)
    ├─ Server verifies refresh token (30 min < 7 days expiry) ✓
    ├─ Check database (not revoked) ✓
    │
    ▼
SERVER GENERATES NEW ACCESS TOKEN
    │
    ├─ New Access Token expires: 2024-12-08 12:00:00
    ├─ Refresh Token unchanged (expires: 2024-12-15)
    ├─ Update database
    ├─ Return new accessToken
    │
    ▼
CLIENT CONTINUES
    │
    ├─ User makes API request with NEW accessToken
    ├─ Token verified (fresh 1-hour expiry)
    ├─ Request succeeds ✓
    │
    ▼
TIME: 2024-12-15 10:00:00 (7 days later)
    │
    ├─ Refresh Token EXPIRES
    ├─ User tries to refresh
    ├─ Refresh token expired (can't use)
    ├─ User must log in again
    │
    ▼
USER LOGS OUT (Anytime)
    │
    ├─ POST /api/auth/logout
    ├─ Send refreshToken
    ├─ Update database: is_revoked = true
    ├─ Timestamp: revoked_at = now
    │
    ▼
REFRESH TOKEN REVOKED
    │
    ├─ User tries to refresh
    ├─ Check database: is_revoked = true
    ├─ Request blocked
    ├─ User must log in again
```

---

## 7. Security Model

```
┌────────────────────────────────────────────────────────────┐
│              SECURITY LAYERS                               │
└────────────────────────────────────────────────────────────┘

LAYER 1: JWT SIGNATURE VERIFICATION
┌─────────────────────────────────────────────────────┐
│ If token was modified:                              │
│  • Signature won't match                            │
│  • Verification fails → 401: "Invalid token"        │
│                                                      │
│ Secret Keys:                                        │
│  • JWT_SECRET (for access tokens)                   │
│  • JWT_REFRESH_SECRET (for refresh tokens)          │
│  • Different secrets = defense in depth             │
└─────────────────────────────────────────────────────┘

LAYER 2: TOKEN EXPIRY VALIDATION
┌─────────────────────────────────────────────────────┐
│ If token is too old:                                │
│  • Exp claim checked against current time           │
│  • Expired tokens rejected                          │
│  • Short expiry = limited window of theft           │
│                                                      │
│ Expiry Strategy:                                    │
│  • Access: 1 hour (short = safe)                    │
│  • Refresh: 7 days (long = convenient)              │
└─────────────────────────────────────────────────────┘

LAYER 3: DATABASE REVOCATION
┌─────────────────────────────────────────────────────┐
│ If token was revoked:                               │
│  • Check is_revoked flag in database                │
│  • Logout immediately effective                     │
│  • Can't use revoked token even if not expired      │
│                                                      │
│ Revocation Triggers:                                │
│  • User logout                                      │
│  • User deleted                                     │
│  • Manual revocation (admin)                        │
└─────────────────────────────────────────────────────┘

LAYER 4: USER VALIDATION
┌─────────────────────────────────────────────────────┐
│ If user doesn't exist:                              │
│  • Refresh token refresh checks user exists         │
│  • Deleted users can't refresh                      │
│  • Tokens automatically invalid                     │
└─────────────────────────────────────────────────────┘

COMPLETE FLOW:
Request comes in
    ↓
Step 1: Signature OK?
    └─> No: 401 Invalid
Step 2: Not Expired?
    └─> No: 401 Expired
Step 3: Not Revoked? (for refresh only)
    └─> No: 401 Revoked
Step 4: User Exists? (for refresh only)
    └─> No: 404 Not Found
    ↓
✅ ALLOW REQUEST
```

---

## 8. Token Storage Comparison

```
┌──────────────────────────────────────────────────────────┐
│ WHAT'S STORED IN THE JWT TOKEN:                          │
├──────────────────────────────────────────────────────────┤
│ • User ID                                                │
│ • User Role                                              │
│ • Issued At Timestamp                                    │
│ • Expiration Timestamp                                   │
│                                                          │
│ Format: Base64(Header).Base64(Payload).Signature         │
│ Size: ~200 bytes                                         │
│ Stored: Client-side (memory, localStorage, etc)          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ WHAT'S STORED IN DATABASE TOKENS TABLE:                  │
├──────────────────────────────────────────────────────────┤
│ • Full JWT access token (for reference)                  │
│ • Full JWT refresh token (for reference)                 │
│ • User ID (foreign key)                                  │
│ • Creation timestamp                                     │
│ • Access token expiry time                               │
│ • Refresh token expiry time                              │
│ • Revocation status (boolean)                            │
│ • Revocation timestamp                                   │
│                                                          │
│ Stored: Server database (PostgreSQL)                     │
│ Size: ~1 KB per token record                             │
└──────────────────────────────────────────────────────────┘

WHY BOTH?
┌──────────────────────────────────────────────────────────┐
│ JWT in Token Payload:                                    │
│ ✅ Fast verification (no DB lookup)                      │
│ ✅ User info immediately available                       │
│ ❌ Can't check revocation without DB                     │
│                                                          │
│ Tokens in Database:                                      │
│ ✅ Enables revocation/logout                             │
│ ✅ Audit trail of token history                          │
│ ✅ Can revoke tokens immediately                         │
│ ❌ Slower (requires DB query)                            │
│                                                          │
│ SOLUTION: Verify signature fast, then check DB!          │
└──────────────────────────────────────────────────────────┘
```

---

## Summary

These diagrams show:
1. **Token Structure** - What's in each token
2. **Request Flows** - How login, refresh, and protected requests work
3. **Architecture** - How services interact
4. **Data Model** - How tokens relate to users
5. **Error Handling** - What happens when things go wrong
6. **Lifecycle** - How tokens exist over time
7. **Security** - Multiple validation layers
8. **Storage** - Where data is kept and why

All layers work together to create a secure, user-friendly authentication system.
