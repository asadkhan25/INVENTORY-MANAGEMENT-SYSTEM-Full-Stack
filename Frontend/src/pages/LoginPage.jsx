import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { demoAPI } from '../services/apiService';
import '../styles/AuthPages.css';

const FALLBACK_ROLES = [
  {
    role: 'admin',
    title: 'Admin Role',
    email: 'admin@inventorydemo.com',
    password: 'Admin@123',
    badge: 'Full Control',
    features: [
      'View Users, Products & Orders KPIs',
      'Create, Edit & Delete Inventory Products',
      'Manage User Accounts & Roles',
      'Update Live Order Fulfillment Status',
    ],
  },
  {
    role: 'user',
    title: 'Customer / User Role',
    email: 'user@inventorydemo.com',
    password: 'User@123',
    badge: 'Storefront & Orders',
    features: [
      'Browse Live Product Catalog & Stock',
      'Place Orders with Real-Time Stock Deduction',
      'Track Order Statuses (Pending → Delivered)',
      'Generate & Download Itemized Invoices',
    ],
  },
];

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [error, setError] = useState('');
  const [demoAccounts, setDemoAccounts] = useState(FALLBACK_ROLES);
  const { login, demoLogin, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    demoAPI
      .getAccounts()
      .then((res) => {
        if (mounted && Array.isArray(res.data?.accounts) && res.data.accounts.length > 0) {
          setDemoAccounts(
            FALLBACK_ROLES.map((fallback) => {
              const remote = res.data.accounts.find((a) => a.role === fallback.role);
              return remote ? { ...fallback, ...remote } : fallback;
            })
          );
        }
      })
      .catch(() => {
        // Keep fallback metadata if backend is warming up
      });
    return () => {
      mounted = false;
    };
  }, []);

  const redirectByRole = (role) => {
    if (role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (result.success) {
      redirectByRole(result.user.role);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleDemoLaunch = async (role) => {
    setError('');
    setDemoLoadingRole(role);
    const result = await demoLogin(role);
    if (result.success) {
      redirectByRole(result.user.role);
    } else {
      setError(result.error);
    }
    setDemoLoadingRole(null);
  };

  const handlePrefill = (acct) => {
    setEmail(acct.email);
    setPassword(acct.password);
    setError('');
  };

  return (
    <div className="auth-container demo-portal-container">
      <div className="demo-portal-grid">
        {/* Portfolio Demo Showcase Panel */}
        <section className="demo-showcase-card">
          <div className="demo-pill">✨ Live Full-Stack Portfolio Demo</div>
          <h1>Inventory Management System</h1>
          <p className="demo-subtitle">
            Explore every role instantly with real PostgreSQL persistence, JWT authentication
            with refresh-token rotation, and live stock &amp; order workflows.
          </p>

          {isAuthenticated && user && (
            <div className="active-session-banner">
              <span>
                Currently signed in as <strong>{user.name}</strong> ({user.role.toUpperCase()})
              </span>
              <button
                type="button"
                className="resume-btn"
                onClick={() => redirectByRole(user.role)}
              >
                Open {user.role === 'admin' ? 'Admin' : 'User'} Dashboard →
              </button>
            </div>
          )}

          <div className="role-cards-grid">
            {demoAccounts.map((acct) => (
              <div key={acct.role} className={`role-demo-card role-${acct.role}`}>
                <div className="role-card-header">
                  <span className="role-icon">{acct.role === 'admin' ? '🛡️' : '👤'}</span>
                  <div>
                    <h3>{acct.title}</h3>
                    <span className="role-badge-pill">{acct.badge}</span>
                  </div>
                </div>

                <ul className="role-features">
                  {acct.features.map((feat, idx) => (
                    <li key={idx}>✓ {feat}</li>
                  ))}
                </ul>

                <div className="role-credentials">
                  <div><span>Email:</span> <code>{acct.email}</code></div>
                  <div><span>Password:</span> <code>{acct.password}</code></div>
                </div>

                <div className="role-card-actions">
                  <button
                    type="button"
                    className="launch-role-btn"
                    disabled={demoLoadingRole !== null || loading}
                    onClick={() => handleDemoLaunch(acct.role)}
                  >
                    {demoLoadingRole === acct.role
                      ? 'Launching...'
                      : `Enter as ${acct.role === 'admin' ? 'Admin' : 'User'} →`}
                  </button>
                  <button
                    type="button"
                    className="prefill-btn"
                    disabled={demoLoadingRole !== null || loading}
                    onClick={() => handlePrefill(acct)}
                  >
                    Fill Form
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="tech-stack-strip">
            <span>React 19</span>
            <span>Express 5</span>
            <span>PostgreSQL</span>
            <span>JWT + Refresh Tokens</span>
            <span>Vercel Services</span>
          </div>
        </section>

        {/* Standard Login Box */}
        <section className="auth-box login-card">
          <h2>Sign In</h2>
          <p className="login-subtext">Use demo credentials or your own registered account</p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@inventorydemo.com"
                required
                disabled={loading || demoLoadingRole !== null}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                disabled={loading || demoLoadingRole !== null}
              />
            </div>

            <button
              type="submit"
              disabled={loading || demoLoadingRole !== null}
              className="submit-btn"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="auth-link">
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
