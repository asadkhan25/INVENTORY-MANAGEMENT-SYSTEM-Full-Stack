# 🎯 Inventory Management System

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

> **A production-ready Inventory Management System featuring secure JWT authentication, comprehensive Admin/User dashboards, and persistent PostgreSQL storage.**

---

## 🚀 Key Features

### 🔐 Advanced Authentication
- **Secure Login/Register**: JWT-based authentication with bcrypt password hashing.
- **Auto Token Refresh**: Silent token refreshing to keep users logged in without checking.
- **Role-Based Access Control (RBAC)**: Distinct interfaces and permissions for **Admins** and **Users**.

### 📊 Powerful Dashboards
- **Admin Dashboard**: Visual statistics for Users, Products, and Orders. Quick actions for management.
- **User Dashboard**: Browse products, view prices, and track order statuses (Delivered, Shipped, Pending).

### 💻 Modern UI/UX
- **Responsive Design**: Fully optimized for desktop, tablet, and mobile.
- **Professional Aesthetics**: Gradient themes, smooth transitions, and intuitive navigation.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React 18 + Vite | Fast, component-based UI |
| **Styling** | CSS3 / Tailwind | Modern responsive styling |
| **Backend** | Node.js + Express | Scalable RESTful API |
| **Database** | PostgreSQL | Robust relational data storage |
| **Auth** | JWT + bcryptjs | Secure state management |

---

## 🏁 Quick Start

**Prerequisites:**
- Node.js installed
- PostgreSQL installed and running

### 1. Backend Setup
```bash
cd Backend
npm install
npm start
# Runs on http://localhost:4000
```

### 2. Frontend Setup
```bash
cd Frontend
npm install
npm run dev
# Runs on http://localhost:5174
```

### 3. Open Application
Visit **`http://localhost:5174`** in your browser.

---

## 👥 Demo Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | `admin@example.com` | *(Your Configured Password)* | Full System Control |
| **User** | `user@example.com` | *(Your Configured Password)* | View Products & Orders |

---

## 📂 Project Structure

```bash
InventoryManagementSystem/
├── Backend/          # Node.js API & Database Logic
│   ├── src/
│   │   ├── controllers/  # Route Handlers
│   │   ├── routes/       # API Endpoints
│   │   ├── services/     # Business Logic (Auth)
│   │   └── db/           # Database Connection
│
├── Frontend/         # React Application
│   ├── src/
│   │   ├── pages/        # Dashboard & Auth Pages
│   │   ├── components/   # Reusable UI Elements
│   │   └── context/      # Auth State Management
│
└── PRO_DOCS/         # Comprehensive Documentation
```

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login & receive tokens
- `POST /api/auth/refresh-token` - Refresh access token

### Resources (Protected)
- `GET /api/users` - List all users (Admin only)
- `GET /api/products` - List available inventory
- `GET /api/orders` - View order history

---

## ✨ Status

```
✅ Backend API      : Online
✅ Database         : Connected
✅ Frontend UI      : Active
✅ Authentication   : Secure
```

---

*Built for the Software Development Trainee Program.*
