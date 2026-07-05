import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, fetchUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        } else {
          setError('Failed to fetch products');
        }
      } catch (err) {
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (productId) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  };

  const handleRemoveFromCart = (productId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[productId] > 1) {
        newCart[productId] -= 1;
      } else {
        delete newCart[productId];
      }
      return newCart;
    });
  };

  const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = products.reduce((total, p) => total + (p.price * (cart[p._id] || 0)), 0);

  const handlePlaceOrder = async () => {
    const items = Object.entries(cart).map(([productId, quantity]) => ({
      productId,
      quantity
    }));

    if (items.length === 0) return;

    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ items })
      });

      if (res.ok) {
        await fetchUser(token); // Refresh wallet balance and tier
        navigate('/'); // Redirect to orders
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to place order');
      }
    } catch (err) {
      alert('Error placing order');
    }
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div style={{ color: 'var(--danger)' }}>{error}</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Shop Products</h2>
        
        {cartItemsCount > 0 && (
          <div className="glass-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(99, 102, 241, 0.1)' }}>
            <div>
              <div style={{ fontWeight: 600 }}>Cart: {cartItemsCount} items</div>
              <div style={{ color: 'var(--primary)', fontWeight: 700 }}>Total: Rs. {cartTotal}</div>
            </div>
            <button onClick={handlePlaceOrder} className="btn btn-primary" style={{ width: 'auto' }}>
              Place Order
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {products.map(product => (
          <div key={product._id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ marginBottom: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.125rem' }}>{product.name}</h3>
                <span className="status-badge" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                  {product.category}
                </span>
              </div>
              <h2 style={{ color: 'var(--primary)', margin: '0 0 1rem 0' }}>Rs. {product.price}</h2>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                In Stock: {product.stock}
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {cart[product._id] ? (
                <>
                  <button onClick={() => handleRemoveFromCart(product._id)} className="btn" style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem', width: '40px' }}>-</button>
                  <span style={{ fontWeight: 600, width: '30px', textAlign: 'center' }}>{cart[product._id]}</span>
                  <button onClick={() => handleAddToCart(product._id)} className="btn" style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem', width: '40px' }} disabled={cart[product._id] >= product.stock}>+</button>
                </>
              ) : (
                <button onClick={() => handleAddToCart(product._id)} className="btn btn-primary" disabled={product.stock === 0}>
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
