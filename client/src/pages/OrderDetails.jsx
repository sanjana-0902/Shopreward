import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function OrderDetails() {
  const { id } = useParams();
  const { api, refreshUser } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const cancelOrder = async () => {
    try {
      await api.patch(`/orders/${id}/cancel`);
      fetchOrder();
      refreshUser();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="card">
      <Link to="/" style={{ textDecoration: 'none', color: '#2196f3', marginBottom: '1rem', display: 'inline-block' }}>&larr; Back to Dashboard</Link>
      <h2>Order #{order._id}</h2>
      <p><strong>Status: </strong> <span className={`badge badge-${order.status}`}>{order.status}</span></p>
      <p><strong>Date: </strong> {new Date(order.createdAt).toLocaleString()}</p>
      <p><strong>Total Amount: </strong> Rs. {order.totalAmount}</p>

      {order.status === 'PENDING' && (
        <button className="btn" style={{ background: '#f44336', marginTop: '1rem' }} onClick={cancelOrder}>Cancel Order</button>
      )}

      <h3 style={{ marginTop: '2rem' }}>Items</h3>
      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #ccc' }}>
            <th>Product</th>
            <th>Category</th>
            <th>Price at Purchase</th>
            <th>Quantity</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '0.5rem 0' }}>{item.productId?.name || 'Unknown Product'}</td>
              <td>{item.category}</td>
              <td>Rs. {item.priceAtPurchase}</td>
              <td>{item.quantity}</td>
              <td>Rs. {item.priceAtPurchase * item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
