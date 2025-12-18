# Frontend Setup & Usage Guide

## 🚀 Quick Start

Your Inventory Management System frontend is now running at **http://localhost:5174**

### Project Structure

```
Frontend/
├── src/
│   ├── components/       # Reusable React components
│   │   ├── Navbar.jsx    # Navigation bar
│   │   └── ProtectedRoute.jsx  # Role-based route protection
│   ├── pages/            # Page components
│   │   ├── LoginPage.jsx         # User login
│   │   ├── RegisterPage.jsx      # User registration
│   │   ├── AdminDashboard.jsx    # Admin dashboard
│   │   └── UserDashboard.jsx     # User dashboard
│   ├── services/         # API services
│   │   └── apiService.js # Axios instance with interceptors
│   ├── context/          # React Context
│   │   ├── AuthContext.jsx # Auth state management
│   │   └── useAuth.js    # Custom hook for auth
│   ├── styles/           # CSS files
│   │   ├── AuthPages.css  # Login/Register styles
│   │   ├── Navbar.css     # Navbar styles
│   │   └── Dashboard.css  # Dashboard styles
│   ├── App.jsx           # Main app with routing
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── vite.config.js        # Vite configuration
└── package.json          # Dependencies

```

---

## 📋 Features Implemented

### ✅ Authentication System
- **Login Page**: Email & password based login
- **Register Page**: New user registration
- **Token Management**: Access & Refresh tokens stored in localStorage
- **Auto Token Refresh**: Automatic token refresh on 401 errors
- **Protected Routes**: Role-based access control (Admin/User)

### ✅ Admin Dashboard
- Total Users count
- Total Products count  
- Total Orders count
- Quick action buttons for management
- Professional card-based UI

### ✅ User Dashboard
- Tab navigation (Products & Orders)
- Product listing with prices and stock info
- User's orders with status tracking
- Order details (date, amount, items)

### ✅ Navigation
- Responsive navbar with user info
- Logout functionality
- Role-based dashboard routing

---

## 🔐 Authentication Flow

### Login Process
```
1. User enters email & password on LoginPage
2. LoginPage calls useAuth().login()
3. AuthContext sends POST request to /api/auth/login
4. API returns { accessToken, refreshToken, user }
5. Tokens stored in localStorage
6. User redirected based on role:
   - Admin → /admin/dashboard
   - User → /dashboard
```

### Token Refresh Process
```
1. User makes API request
2. apiService adds Authorization header with accessToken
3. If response is 401 (TOKEN_EXPIRED)
4. apiClient automatically calls /api/auth/refresh-token
5. New accessToken obtained using refreshToken
6. Original request retried with new token
7. No need to re-login!
```

### Logout Process
```
1. User clicks Logout button
2. useAuth().logout() called
3. POST request sent to /api/auth/logout
4. localStorage cleared
5. User redirected to /login
```

---

## 🛠️ API Endpoints Used

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh-token` - Refresh access token

### Users (Admin)
- `GET /api/users` - Get all users
- `GET /api/users/count` - Get total users count

### Products
- `GET /api/products` - Get all products
- `GET /api/products/count` - Get total products count

### Orders
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/count` - Get total orders count

---

## 📝 Component Details

### AuthContext.jsx
Manages global authentication state:
```javascript
{
  user,                 // Current user object
  loading,             // Loading state
  error,               // Error messages
  isAuthenticated,     // Auth status
  login(),             // Login function
  register(),          // Register function
  logout(),            // Logout function
  setError()           // Set error manually
}
```

### apiService.js
Configured axios instance with:
- Auto Authorization header addition
- Auto token refresh on 401
- All API call methods (users, products, orders)
- Error handling and retry logic

### ProtectedRoute.jsx
Route wrapper that:
- Checks if user is authenticated
- Validates user role
- Redirects unauthorized users
- Shows loading state while checking auth

### useAuth Hook
Custom hook to access AuthContext from any component:
```javascript
const { user, login, logout } = useAuth();
```

---

## 🎨 Styling

### Color Scheme
- Primary: `#667eea` (Purple)
- Secondary: `#764ba2` (Dark Purple)
- Success: `#10b981` (Green)
- Background: `#f5f7fa` (Light Gray)

### Responsive Design
- Mobile-first approach
- Breakpoints at 768px (tablet)
- Flexible grid layouts
- Touch-friendly buttons

---

## 🔧 Development

### Start Development Server
```bash
cd Frontend
npm run dev
```
Server runs at `http://localhost:5174`

### Build for Production
```bash
npm run build
```
Creates optimized production build in `dist/` folder

### Linting
```bash
npm run lint
```
Checks code quality with ESLint

### Preview Production Build
```bash
npm run preview
```
Preview built application locally

---

## 📱 Testing the Application

### 1. Test Login
1. Open http://localhost:5174
2. You'll be redirected to /login
3. Enter valid email & password
4. Click Login
5. Should be redirected to dashboard based on role

### 2. Test Admin Dashboard
1. Login with admin account (if exists)
2. See Admin Dashboard with stats
3. View Total Users, Products, Orders
4. Click action buttons

### 3. Test User Dashboard
1. Login with regular user account
2. See User Dashboard
3. Click "Products" tab to see available products
4. Click "Orders" tab to see your orders
5. View order status and details

### 4. Test Token Refresh
1. Open browser DevTools (F12)
2. Go to Application → Storage → Local Storage
3. Observe accessToken and refreshToken stored
4. Wait for accessToken to expire (1 hour in real scenario)
5. Make any API call - should auto-refresh!

### 5. Test Logout
1. Click "Logout" button in navbar
2. Should redirect to /login
3. localStorage should be cleared
4. Cannot access protected routes

---

## 🚨 Common Issues & Solutions

### Issue: "Cannot GET /dashboard"
**Solution**: Make sure you're logged in. Login will redirect you properly.

### Issue: "API calls failing with 404"
**Solution**: Check if backend is running on port 4000. Verify API base URL in `apiService.js`

### Issue: "Tokens not storing in localStorage"
**Solution**: Check browser console for errors. Ensure login is successful before checking storage.

### Issue: "Blank page after login"
**Solution**: Check browser console for errors. Ensure backend returns proper user object with role field.

---

## 📦 Dependencies

```json
{
  "react": "^19.2.0",           // UI framework
  "react-dom": "^19.2.0",       // React DOM
  "react-router-dom": "^6.20.0", // Client-side routing
  "axios": "^1.6.0"              // HTTP client with interceptors
}
```

---

## 🔐 Security Notes

1. **Tokens in localStorage**: Consider adding httpOnly cookie support for production
2. **CORS**: Backend should have proper CORS configuration
3. **HTTPS**: Use HTTPS in production
4. **Token Expiry**: Access tokens expire in 1 hour, refresh tokens in 7 days
5. **Password**: Never expose passwords in console or network logs

---

## 📞 Support

For issues or questions:
1. Check browser console for errors (F12)
2. Check network tab to see API responses
3. Verify backend is running
4. Check JWT tokens in localStorage
5. Review error messages in auth pages

---

## 🎓 Learning Resources

The codebase demonstrates:
- React functional components with hooks
- Context API for state management
- React Router for client-side routing
- Axios interceptors for HTTP requests
- Protected routes with role-based access
- Error handling best practices
- Responsive CSS design
- Component composition patterns

---

**Happy coding! 🚀**
