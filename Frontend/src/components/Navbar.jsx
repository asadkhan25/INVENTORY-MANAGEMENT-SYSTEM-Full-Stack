import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { demoAPI } from '../services/apiService';
import '../styles/Navbar.css';

const Navbar = ({ title = 'Inventory Management System' }) => {
  const { user, logout, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [switchingRole, setSwitchingRole] = useState(null);
  const [resetting, setResetting] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSwitchRole = async (targetRole) => {
    if (user?.role === targetRole) return;
    setSwitchingRole(targetRole);
    const result = await demoLogin(targetRole);
    setSwitchingRole(null);
    if (result.success) {
      navigate(targetRole === 'admin' ? '/admin/dashboard' : '/dashboard');
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await demoAPI.resetDemo();
      // Re-authenticate current role cleanly so tokens match reset users table
      const targetRole = user?.role === 'admin' ? 'admin' : 'user';
      await demoLogin(targetRole);
      window.dispatchEvent(new CustomEvent('demo-data-reset'));
    } catch (err) {
      console.error('Reset failed:', err);
    } finally {
      setResetting(false);
    }
  };

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <h1>{title}</h1>
          </div>

          <div className="nav-right">
            {user && (
              <>
                <div className="user-info">
                  <span className="user-name">{user.name || user.email}</span>
                  <span className="user-role">{user.role.toUpperCase()}</span>
                </div>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {user && (
        <div className="demo-switcher-bar">
          <div className="demo-switcher-inner">
            <span className="demo-bar-label">
              ✨ Portfolio Demo Switcher — Active: <strong>{user.role.toUpperCase()}</strong>
            </span>
            <div className="demo-bar-actions">
              <button
                type="button"
                className={`switch-role-btn ${user.role === 'admin' ? 'active' : ''}`}
                disabled={user.role === 'admin' || switchingRole !== null}
                onClick={() => handleSwitchRole('admin')}
              >
                {switchingRole === 'admin' ? 'Switching...' : '🛡️ Admin View'}
              </button>
              <button
                type="button"
                className={`switch-role-btn ${user.role === 'user' ? 'active' : ''}`}
                disabled={user.role === 'user' || switchingRole !== null}
                onClick={() => handleSwitchRole('user')}
              >
                {switchingRole === 'user' ? 'Switching...' : '👤 User View'}
              </button>
              <button
                type="button"
                className="reset-demo-btn"
                disabled={resetting}
                onClick={handleResetDemo}
                title="Restore sample products, users, and orders"
              >
                {resetting ? 'Resetting...' : '🔄 Reset Demo Data'}
              </button>
              <button
                type="button"
                className="hub-link-btn"
                onClick={() => navigate('/demo')}
              >
                🏠 Role Hub
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
