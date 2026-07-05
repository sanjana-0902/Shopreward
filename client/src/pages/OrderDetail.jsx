import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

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
          setOrder(await res.json());
        } else {
          setError('Order not found');
        }
      } catch {
        setError('Failed to fetch order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, token]);

  const handleCancel = async () => {
    const result = await Swal.fire({
      title: 'Cancel this order?',
      html: `<p style="color:#5E5E5E">This will <strong>void all pending rewards</strong> for this order and return the items to stock.</p>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#c62828',
      cancelButtonColor: '#878787',
      confirmButtonText: 'Yes, Cancel Order',
      cancelButtonText: 'Keep Order',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
        Toast.fire({ icon: 'info', title: 'Order cancelled successfully' });
      } else {
        Toast.fire({ icon: 'error', title: 'Failed to cancel order' });
      }
    } catch {
      Toast.fire({ icon: 'error', title: 'Error cancelling order' });
    }
  };

  if (loading) return <div className="container"><div className="empty-state"><div className="empty-icon">⏳</div><p>Loading order...</p></div></div>;
  if (error) return <div className="container"><div style={{ color: '#c62828', padding: '1rem' }}>⚠️ {error}</div></div>;
  if (!order) return null;

  const statusIcon = { PENDING: '⏳', CONFIRMED: '✅', CANCELLED: '❌' };

  return (
    <div className="container" style={{ maxWidth: '760px' }}>
      <button onClick={() => navigate('/')} className="breadcrumb">← Back to My Orders</button>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="order-detail-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>
              {statusIcon[order.status]} Order #{order._id.slice(-6).toUpperCase()}
            </h2>
            <p className="text-muted">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <span className={`status-badge status-${order.status.toLowerCase()}`} style={{ fontSize: '0.8rem', padding: '0.3rem 1rem', flexShrink: 0 }}>
            {order.status}
          </span>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#5E5E5E', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Items</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {order.items.map((item, i) => (
            <div key={i} className="order-item-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#fafafa', borderRadius: '8px', border: '1px solid #D3D3D3' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '44px', height: '44px', background: '#f0f0f0', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                  {item.category === 'Electronics' ? '📱' : item.category === 'Clothing' ? '👕' : '📦'}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#363636' }}>{item.productId?.name || 'Product'}</div>
                  <div className="text-muted">
                    <span className="tag" style={{ marginRight: '0.5rem' }}>{item.category}</span>
                    Qty: {item.quantity}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, color: '#363636' }}>Rs. {(item.priceAtPurchase * item.quantity).toLocaleString()}</div>
                <div className="text-muted">Rs. {item.priceAtPurchase.toLocaleString()} each</div>
              </div>
            </div>
          ))}
        </div>
        <div className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: '#363636' }}>Order Total</span>
          <span style={{ fontWeight: 800, fontSize: '1.25rem', color: '#363636' }}>Rs. {order.totalAmount.toLocaleString()}</span>
        </div>
      </div>

      {order.status === 'PENDING' && (
        <div className="card" style={{ background: '#fff8e1', border: '1px solid #ffcc80' }}>
          <div className="cancel-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, color: '#e65100' }}>⏳ Order is being processed</div>
              <p className="text-muted">You can cancel this order while it is still pending.</p>
            </div>
            <button onClick={handleCancel} className="btn btn-danger-outline" style={{ width: 'auto', padding: '0.6rem 1.25rem', flexShrink: 0 }}>
              Cancel Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
