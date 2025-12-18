# 🚀 QUICK START REFERENCE CARD

## ⚡ 30 Seconds Setup

### 1. Start Backend
```bash
cd Backend
npm start
```
✅ Server: http://localhost:4000

### 2. Start Frontend (Already Running)
```bash
cd Frontend
npm run dev
```
✅ App: http://localhost:5174

### 3. Open Browser
```
http://localhost:5174
```

---

## 🔑 Login Credentials

```
Admin:  admin@example.com / password
User:   user@example.com / password
```

---

## 📍 Routes

| Route | Description | Role |
|-------|-------------|------|
| `/login` | Login page | Public |
| `/register` | Register page | Public |
| `/admin/dashboard` | Admin metrics | Admin only |
| `/dashboard` | User products & orders | User only |

---

## 📱 Pages

### Login Page
- Email & password input
- Login button
- Register link
- Error messages

### Admin Dashboard
- **Total Users** card
- **Total Products** card
- **Total Orders** card
- Quick action buttons

### User Dashboard
- **Products Tab** - Browse products
- **Orders Tab** - View your orders
- Order status tracking

---

## 🔐 Authentication

### Login Flow
```
Enter email/password → API /auth/login → Get tokens → Redirect to dashboard
```

### Auto Token Refresh
```
API 401 error → Auto POST /refresh-token → New token → Retry request
```

### Logout
```
Click logout → Clear tokens → Redirect to login
```

---

## 📦 Dependencies

### Frontend
- `react` - UI framework
- `react-router-dom` - Client routing
- `axios` - HTTP requests

### Backend
- `express` - Web framework
- `jsonwebtoken` - JWT tokens
- `pg` - PostgreSQL driver
- `bcryptjs` - Password hashing

---

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/refresh-token` - Refresh token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user

### Resources
- `GET /api/users` - All users
- `GET /api/products` - All products
- `GET /api/orders` - All orders
- `GET /api/orders/my-orders` - User's orders

---

## 💾 Token Storage

### localStorage Keys
- `accessToken` - JWT access token (1 hour)
- `refreshToken` - JWT refresh token (7 days)
- `user` - Current user object

### Auto Removed
- Logout clears all tokens
- Invalid tokens auto-cleared

---

## 🎨 Colors

- Primary: `#667eea` (Purple)
- Secondary: `#764ba2` (Dark Purple)
- Success: `#10b981` (Green)
- Background: `#f5f7fa` (Light)

---

## ⚙️ Configuration

### Backend .env
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret
JWT_REFRESH_SECRET=your-secret
PORT=4000
```

### Frontend
- API Base: `http://localhost:4000/api`
- Edit: `src/services/apiService.js`

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Blank page | Check F12 console for errors |
| Cannot login | Verify backend running on 4000 |
| 404 errors | Check API base URL |
| No tokens | Check localStorage in DevTools |
| Tokens not working | Verify JWT secrets match |

---

## 📂 Important Files

### Frontend
- `src/App.jsx` - Main app with routing
- `src/context/AuthContext.jsx` - Auth state
- `src/services/apiService.js` - API client
- `src/pages/LoginPage.jsx` - Login
- `src/pages/AdminDashboard.jsx` - Admin dashboard
- `src/pages/UserDashboard.jsx` - User dashboard

### Backend
- `src/controllers/authController.js` - Auth logic
- `src/services/tokenService.js` - JWT management
- `src/middlewares/auth.js` - Token validation
- `src/routes/auth.js` - Auth routes

---

## 🧪 Test Checklist

- [ ] Can login with valid credentials
- [ ] Admin redirects to `/admin/dashboard`
- [ ] User redirects to `/dashboard`
- [ ] Cannot access wrong dashboard
- [ ] Products display on user dashboard
- [ ] Orders display on user dashboard
- [ ] Admin dashboard shows stats
- [ ] Logout works and clears tokens
- [ ] Invalid login shows error
- [ ] Tokens in localStorage after login

---

## 📚 Documentation Files

- `SETUP_GUIDE.md` - Complete setup guide
- `FRONTEND_COMPLETE.md` - Architecture overview
- `PROJECT_COMPLETION_REPORT.md` - Detailed report
- `QUICK_START.md` - This file!

---

## 🚀 Build for Production

### Frontend
```bash
npm run build        # Creates dist/ folder
npm run preview      # Preview production build
```

### Backend
Set `NODE_ENV=production` in .env

---

## 📞 Quick Links

- Frontend: http://localhost:5174
- Backend API: http://localhost:4000/api
- API Docs: Check Backend/README.md

---

**Status**: ✅ COMPLETE AND RUNNING

**Time to Run**: < 1 minute ⚡

---
