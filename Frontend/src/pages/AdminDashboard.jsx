import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { userAPI, productAPI, orderAPI } from '../services/apiService';
import '../styles/Dashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
  });
  
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  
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

  // Fetch all data
  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        userAPI.getAll(),
        productAPI.getAll(),
        orderAPI.getAll(),
      ]);

      setUsers(usersRes.data.users || []);
      setProducts(productsRes.data.products || []);
      setOrders(ordersRes.data.orders || []);

      setStats({
        totalUsers: usersRes.data.users?.length || 0,
        totalProducts: productsRes.data.products?.length || 0,
        totalOrders: ordersRes.data.orders?.length || 0,
      });
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Product handlers
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        name: productFormData.name,
        description: productFormData.description,
        price: productFormData.price,
        stock: productFormData.stock,
        image_url: productFormData.image_url && productFormData.image_url.trim() !== '' ? productFormData.image_url : null
      };
      
      console.log('Submitting product:', { ...dataToSend, imageSizeKB: dataToSend.image_url ? (dataToSend.image_url.length / 1024).toFixed(2) : 'null' });
      
      if (editingProduct) {
        await productAPI.update(editingProduct.id, dataToSend);
        alert('Product updated successfully! ✅');
      } else {
        await productAPI.create(dataToSend);
        alert('Product created successfully! ✅');
      }
      setShowProductModal(false);
      setEditingProduct(null);
      setProductFormData({ name: '', description: '', price: '', stock: '', image_url: '' });
      fetchAllData();
    } catch (err) {
      console.error('Full error:', err.response?.data || err.message);
      alert('Error saving product! ❌\n\n' + (err.response?.data?.error || err.message));
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      description: product.description,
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
        alert('User updated successfully! ✅');
      } else {
        // For creating new user, use auth register endpoint
        alert('New users can register themselves through the register page');
        setShowUserModal(false);
      }
      setShowUserModal(false);
      setEditingUser(null);
      setUserFormData({ name: '', email: '', role: 'user' });
      fetchAllData();
    } catch (err) {
      alert('Error saving user! ❌');
      console.error(err);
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

  // Delete handlers
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure? This user will be deleted!')) {
      return;
    }

    try {
      setDeleting(userId);
      await userAPI.delete(userId);
      setUsers(users.filter(u => u.id !== userId));
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
      alert('User deleted successfully! ✅');
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Error deleting user! ❌');
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure? This product will be deleted!')) {
      return;
    }

    try {
      setDeleting(productId);
      await productAPI.delete(productId);
      setProducts(products.filter(p => p.id !== productId));
      setStats(prev => ({ ...prev, totalProducts: prev.totalProducts - 1 }));
      alert('Product deleted successfully! ✅');
    } catch (err) {
      console.error('Error deleting product:', err);
      alert('Error deleting product! ❌');
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure? This order will be deleted!')) {
      return;
    }

    try {
      setDeleting(orderId);
      await orderAPI.delete(orderId);
      setOrders(orders.filter(o => o.id !== orderId));
      setStats(prev => ({ ...prev, totalOrders: prev.totalOrders - 1 }));
      alert('Order deleted successfully! ✅');
    } catch (err) {
      console.error('Error deleting order:', err);
      alert('Error deleting order! ❌');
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

          {/* Stats Overview */}
          <div className="stats-grid">
            <div className="stat-card users-card" onClick={() => setActiveTab('users')}>
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>Total Users</h3>
                <p className="stat-number">{stats.totalUsers}</p>
              </div>
            </div>

            <div className="stat-card products-card" onClick={() => setActiveTab('products')}>
              <div className="stat-icon">📦</div>
              <div className="stat-content">
                <h3>Total Products</h3>
                <p className="stat-number">{stats.totalProducts}</p>
              </div>
            </div>

            <div className="stat-card orders-card" onClick={() => setActiveTab('orders')}>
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
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Users ({stats.totalUsers})
            </button>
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
          </div>

          {/* Users List */}
          {activeTab === 'users' && (
            <div className="list-section">
              <div className="section-header">
                <h3>Users List ({users.length})</h3>
                <button className="add-btn" onClick={() => {
                  setEditingUser(null);
                  setUserFormData({ name: '', email: '', role: 'user' });
                  setShowUserModal(true);
                }}>
                  ➕ Add User
                </button>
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
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>#{user.id}</td>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td><span className={`role-badge ${user.role}`}>{user.role}</span></td>
                          <td>{new Date(user.created_at).toLocaleDateString()}</td>
                          <td className="action-cell">
                            <button 
                              className="edit-btn"
                              onClick={() => handleEditUser(user)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={deleting === user.id}
                            >
                              {deleting === user.id ? 'Deleting...' : '❌ Delete'}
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
                <button className="add-btn" onClick={() => {
                  setEditingProduct(null);
                  setProductFormData({ name: '', description: '', price: '', stock: '', image_url: '' });
                  setShowProductModal(true);
                }}>
                  ➕ Add Product
                </button>
              </div>
              {products.length === 0 ? (
                <p className="no-data">No products found</p>
              ) : (
                <div className="products-grid">
                  {products.map(product => (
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
                        <p className="product-desc">{product.description?.substring(0, 50) || 'No description'}...</p>
                        <div className="product-meta">
                          <div className="meta-item">
                            <span className="label">Price:</span>
                            <span className="value">Rs. {parseFloat(product.price).toFixed(2)}</span>
                          </div>
                          <div className="meta-item">
                            <span className="label">Stock:</span>
                            <span className={`value ${product.stock > 5 ? 'stock-high' : product.stock > 0 ? 'stock-low' : 'stock-out'}`}>
                              {product.stock}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="label">ID:</span>
                            <span className="value">#{product.id}</span>
                          </div>
                        </div>
                        <div className="product-actions">
                          <button 
                            className="edit-btn"
                            onClick={() => handleEditProduct(product)}
                          >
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
                        <th>Order Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>#{order.user_id}</td>
                          <td>Rs. {parseFloat(order.total_price).toFixed(2)}</td>
                          <td><span className={`status-badge ${order.status}`}>{order.status}</span></td>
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
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="modal-close" onClick={() => setShowProductModal(false)}>✕</button>
            </div>
            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  value={productFormData.name}
                  onChange={e => setProductFormData({...productFormData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={productFormData.description}
                  onChange={e => setProductFormData({...productFormData, description: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productFormData.price}
                    onChange={e => setProductFormData({...productFormData, price: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    value={productFormData.stock}
                    onChange={e => setProductFormData({...productFormData, stock: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                
                {/* Image URL Input */}
                <div className="image-input-group">
                  <input
                    type="text"
                    placeholder="Or paste image URL from internet..."
                    value={productFormData.image_url && productFormData.image_url.startsWith('http') ? productFormData.image_url : ''}
                    onChange={(e) => {
                      const url = e.target.value;
                      setProductFormData({...productFormData, image_url: url});
                    }}
                  />
                </div>

                {/* Divider */}
                <div className="image-divider">
                  <span>OR</span>
                </div>

                {/* File Upload */}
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
                          setProductFormData({...productFormData, image_url: event.target.result});
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <label htmlFor="product-image" className="file-label">
                    📸 Choose Image from Computer
                  </label>
                </div>

                {/* Image Preview */}
                {productFormData.image_url && (
                  <div className="image-preview">
                    <img src={productFormData.image_url} alt="Preview" onError={(e) => {
                      e.target.src = '📷';
                      e.target.style.fontSize = '60px';
                      e.target.style.display = 'flex';
                      e.target.style.alignItems = 'center';
                      e.target.style.justifyContent = 'center';
                    }} />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowProductModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn">{editingProduct ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
              <button className="modal-close" onClick={() => setShowUserModal(false)}>✕</button>
            </div>
            <form onSubmit={handleUserSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={userFormData.name}
                  onChange={e => setUserFormData({...userFormData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={userFormData.email}
                  onChange={e => setUserFormData({...userFormData, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select
                  value={userFormData.role}
                  onChange={e => setUserFormData({...userFormData, role: e.target.value})}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowUserModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn">{editingUser ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
