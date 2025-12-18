# 🔧 Postman Testing Guide - Auth Endpoints

## ❌ Wrong (404 Error)
```
POST http://localhost:4000/auth/login
```
**Error**: `Cannot POST /auth/login`

---

## ✅ Correct (Use `/api` Prefix)
```
POST http://localhost:4000/api/auth/login
```

---

## 📋 All Auth Endpoints (Correct URLs)

### 1️⃣ Register (Sign Up)
```
Method: POST
URL: http://localhost:4000/api/auth/register

Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}

Response (200):
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### 2️⃣ Login
```
Method: POST
URL: http://localhost:4000/api/auth/login

Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}

Response (200):
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### 3️⃣ Refresh Token
```
Method: POST
URL: http://localhost:4000/api/auth/refresh-token

Body (JSON):
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response (200):
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 4️⃣ Logout
```
Method: POST
URL: http://localhost:4000/api/auth/logout

Headers:
Authorization: Bearer <accessToken>

Response (200):
{
  "message": "Logout successful"
}
```

---

### 5️⃣ Get Current User Info
```
Method: GET
URL: http://localhost:4000/api/auth/me

Headers:
Authorization: Bearer <accessToken>

Response (200):
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

## 🔑 How to Add Authorization Header in Postman

### Step 1: Copy Access Token from Login Response
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Step 2: Go to "Headers" Tab in Postman
```
Key:   Authorization
Value: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 3: Make Request with Token
```
GET http://localhost:4000/api/auth/me
```

---

## 📊 Complete Endpoint List

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/auth/register` | ❌ No | Register new user |
| POST | `/api/auth/login` | ❌ No | Login user |
| POST | `/api/auth/refresh-token` | ❌ No | Refresh access token |
| POST | `/api/auth/logout` | ✅ Yes | Logout user |
| GET | `/api/auth/me` | ✅ Yes | Get current user |
| GET | `/api/auth/token-info` | ✅ Yes | Get token details |
| DELETE | `/api/auth/delete/:id` | ✅ Yes (Admin) | Delete user |

---

## ✅ Test Sequence in Postman

### Step 1: Register User
```
POST http://localhost:4000/api/auth/register
Body:
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "test123",
  "role": "user"
}
```
✅ Should return 200

---

### Step 2: Login
```
POST http://localhost:4000/api/auth/login
Body:
{
  "email": "test@example.com",
  "password": "test123"
}
```
✅ Should return 200 with tokens

---

### Step 3: Copy Access Token
```
From response, copy: "accessToken": "eyJ..."
```

---

### Step 4: Get User Info
```
GET http://localhost:4000/api/auth/me
Headers:
  Authorization: Bearer eyJ...
```
✅ Should return 200 with user details

---

### Step 5: Refresh Token
```
POST http://localhost:4000/api/auth/refresh-token
Body:
{
  "refreshToken": "eyJ..." (copy from login response)
}
```
✅ Should return 200 with new accessToken

---

### Step 6: Logout
```
POST http://localhost:4000/api/auth/logout
Headers:
  Authorization: Bearer eyJ...
```
✅ Should return 200

---

## 🎯 Key Points

✅ **Always use `/api` prefix** in URLs
✅ **POST requests need JSON body** with Content-Type: application/json
✅ **Protected routes need Authorization header** with Bearer token
✅ **Token format**: `Bearer <accessToken>`

---

## 🚀 Quick Postman Setup

### In Postman, set these as Variables:
```
1. base_url = http://localhost:4000/api
2. access_token = (copy from login response)
3. refresh_token = (copy from login response)
```

Then use in requests:
```
{{base_url}}/auth/login
Authorization: Bearer {{access_token}}
```

---

**Now test these URLs in Postman - they should all work!** ✅
