import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { productAPI, orderAPI, invoiceAPI } from '../services/apiService';
import '../styles/Dashboard.css';

const UserDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [activeTab, setActiveTab] = useState('products');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [isOrdering, setIsOrdering] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);

  const showToast = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [productsRes, ordersRes] = await Promise.all([
        productAPI.getAll(),
        orderAPI.getMyOrders(),
      ]);

      setProducts(productsRes.data.products || []);
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const handleReset = () => {
      fetchData();
      showToast('success', 'Demo dataset restored to initial state.');
    };
    window.addEventListener('demo-data-reset', handleReset);
    return () => window.removeEventListener('demo-data-reset', handleReset);
  }, [fetchData]);

  const handleOrderClick = (product) => {
    if (product.stock > 0) {
      setSelectedProduct(product);
      setOrderQuantity(1);
      setShowOrderModal(true);
    } else {
      showToast('error', 'This product is currently out of stock.');
    }
  };

  const handlePlaceOrder = async () => {
    const qty = parseInt(orderQuantity, 10);
    if (!selectedProduct || Number.isNaN(qty) || qty < 1) {
      showToast('error', 'Please select a valid quantity.');
      return;
    }

    setIsOrdering(true);
    try {
      await orderAPI.create({
        items: [
          {
            product_id: selectedProduct.id,
            quantity: qty,
          },
        ],
      });

      showToast('success', 'Order placed successfully!');
      setShowOrderModal(false);
      setSelectedProduct(null);
      setOrderQuantity(1);

      await fetchData();
      setActiveTab('orders');
    } catch (err) {
      showToast('error', err.response?.data?.error || err.message || 'Error placing order');
    } finally {
      setIsOrdering(false);
    }
  };

  const handleGenerateInvoice = async () => {
    setIsLoadingInvoice(true);
    try {
      const response = await invoiceAPI.getMyInvoice();
      setInvoiceData(response.data.data);
      setShowInvoiceModal(true);
    } catch (err) {
      showToast('error', err.response?.data?.error || err.message || 'Error generating invoice');
    } finally {
      setIsLoadingInvoice(false);
    }
  };

  const handleDownloadInvoicePDF = async () => {
    setIsLoadingInvoice(true);
    try {
      const response = await invoiceAPI.downloadInvoice();
      const element = document.createElement('a');
      const file = new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });
      element.href = URL.createObjectURL(file);
      element.download = `invoice-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showToast('success', 'Invoice downloaded successfully.');
    } catch (err) {
      showToast('error', err.response?.data?.error || err.message || 'Error downloading invoice');
    } finally {
      setIsLoadingInvoice(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar title="User Dashboard" />
        <div className="loading-container">Loading dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Navbar title="User Dashboard" />
      <div className="dashboard-container">
        <div className="dashboard-content">
          <h2>Welcome to Your Dashboard</h2>

          {error && <div className="error-message">{error}</div>}
          {notice && (
            <div className={`notice-banner ${notice.type}`}>
              <span>{notice.text}</span>
              <button type="button" className="notice-close" onClick={() => setNotice(null)}>
                ×
              </button>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button
              className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              📦 Products ({products.length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              🛒 My Orders ({orders.length})
            </button>
          </div>

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="tab-content">
              <h3>Available Products</h3>
              {products.length === 0 ? (
                <p className="no-data">No products available</p>
              ) : (
                <div className="products-grid">
                  {products.map((product) => (
                    <div key={product.id} className="product-card">
                      <div className="product-image">
                        {product.image_path ? (
                          <img
                            src={product.image_path}
                            alt={product.name}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              if (e.target.nextSibling) {
                                e.target.nextSibling.style.display = 'flex';
                              }
                            }}
                          />
                        ) : null}
                        <div
                          className="no-image"
                          style={{
                            display: product.image_path ? 'none' : 'flex',
                            fontSize: '60px',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          📦
                        </div>
                      </div>
                      <div className="product-info">
                        <h4>{product.name}</h4>
                        <p className="product-desc">{product.description}</p>
                        <div className="product-meta">
                          <span className="price-badge">
                            Rs. {parseFloat(product.price).toLocaleString()}
                          </span>
                          <span className="stock-badge">
                            Stock: {product.stock ?? product.quantity}
                          </span>
                        </div>
                        <div className="product-actions">
                          <button
                            className="order-btn"
                            onClick={() => handleOrderClick(product)}
                            disabled={product.stock === 0}
                          >
                            {product.stock > 0 ? 'Order Now' : 'Out of Stock'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="tab-content">
              <div className="orders-header">
                <h3>Your Orders</h3>
                {orders.length > 0 && (
                  <button
                    className="invoice-btn"
                    onClick={handleGenerateInvoice}
                    disabled={isLoadingInvoice}
                  >
                    {isLoadingInvoice ? '⏳ Loading...' : '📄 View Invoice'}
                  </button>
                )}
              </div>
              {orders.length === 0 ? (
                <p className="no-data">You haven't placed any orders yet</p>
              ) : (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order.id} className="order-card">
                      <div className="order-header">
                        <span className="order-id">Order #{order.id}</span>
                        <span className={`order-status status-${order.status || 'pending'}`}>
                          {order.status || 'pending'}
                        </span>
                      </div>
                      <div className="order-details">
                        <p>
                          <strong>Total Amount:</strong> Rs.{' '}
                          {parseFloat(order.total_price || order.total_amount || 0).toLocaleString()}
                        </p>
                        <p>
                          <strong>Order Date:</strong>{' '}
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                        <p>
                          <strong>Status:</strong> {order.status || 'Pending'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Order Modal */}
        {showOrderModal && selectedProduct && (
          <div className="modal-overlay" onClick={() => setShowOrderModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Place Order</h2>
                <button className="modal-close" onClick={() => setShowOrderModal(false)}>
                  ✕
                </button>
              </div>

              <div className="order-modal-body">
                <div className="product-summary">
                  {selectedProduct.image_path ? (
                    <img src={selectedProduct.image_path} alt={selectedProduct.name} />
                  ) : (
                    <div className="order-product-placeholder">📦</div>
                  )}
                  <div>
                    <h3>{selectedProduct.name}</h3>
                    <p>Price: Rs. {parseFloat(selectedProduct.price).toLocaleString()}</p>
                    <p>Available Stock: {selectedProduct.stock}</p>
                  </div>
                </div>

                <div className="quantity-section">
                  <label>Quantity:</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedProduct.stock}
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(e.target.value)}
                  />
                  <p className="total-price">
                    Total: Rs.{' '}
                    {(parseFloat(selectedProduct.price) * (parseInt(orderQuantity, 10) || 0)).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowOrderModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="submit-btn"
                  onClick={handlePlaceOrder}
                  disabled={isOrdering}
                >
                  {isOrdering ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Modal */}
        {showInvoiceModal && invoiceData && (
          <div className="modal-overlay" onClick={() => setShowInvoiceModal(false)}>
            <div className="invoice-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>📄 Invoice</h2>
                <button className="modal-close" onClick={() => setShowInvoiceModal(false)}>
                  ✕
                </button>
              </div>

              <div className="invoice-modal-body">
                <div className="invoice-header">
                  <h3>Invoice #{invoiceData.invoice_number}</h3>
                  <p>
                    <strong>Invoice Date:</strong> {invoiceData.invoice_date}
                  </p>
                </div>

                <div className="invoice-user-details">
                  <h4>Customer Details</h4>
                  <p>
                    <strong>Name:</strong> {invoiceData.user.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {invoiceData.user.email}
                  </p>
                  <p>
                    <strong>Role:</strong> {invoiceData.user.role}
                  </p>
                </div>

                <div className="invoice-orders">
                  <h4>Order Summary</h4>
                  {invoiceData.orders && invoiceData.orders.length > 0 ? (
                    <div className="orders-table">
                      {invoiceData.orders.map((order) => (
                        <div key={order.order_id} className="invoice-order-item">
                          <div className="order-info-header">
                            <span>
                              <strong>Order #{order.order_id}</strong>
                            </span>
                            <span className={`order-status status-${order.status}`}>
                              {order.status}
                            </span>
                            <span>
                              <strong>{order.order_date}</strong>
                            </span>
                          </div>

                          {order.items && order.items.length > 0 && (
                            <div className="order-items-table">
                              <div className="items-header">
                                <span>Product Name</span>
                                <span>Quantity</span>
                                <span>Price</span>
                                <span>Subtotal</span>
                              </div>
                              {order.items.map((item, idx) => (
                                <div key={idx} className="item-row">
                                  <span>{item.product_name}</span>
                                  <span>{item.quantity}</span>
                                  <span>Rs. {item.price}</span>
                                  <span>Rs. {(item.quantity * item.price).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="order-total">
                            <strong>Total: Rs. {order.total_price}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No orders found</p>
                  )}
                </div>

                {invoiceData.summary && (
                  <div className="invoice-summary">
                    <h4>Summary</h4>
                    <p>
                      <strong>Total Orders:</strong> {invoiceData.summary.total_orders}
                    </p>
                    <p className="grand-total">
                      <strong>Grand Total:</strong> Rs. {invoiceData.summary.total_amount}{' '}
                      {invoiceData.summary.currency}
                    </p>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowInvoiceModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="submit-btn"
                  onClick={handleDownloadInvoicePDF}
                  disabled={isLoadingInvoice}
                >
                  {isLoadingInvoice ? '⏳ Downloading...' : '⬇️ Download as JSON'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UserDashboard;
