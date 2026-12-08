import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { userAPI, productAPI, orderAPI } from '../services/apiService';
import '../styles/Dashboard.css';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
  });

  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  const [productFormData, setProductFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image_url: ''
  });

  const [userFormData, setUserFormData] = useState({
    name: '',
    email: '',
    role: 'user'
  });

  const showToast = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [usersRes, productsRes, ordersRes] = await Promise.all([
        userAPI.getAll(),
        productAPI.getAll(),
        orderAPI.getAll(),
      ]);

      const fetchedUsers = usersRes.data.users || [];
      const fetchedProducts = productsRes.data.products || [];
      const fetchedOrders = ordersRes.data.orders || [];

      setUsers(fetchedUsers);
      setProducts(fetchedProducts);
      setOrders(fetchedOrders);

      setStats({
        totalUsers: fetchedUsers.length,
        totalProducts: fetchedProducts.length,
        totalOrders: fetchedOrders.length,
      });
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    const handleReset = () => {
      fetchAllData();
      showToast('success', 'Demo dataset restored to initial state.');
    };
    window.addEventListener('demo-data-reset', handleReset);
    return () => window.removeEventListener('demo-data-reset', handleReset);
  }, [fetchAllData]);

  // Product handlers
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        name: productFormData.name,
        description: productFormData.description,
        price: productFormData.price,
        stock: productFormData.stock,
        image_url:
          productFormData.image_url && productFormData.image_url.trim() !== ''
            ? productFormData.image_url
            : null
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.id, dataToSend);
        showToast('success', 'Product updated successfully.');
      } else {
        await productAPI.create(dataToSend);
        showToast('success', 'Product created successfully.');
      }
      setShowProductModal(false);
      setEditingProduct(null);
      setProductFormData({ name: '', description: '', price: '', stock: '', image_url: '' });
      fetchAllData();
    } catch (err) {
      showToast('error', err.response?.data?.error || err.message || 'Error saving product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      image_url: product.image_path || ''
    });
    setShowProductModal(true);
  };

  // User handlers
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await userAPI.update(editingUser.id, userFormData);
        showToast('success', 'User updated successfully.');
      } else {
        showToast('error', 'New users can self-register through the Register page.');
        setShowUserModal(false);
        return;
      }
      setShowUserModal(false);
      setEditingUser(null);
      setUserFormData({ name: '', email: '', role: 'user' });
      fetchAllData();
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Error saving user');
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserFormData({
      name: user.name,
      email: user.email,
      role: user.role
    });
    setShowUserModal(true);
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      showToast('success', `Order #${orderId} updated to "${newStatus}".`);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Delete handlers
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure? This user will be deleted!')) return;
    try {
      setDeleting(userId);
      await userAPI.delete(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setStats((prev) => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
      showToast('success', 'User deleted successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Error deleting user');
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure? This product will be deleted!')) return;
    try {
      setDeleting(productId);
      await productAPI.delete(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setStats((prev) => ({ ...prev, totalProducts: prev.totalProducts - 1 }));
      showToast('success', 'Product deleted successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Error deleting product');
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure? This order will be deleted!')) return;
    try {
      setDeleting(orderId);
      await orderAPI.delete(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setStats((prev) => ({ ...prev, totalOrders: prev.totalOrders - 1 }));
      showToast('success', 'Order deleted successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Error deleting order');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar title="Admin Dashboard" />
        <div className="loading-container">Loading dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Navbar title="Admin Dashboard" />
      <div className="dashboard-container">
        <div className="dashboard-content">
          <h2>Admin Dashboard</h2>

          {error && <div className="error-message">{error}</div>}
          {notice && (
            <div className={`notice-banner ${notice.type}`}>
              <span>{notice.text}</span>
              <button type="button" className="notice-close" onClick={() => setNotice(null)}>
                ×
              </button>
            </div>
          )}

          {/* Stats Overview */}
          <div className="stats-grid">
            <div className="stat-card users-card" onClick={() => setActiveTab('users')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>Total Users</h3>
                <p className="stat-number">{stats.totalUsers}</p>
              </div>
            </div>

            <div className="stat-card products-card" onClick={() => setActiveTab('products')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">📦</div>
              <div className="stat-content">
                <h3>Total Products</h3>
                <p className="stat-number">{stats.totalProducts}</p>
              </div>
            </div>

            <div className="stat-card orders-card" onClick={() => setActiveTab('orders')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">🛒</div>
              <div className="stat-content">
                <h3>Total Orders</h3>
                <p className="stat-number">{stats.totalOrders}</p>
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="admin-tabs">
            <button
              className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              📦 Products ({stats.totalProducts})
            </button>
            <button
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              🛒 Orders ({stats.totalOrders})
            </button>
            <button
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Users ({stats.totalUsers})
            </button>
          </div>

          {/* Users List */}
          {activeTab === 'users' && (
            <div className="list-section">
              <div className="section-header">
                <h3>Users List ({users.length})</h3>
              </div>
              {users.length === 0 ? (
                <p className="no-data">No users found</p>
              ) : (
                <div className="list-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Join Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`role-badge ${u.role}`}>{u.role}</span>
                          </td>
                          <td>{new Date(u.created_at).toLocaleDateString()}</td>
                          <td className="action-cell">
                            <button className="edit-btn" onClick={() => handleEditUser(u)}>
                              ✏️ Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteUser(u.id)}
                              disabled={deleting === u.id}
                            >
                              {deleting === u.id ? 'Deleting...' : '❌ Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Products List */}
          {activeTab === 'products' && (
            <div className="list-section">
              <div className="section-header">
                <h3>Products List ({products.length})</h3>
                <button
                  className="add-btn"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductFormData({ name: '', description: '', price: '', stock: '', image_url: '' });
                    setShowProductModal(true);
                  }}
                >
                  ➕ Add Product
                </button>
              </div>
              {products.length === 0 ? (
                <p className="no-data">No products found</p>
              ) : (
                <div className="products-grid">
                  {products.map((product) => (
                    <div key={product.id} className="product-card">
                      <div className="product-image">
                        {product.image_path ? (
                          <img src={product.image_path} alt={product.name} />
                        ) : (
                          <div className="no-image">📦</div>
                        )}
                      </div>
                      <div className="product-info">
                        <h4>{product.name}</h4>
                        <p className="product-desc">
                          {product.description ? product.description : 'No description provided'}
                        </p>
                        <div className="product-meta">
                          <div className="meta-item">
                            <span className="label">Price:</span>
                            <span className="value">Rs. {parseFloat(product.price).toLocaleString()}</span>
                          </div>
                          <div className="meta-item">
                            <span className="label">Stock:</span>
                            <span
                              className={`value ${
                                product.stock > 5
                                  ? 'stock-high'
                                  : product.stock > 0
                                  ? 'stock-low'
                                  : 'stock-out'
                              }`}
                            >
                              {product.stock}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="label">ID:</span>
                            <span className="value">#{product.id}</span>
                          </div>
                        </div>
                        <div className="product-actions">
                          <button className="edit-btn" onClick={() => handleEditProduct(product)}>
                            ✏️ Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteProduct(product.id)}
                            disabled={deleting === product.id}
                          >
                            {deleting === product.id ? '⏳' : '❌'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders List */}
          {activeTab === 'orders' && (
            <div className="list-section">
              <h3>Orders List ({orders.length})</h3>
              {orders.length === 0 ? (
                <p className="no-data">No orders found</p>
              ) : (
                <div className="list-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>User ID</th>
                        <th>Total Amount</th>
                        <th>Status</th>
                        <th>Update Status</th>
                        <th>Order Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>#{order.user_id}</td>
                          <td>Rs. {parseFloat(order.total_price).toLocaleString()}</td>
                          <td>
                            <span className={`status-badge ${order.status}`}>{order.status}</span>
                          </td>
                          <td>
                            <select
                              className="status-select"
                              value={order.status}
                              disabled={updatingOrderId === order.id}
                              onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            >
                              {ORDER_STATUSES.map((statusOpt) => (
                                <option key={statusOpt} value={statusOpt}>
                                  {statusOpt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>{new Date(order.created_at).toLocaleDateString()}</td>
                          <td className="action-cell">
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteOrder(order.id)}
                              disabled={deleting === order.id}
                            >
                              {deleting === order.id ? 'Deleting...' : '❌ Delete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="modal-close" onClick={() => setShowProductModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  value={productFormData.name}
                  onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={productFormData.description}
                  onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={productFormData.price}
                    onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    min="0"
                    value={productFormData.stock}
                    onChange={(e) => setProductFormData({ ...productFormData, stock: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <div className="image-input-group">
                  <input
                    type="text"
                    placeholder="Paste image URL from internet..."
                    value={
                      productFormData.image_url && productFormData.image_url.startsWith('http')
                        ? productFormData.image_url
                        : ''
                    }
                    onChange={(e) => {
                      setProductFormData({ ...productFormData, image_url: e.target.value });
                    }}
                  />
                </div>
                <div className="image-divider">
                  <span>OR</span>
                </div>
                <div className="image-upload-wrapper">
                  <input
                    type="file"
                    id="product-image"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setProductFormData({ ...productFormData, image_url: event.target.result });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <label htmlFor="product-image" className="file-label">
                    📸 Choose Image from Computer
                  </label>
                </div>
                {productFormData.image_url && (
                  <div className="image-preview">
                    <img src={productFormData.image_url} alt="Preview" />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowProductModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
              <button className="modal-close" onClick={() => setShowUserModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleUserSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={userFormData.name}
                  onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={userFormData.email}
                  onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select
                  value={userFormData.role}
                  onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowUserModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingUser ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
