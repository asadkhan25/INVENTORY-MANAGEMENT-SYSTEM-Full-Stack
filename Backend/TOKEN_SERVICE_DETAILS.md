# Token Service Implementation Details

This document explains the structure and usage of the `tokenService.js` module.

## Overview

The Token Service is a centralized module that handles all JWT token-related operations. It provides a clean, reusable API for:
- Token generation (access & refresh)
- Token storage in database
- Token validation
- Token revocation
- Token metadata retrieval

## Architecture

### Separation of Concerns

```
┌─────────────────────────────────────────────┐
│         Express Routes & Controllers        │
│  (Handle HTTP requests/responses)           │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│      Auth Controller & Middleware           │
│  (Business logic & authentication)          │
└────────────────────┬────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│          Token Service                      │
│  (JWT & database operations)                │
└─────────────────────────────────────────────┘
```

This architecture ensures:
- **Modularity**: Token logic is isolated
- **Reusability**: Any controller can use token service
- **Testability**: Easy to unit test token operations
- **Maintainability**: Changes in one place

## Function Reference

### `generateTokens(user)`

Generates both access and refresh JWT tokens.

**Parameters:**
- `user` (Object): User object with `id` and `role`

**Returns:**
```javascript
{
  accessToken: "eyJhbGc...", // JWT access token
  refreshToken: "eyJhbGc..." // JWT refresh token
}
```

**Usage:**
```javascript
const { accessToken, refreshToken } = generateTokens({
  id: 1,
  role: 'user'
});
```

**Details:**
- Access token signed with `JWT_SECRET`
- Refresh token signed with `JWT_REFRESH_SECRET`
- Different secrets provide security layering

---

### `getTokenExpiries()`

Calculates expiry timestamps for tokens.

**Parameters:** None

**Returns:**
```javascript
{
  accessExpiresAt: Date,    // 1 hour from now
  refreshExpiresAt: Date    // 7 days from now
}
```

**Usage:**
```javascript
const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();
```

**Details:**
- Access token: 1 hour (3600 seconds)
- Refresh token: 7 days (604800 seconds)
- Timestamps stored in database

---

### `saveTokensToDB(userId, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt)`

Saves both tokens to the database with metadata.

**Parameters:**
- `userId` (number): User ID
- `accessToken` (string): The access JWT
- `refreshToken` (string): The refresh JWT
- `accessExpiresAt` (Date): Access token expiry
- `refreshExpiresAt` (Date): Refresh token expiry

**Returns:**
```javascript
{
  id: 1,
  user_id: 1,
  created_at: "2024-12-08T10:00:00Z",
  access_expires_at: "2024-12-08T11:00:00Z",
  refresh_expires_at: "2024-12-15T10:00:00Z"
}
```

**Usage:**
```javascript
const saved = await saveTokensToDB(
  userId,
  accessToken,
  refreshToken,
  accessExpiresAt,
  refreshExpiresAt
);
```

**Database Impact:**
```sql
INSERT INTO tokens (
  user_id, 
  access_token, 
  refresh_token, 
  created_at, 
  access_expires_at, 
  refresh_expires_at, 
  is_revoked
) VALUES (...)
```

---

### `verifyAccessToken(token)`

Validates and decodes an access token.

**Parameters:**
- `token` (string): JWT access token

**Returns:**
```javascript
{
  id: 1,          // User ID from token
  role: "user",   // User role from token
  iat: 1702101600, // Issued at timestamp
  exp: 1702105200  // Expiration timestamp
}
```

**Throws:** Error if token is invalid or expired

**Usage:**
```javascript
try {
  const decoded = verifyAccessToken(token);
  console.log("User ID:", decoded.id);
} catch (err) {
  console.error("Invalid token:", err.message);
}
```

**Validation Checks:**
- Signature verification with `JWT_SECRET`
- Expiry time validation
- Format validation

---

### `verifyRefreshToken(token)`

Validates and decodes a refresh token.

**Parameters:**
- `token` (string): JWT refresh token

**Returns:**
```javascript
{
  id: 1,          // User ID from token
  iat: 1702101600, // Issued at timestamp
  exp: 1702706400  // Expiration timestamp (7 days)
}
```

**Throws:** Error if token is invalid or expired

**Usage:**
```javascript
try {
  const decoded = verifyRefreshToken(token);
  console.log("User ID:", decoded.id);
} catch (err) {
  console.error("Invalid refresh token:", err.message);
}
```

---

### `getTokenByRefreshToken(refreshToken)`

Retrieves token record from database by refresh token.

**Parameters:**
- `refreshToken` (string): The refresh token

**Returns:**
```javascript
{
  id: 1,
  user_id: 1,
  access_token: "eyJhbGc...",
  refresh_token: "eyJhbGc...",
  created_at: "2024-12-08T10:00:00Z",
  access_expires_at: "2024-12-08T11:00:00Z",
  refresh_expires_at: "2024-12-15T10:00:00Z",
  is_revoked: false
}
```

Returns `null` if not found or revoked.

**Usage:**
```javascript
const tokenRecord = await getTokenByRefreshToken(refreshToken);
if (tokenRecord) {
  console.log("Token found, user:", tokenRecord.user_id);
} else {
  console.log("Token not found or revoked");
}
```

**Database Query:**
```sql
SELECT * FROM tokens 
WHERE refresh_token = $1 
AND is_revoked = false 
AND refresh_expires_at > CURRENT_TIMESTAMP
```

---

### `getTokenInfo(userId)`

Retrieves the latest token information for a user.

**Parameters:**
- `userId` (number): User ID

**Returns:**
```javascript
{
  id: 1,
  user_id: 1,
  created_at: "2024-12-08T10:00:00Z",
  access_expires_at: "2024-12-08T11:00:00Z",
  refresh_expires_at: "2024-12-15T10:00:00Z",
  is_revoked: false
}
```

Returns `null` if no active tokens found.

**Usage:**
```javascript
const info = await getTokenInfo(userId);
if (info) {
  console.log("Token created at:", info.created_at);
  console.log("Token expires at:", info.access_expires_at);
}
```

**Note:** Returns only the latest non-revoked token for the user.

---

### `revokeToken(refreshToken)`

Marks a token as revoked in the database.

**Parameters:**
- `refreshToken` (string): The refresh token to revoke

**Returns:** void (Promise that resolves when complete)

**Usage:**
```javascript
await revokeToken(refreshToken);
console.log("Token revoked successfully");
```

**Database Impact:**
```sql
UPDATE tokens 
SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP
WHERE refresh_token = $1
```

**Use Cases:**
- Logout functionality
- Token invalidation
- Security: revoke stolen tokens
- Session management

---

### `isTokenValid(token)`

Quick check if a token is valid (doesn't throw error).

**Parameters:**
- `token` (string): JWT token

**Returns:** boolean
- `true` if token is valid
- `false` if token is invalid or expired

**Usage:**
```javascript
if (isTokenValid(token)) {
  console.log("Token is valid");
} else {
  console.log("Token is invalid or expired");
}
```

**Note:** This is a synchronous check, doesn't throw errors.

---

## Usage Examples

### Complete Login Flow

```javascript
import {
  generateTokens,
  getTokenExpiries,
  saveTokensToDB,
  verifyAccessToken
} from '../services/tokenService.js';

export const login = async (req, res) => {
  // ... authenticate user ...
  
  // 1. Generate tokens
  const { accessToken, refreshToken } = generateTokens({
    id: user.id,
    role: user.role
  });
  
  // 2. Get expiry times
  const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();
  
  // 3. Save to database
  const saved = await saveTokensToDB(
    user.id,
    accessToken,
    refreshToken,
    accessExpiresAt,
    refreshExpiresAt
  );
  
  // 4. Return to client
  res.json({
    accessToken,
    refreshToken,
    expiresIn: '1 hour'
  });
};
```

### Token Refresh Flow

```javascript
export const refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.body;
  
  // 1. Verify refresh token
  const decoded = verifyRefreshToken(refreshToken);
  
  // 2. Check if token exists in DB
  const tokenRecord = await getTokenByRefreshToken(refreshToken);
  if (!tokenRecord) {
    return res.status(401).json({ error: 'Token revoked' });
  }
  
  // 3. Generate new access token
  const { accessToken } = generateTokens({
    id: decoded.id,
    role: user.role
  });
  
  // 4. Update in database
  await pool.query(
    'UPDATE tokens SET access_token = $1 WHERE refresh_token = $2',
    [accessToken, refreshToken]
  );
  
  // 5. Return new token
  res.json({ accessToken });
};
```

### Protected Route Middleware

```javascript
import { verifyAccessToken } from '../services/tokenService.js';

export const authMiddleware = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token' });
  }
  
  try {
    // Verify and decode
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.message.includes('expired')) {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

## Database Schema

The `tokens` table structure:

```sql
CREATE TABLE tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  access_expires_at TIMESTAMP NOT NULL,
  refresh_expires_at TIMESTAMP NOT NULL,
  is_revoked BOOLEAN DEFAULT FALSE,
  revoked_at TIMESTAMP NULL
);
```

**Columns Explanation:**
- `id`: Unique identifier for the token record
- `user_id`: Links token to user
- `access_token`: Full JWT access token
- `refresh_token`: Full JWT refresh token (unique per user)
- `created_at`: When tokens were generated
- `access_expires_at`: When access token expires
- `refresh_expires_at`: When refresh token expires
- `is_revoked`: Flag for revoked/logged-out tokens
- `revoked_at`: When token was revoked

## Error Handling

### Common Errors

```javascript
try {
  verifyAccessToken(token);
} catch (err) {
  // "jwt expired" - Token has expired
  // "invalid signature" - Token was modified
  // "invalid token" - Malformed token
}
```

### Best Practices

1. **Catch Errors Gracefully:**
   ```javascript
   try {
     const decoded = verifyAccessToken(token);
   } catch (err) {
     if (err.name === 'TokenExpiredError') {
       return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
     }
     return res.status(401).json({ error: 'Invalid token' });
   }
   ```

2. **Always Check Database:**
   ```javascript
   // Don't just trust JWT - check database too
   const dbToken = await getTokenByRefreshToken(refreshToken);
   if (!dbToken) {
     return res.status(401).json({ error: 'Token revoked' });
   }
   ```

3. **Validate Input:**
   ```javascript
   if (!token || typeof token !== 'string') {
     return res.status(400).json({ error: 'Invalid token format' });
   }
   ```

## Performance Considerations

- **Token generation**: ~5-10ms (JWT signing)
- **Token verification**: ~1-5ms (JWT verification)
- **Database queries**: ~10-50ms (depends on DB)
- **Index on refresh_token**: Speeds up lookups ~100x

## Security Considerations

1. **Secret Keys**: Use strong, random strings
   ```javascript
   // Bad: easy to guess
   JWT_SECRET=mysecret
   
   // Good: cryptographically random
   JWT_SECRET=a7x$9@kL2m5nP!qR8sT0vW3xY6zB$c1D
   ```

2. **Token Storage**: Tokens are stored as plaintext in DB (acceptable for server-side)

3. **Revocation**: Refresh tokens can be revoked on logout

4. **Expiry**: Access tokens expire after 1 hour, reducing impact of token theft

5. **Separate Secrets**: Access and refresh tokens use different secrets

## Extension Ideas

- **Token rotation**: Invalidate old tokens when refresh happens
- **Rate limiting**: Limit refresh attempts per user
- **Blacklist**: Implement token blacklist for immediate revocation
- **Fingerprinting**: Store token fingerprint instead of full token
- **Sliding expiry**: Extend expiry on each request
- **Multiple tokens**: Allow multiple active tokens per user

