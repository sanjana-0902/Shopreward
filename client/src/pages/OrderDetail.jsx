import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        } else {
          setError('Order not found');
        }
      } catch (err) {
        setError('Failed to fetch order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, token]);

  const handleCancel = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      }
    } catch (err) {
      alert('Failed to cancel order');
    }
  };

  if (loading) return <div>Loading order...</div>;
  if (error) return <div style={{ color: 'var(--danger)' }}>{error}</div>;
  if (!order) return null;

  return (
    <div>
      <button 
        onClick={() => navigate('/')} 
        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        ← Back to Orders
      </button>

      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Order Details</h2>
            <div style={{ color: 'var(--text-muted)' }}>ID: {order._id}</div>
            <div style={{ color: 'var(--text-muted)' }}>Placed on: {new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`status-badge status-${order.status.toLowerCase()}`} style={{ display: 'inline-block', marginBottom: '1rem' }}>
              {order.status}
            </span>
            {order.status === 'PENDING' && (
              <div>
                <button onClick={handleCancel} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.5rem 1rem', width: 'auto' }}>
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        </div>

        <h3 style={{ marginBottom: '1rem' }}>Items</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {order.items.map((item, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{item.productId?.name || 'Unknown Product'}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Category: {item.category}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Qty: {item.quantity}</div>
              </div>
              <div style={{ fontWeight: 600 }}>
                Rs. {item.priceAtPurchase * item.quantity}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
          <h3 style={{ margin: 0 }}>Total Amount</h3>
          <h3 style={{ margin: 0, color: 'var(--primary)' }}>Rs. {order.totalAmount}</h3>
        </div>
      </div>
    </div>
  );
}
