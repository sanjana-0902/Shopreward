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

  if (loading) return (
    <div className="container">
      <div className="empty-state"><div className="empty-icon">⏳</div><p>Loading your orders...</p></div>
    </div>
  );

  const tierConfig = {
    SILVER: { color: '#5E5E5E', bg: '#f5f5f5', border: '#D3D3D3', icon: '🥈', label: 'Silver Member' },
    GOLD:   { color: '#b8860b', bg: '#fffbf0', border: '#f0d080', icon: '🥇', label: 'Gold Member'   },
    PLATINUM:{ color: '#1a73e8', bg: '#f0f6ff', border: '#bdd5fb', icon: '💎', label: 'Platinum Member'},
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #D3D3D3', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>My Orders</h2>
          <p className="text-muted">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
        </div>

        {(() => {
          const t = tierConfig[user.tier] || tierConfig.SILVER;
          return (
            <div style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: '12px', padding: '0.85rem 1.1rem', minWidth: '160px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '1.1rem' }}>{t.icon}</span>
              <div>
                <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: t.color, fontWeight: 700, lineHeight: 1 }}>Membership</div>
                <div style={{ fontWeight: 800, color: t.color, fontSize: '1rem', lineHeight: 1.2 }}>{t.label}</div>
              </div>
            </div>
          );
        })()}
      </div>

      {orders.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">🛒</div>
          <h3>No orders yet</h3>
          <p>Start shopping and earn cashback rewards!</p>
          <button onClick={() => navigate('/products')} className="btn btn-primary" style={{ width: 'auto', marginTop: '1rem', padding: '0.65rem 2rem' }}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order._id} className="order-card" onClick={() => navigate(`/order/${order._id}`)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '44px', height: '44px', background: '#f5f5f5', border: '1px solid #D3D3D3', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>
                  📦
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#363636' }}>Order #{order._id.slice(-6).toUpperCase()}</div>
                  <div className="text-muted">{order.items.length} item{order.items.length !== 1 ? 's' : ''} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#363636' }}>Rs. {order.totalAmount.toLocaleString()}</div>
                </div>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
                <span style={{ color: '#D3D3D3' }}>›</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
