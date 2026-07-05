import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (loading) return <div>Loading orders...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Orders</h2>
        <div style={{ color: 'var(--text-muted)' }}>Tier: <strong style={{ color: 'var(--secondary)' }}>{user.tier}</strong></div>
      </div>
      
      {orders.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', marginTop: '2rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order._id} className="order-card" onClick={() => navigate(`/order/${order._id}`)}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Order #{order._id.substring(order._id.length - 6)}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  {new Date(order.createdAt).toLocaleDateString()} • Rs. {order.totalAmount}
                </div>
              </div>
              <div>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
