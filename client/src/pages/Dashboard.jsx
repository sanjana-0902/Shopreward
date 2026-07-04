import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { api, refreshUser } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const fetchProducts = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  const fetchOrders = async () => {
    const res = await api.get('/orders');
    setOrders(res.data);
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find(item => item.productId === product._id);
      if (exists) {
        return prev.map(item => item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product._id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;
    try {
      await api.post('/orders', { items: cart });
      setMessage('Order placed successfully!');
      setCart([]);
      fetchOrders();
      refreshUser();
      fetchProducts(); // refresh stock
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Order failed');
    }
  };

  return (
    <div>
      {message && <div style={{ padding: '1rem', background: '#d4edda', color: '#155724', marginBottom: '1rem', borderRadius: '4px' }}>{message}</div>}
      
      <div style={{ display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 2 }}>
          <h2>Products</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {products.map(p => (
              <div key={p._id} className="card">
                <h3>{p.name}</h3>
                <p>Category: {p.category}</p>
                <p>Price: Rs. {p.price}</p>
                <p>Stock: {p.stock}</p>
                <button className="btn" onClick={() => addToCart(p)} disabled={p.stock === 0}>
                  {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <h2>Cart</h2>
            {cart.length === 0 ? <p>Cart is empty</p> : (
              <>
                {cart.map(item => (
                  <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>{item.name} x {item.quantity}</span>
                    <span>Rs. {item.price * item.quantity}</span>
                  </div>
                ))}
                <hr />
                <strong>Total: Rs. {cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</strong>
                <button className="btn" style={{ width: '100%', marginTop: '1rem' }} onClick={placeOrder}>Place Order</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h2>My Orders</h2>
        {orders.length === 0 ? <p>No orders yet.</p> : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ccc' }}>
                <th>Order ID</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.5rem 0' }}>{order._id}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>Rs. {order.totalAmount}</td>
                  <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                  <td><Link to={`/order/${order._id}`}>View Details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
