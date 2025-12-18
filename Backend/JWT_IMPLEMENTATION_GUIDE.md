# JWT Authentication Implementation Guide

## Overview

This project now implements JWT-based authentication with **access tokens** and **refresh tokens**.

- **Access Token**: Expires in 1 hour - used for API requests
- **Refresh Token**: Expires in 7 days - used to get new access tokens
- **Token Storage**: Both tokens are saved in the database with metadata

---

## Database Setup

### 1. Create the Tokens Table

Execute the migration SQL to create the `tokens` table:

```bash
# Using psql (PostgreSQL command line)
psql -U your_db_user -d your_database -f migrations/001_create_tokens_table.sql

# Or connect to your database client and run the SQL from:
# migrations/001_create_tokens_table.sql
```

The `tokens` table schema:
```
- id: Token record ID
- user_id: Reference to users table
- access_token: The JWT access token
- refresh_token: The JWT refresh token (unique)
- created_at: Token creation timestamp
- access_expires_at: When access token expires
- refresh_expires_at: When refresh token expires
- is_revoked: Boolean flag for token revocation
- revoked_at: When token was revoked
```

---

## Environment Configuration

### 2. Set Up Environment Variables

Copy the template and configure:

```bash
cp .env.example .env
```

Update your `.env` file with:

```env
# Database
DB_USER=your_postgres_user
DB_PASS=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DATABASE=your_database_name

# JWT Secrets (generate strong random strings)
JWT_SECRET=your_super_secret_jwt_key_for_access_tokens
JWT_REFRESH_SECRET=your_super_secret_jwt_key_for_refresh_tokens

# Server
PORT=4000
NODE_ENV=development
```

**Important**: Use strong, random strings for JWT secrets in production!

Generate secure keys:
```bash
# On Linux/Mac:
openssl rand -base64 32

# Or use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## API Endpoints

### Authentication Endpoints

#### 1. Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "user"
}

Response (201):
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user"
}
```

#### 2. Login (Get Tokens)
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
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
  },
  "tokenExpiry": {
    "accessTokenExpiresIn": "1 hour",
    "refreshTokenExpiresIn": "7 days"
  }
}
```

#### 3. Refresh Access Token
```
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response (200):
{
  "message": "Access token refreshed successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenExpiry": {
    "expiresIn": "1 hour"
  }
}
```

#### 4. Get Token Information (Protected)
```
GET /api/auth/token-info
Authorization: Bearer <accessToken>

Response (200):
{
  "message": "Token information retrieved successfully",
  "tokenInfo": {
    "id": 1,
    "user_id": 1,
    "created_at": "2024-12-08T10:30:00Z",
    "access_expires_at": "2024-12-08T11:30:00Z",
    "refresh_expires_at": "2024-12-15T10:30:00Z",
    "is_active": true,
    "access_token_expires_in": "1 hour",
    "refresh_token_expires_in": "7 days"
  }
}
```

#### 5. Get User Information (Protected)
```
GET /api/auth/me
Authorization: Bearer <accessToken>

Response (200):
{
  "user": {
    "id": 1,
    "role": "user"
  }
}
```

#### 6. Logout
```
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response (200):
{
  "message": "Logout successful"
}
```

---

## Postman Testing Guide

### Setup

1. **Create a new Postman Collection** named "Inventory Management Auth"

2. **Add Collection Variables**:
   - `base_url` = `http://localhost:4000/api`
   - `accessToken` = (empty - will be filled after login)
   - `refreshToken` = (empty - will be filled after login)

### Test Cases

#### 1. Register User
```
Method: POST
URL: {{base_url}}/auth/register
Body (JSON):
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "TestPassword123!",
  "role": "user"
}
```

#### 2. Login
```
Method: POST
URL: {{base_url}}/auth/login
Body (JSON):
{
  "email": "testuser@example.com",
  "password": "TestPassword123!"
}
```

**After Login**: Copy the tokens from response
- In Tests tab, add:
```javascript
if (pm.response.code === 200) {
  let jsonData = pm.response.json();
  pm.collectionVariables.set("accessToken", jsonData.accessToken);
  pm.collectionVariables.set("refreshToken", jsonData.refreshToken);
}
```

#### 3. Get Token Info (Test Access Token)
```
Method: GET
URL: {{base_url}}/auth/token-info
Headers:
  Authorization: Bearer {{accessToken}}
```

#### 4. Get User Info (Test Protected Route)
```
Method: GET
URL: {{base_url}}/auth/me
Headers:
  Authorization: Bearer {{accessToken}}
```

#### 5. Refresh Access Token
```
Method: POST
URL: {{base_url}}/auth/refresh-token
Body (JSON):
{
  "refreshToken": "{{refreshToken}}"
}
```

**After Refresh**: Update access token
- In Tests tab, add:
```javascript
if (pm.response.code === 200) {
  let jsonData = pm.response.json();
  pm.collectionVariables.set("accessToken", jsonData.accessToken);
}
```

#### 6. Logout
```
Method: POST
URL: {{base_url}}/auth/logout
Body (JSON):
{
  "refreshToken": "{{refreshToken}}"
}
```

#### 7. Test Expired Token (Optional)
```
Method: GET
URL: {{base_url}}/auth/me
Headers:
  Authorization: Bearer invalid_or_expired_token

Expected Response (401):
{
  "error": "Invalid token" or "Access token expired"
}
```

---

## Project Structure

```
src/
├── controllers/
│   └── authController.js         # Enhanced with token endpoints
├── middlewares/
│   └── auth.js                   # Updated with token validation
├── routes/
│   └── auth.js                   # New routes for refresh & token-info
└── services/
    └── tokenService.js           # NEW: Token generation & validation

migrations/
└── 001_create_tokens_table.sql   # NEW: Database schema

.env.example                       # NEW: Environment template
```

---

## Code Architecture

### Token Service (`src/services/tokenService.js`)
Handles all token operations:
- `generateTokens()` - Generate access & refresh tokens
- `saveTokensToDB()` - Store tokens in database
- `verifyAccessToken()` - Validate access token
- `verifyRefreshToken()` - Validate refresh token
- `getTokenByRefreshToken()` - Retrieve token from DB
- `getTokenInfo()` - Get token metadata
- `revokeToken()` - Revoke a token

### Auth Middleware (`src/middlewares/auth.js`)
- Validates access tokens
- Distinguishes between expired vs invalid tokens
- Provides TOKEN_EXPIRED error code for client-side handling

### Auth Controller (`src/controllers/authController.js`)
Enhanced endpoints:
- `login()` - Generate and save both tokens
- `refreshAccessToken()` - Create new access token
- `getTokenDetails()` - Retrieve token metadata
- `logout()` - Revoke refresh token

---

## Security Features

✅ **Token Storage**: Tokens stored in database with metadata
✅ **Token Revocation**: Ability to revoke tokens on logout
✅ **Expiry Tracking**: Both tokens have separate expiry times
✅ **Separate Secrets**: Different secrets for access & refresh tokens
✅ **JWT Validation**: Proper signature and expiry verification
✅ **Error Handling**: Distinguish expired vs invalid tokens

---

## Important Notes

### For Production:

1. **Use environment variables** for all secrets (already configured)
2. **Use HTTPS** for all API calls
3. **Implement rate limiting** (already in place via express-rate-limit)
4. **Set secure JWT secrets** (use strong random strings)
5. **Add CORS** configuration (already configured)
6. **Implement token refresh rotation** (optional: invalidate old refresh tokens)
7. **Add token rotation logic** (optional: limit token lifespan)

### Token Refresh Flow:

```
User Login
    ↓
Generate Access Token (1 hour) + Refresh Token (7 days)
    ↓
Save both to database
    ↓
Return both tokens to client
    ↓
Client uses Access Token for API calls
    ↓
Access Token expires after 1 hour
    ↓
Client calls /refresh-token with Refresh Token
    ↓
Server generates new Access Token
    ↓
Client continues with new Access Token
```

---

## Troubleshooting

### "No token provided" error
- Check Authorization header format: `Authorization: Bearer <token>`

### "Invalid token" error
- Token may be expired or malformed
- Check JWT_SECRET matches token generation

### "Refresh token not found" error
- Token may have been revoked
- User may have logged out already
- Database might not be properly initialized

### Token not saved to database
- Verify `tokens` table exists: `\d tokens` in psql
- Check database connection in `.env`
- Verify foreign key references to users table

---

## Next Steps

1. Create `.env` file with your configuration
2. Run the migration to create the `tokens` table
3. Start the server: `npm start`
4. Test endpoints using Postman collection
5. Integrate into your frontend application

