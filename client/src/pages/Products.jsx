import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

export default function Products() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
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
      } catch {
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = ['All', ...new Set(products.map(p => p.category))];
  const filtered = selectedCategory === 'All' ? products : products.filter(p => p.category === selectedCategory);

  const handleAdd = (productId) => setCart(prev => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  const handleRemove = (productId) => setCart(prev => {
    const next = { ...prev };
    if (next[productId] > 1) next[productId] -= 1;
    else delete next[productId];
    return next;
  });

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = products.reduce((total, p) => total + (p.price * (cart[p._id] || 0)), 0);

  const handlePlaceOrder = async () => {
    const items = Object.entries(cart).map(([productId, quantity]) => ({ productId, quantity }));
    if (!items.length) return;

    const result = await Swal.fire({
      title: 'Confirm Order',
      html: `<div style="text-align:left">
        <p style="color:#5E5E5E;margin-bottom:0.75rem">${cartCount} item${cartCount !== 1 ? 's' : ''} · <strong style="color:#363636">Rs. ${cartTotal.toLocaleString()}</strong></p>
        <p style="font-size:0.875rem;color:#878787">Rewards will be credited to your wallet within 24 hours.</p>
      </div>`,
      icon: 'shopping_cart',
      showCancelButton: true,
      confirmButtonColor: '#1a73e8',
      cancelButtonColor: '#878787',
      confirmButtonText: '🛒 Place Order',
      cancelButtonText: 'Review Cart',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setOrdering(true);
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items })
      });

      if (res.ok) {
        await fetchUser(token);
        Toast.fire({ icon: 'success', title: 'Order placed successfully! 🎉' });
        navigate('/');
      } else {
        const data = await res.json();
        Toast.fire({ icon: 'error', title: data.message || 'Failed to place order' });
      }
    } catch {
      Toast.fire({ icon: 'error', title: 'Could not connect to server' });
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="container"><div className="empty-state"><div className="empty-icon">⏳</div><p>Loading products...</p></div></div>;
  if (error) return <div className="container"><div style={{ color: '#c62828', padding: '1rem' }}>⚠️ {error}</div></div>;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Shop Products</h2>
          <p className="text-muted">{filtered.length} products available</p>
        </div>

        {cartCount > 0 && (
          <div className="cart-bar" style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#fff', border: '1.5px solid #1a73e8', borderRadius: '10px', padding: '0.75rem 1.25rem' }}>
            <div>
              <div style={{ fontWeight: 600, color: '#363636' }}>🛒 {cartCount} item{cartCount !== 1 ? 's' : ''} in cart</div>
              <div style={{ color: '#1a73e8', fontWeight: 700, fontSize: '1.05rem' }}>Rs. {cartTotal.toLocaleString()}</div>
            </div>
            <button onClick={handlePlaceOrder} className="btn btn-primary" style={{ width: 'auto', padding: '0.6rem 1.5rem' }} disabled={ordering}>
              {ordering ? 'Placing...' : 'Place Order →'}
            </button>
          </div>
        )}
      </div>

      <div className="category-filter" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '0.4rem 1rem', borderRadius: '999px', border: '1.5px solid',
              borderColor: selectedCategory === cat ? '#1a73e8' : '#D3D3D3',
              background: selectedCategory === cat ? '#e8f0fe' : '#fff',
              color: selectedCategory === cat ? '#1a73e8' : '#5E5E5E',
              fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s', whiteSpace: 'nowrap'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
        {filtered.map(product => (
          <div key={product._id} className="card" style={{ display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
          >
            <div style={{ background: '#f5f5f5', borderRadius: '6px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', fontSize: '2.5rem' }}>
              {product.category === 'Electronics' ? '📱' : product.category === 'Clothing' ? '👕' : product.category === 'Books' ? '📚' : '🛍'}
            </div>
            <div style={{ marginBottom: 'auto' }}>
              <span className="tag" style={{ marginBottom: '0.5rem' }}>{product.category}</span>
              <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.95rem', color: '#363636' }}>{product.name}</h3>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#363636', margin: '0.4rem 0' }}>Rs. {product.price.toLocaleString()}</div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                {product.stock > 10 ? '✅ In Stock' : product.stock > 0 ? `⚠️ Only ${product.stock} left` : '❌ Out of Stock'}
              </div>
            </div>
            <div style={{ marginTop: '0.85rem' }}>
              {cart[product._id] ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <button onClick={() => handleRemove(product._id)} style={{ width: '34px', height: '34px', border: '1.5px solid #D3D3D3', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '1.1rem', fontFamily: 'inherit', flexShrink: 0 }}>−</button>
                  <span style={{ fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>{cart[product._id]}</span>
                  <button onClick={() => handleAdd(product._id)} style={{ width: '34px', height: '34px', border: '1.5px solid #1a73e8', borderRadius: '6px', background: '#e8f0fe', color: '#1a73e8', cursor: 'pointer', fontSize: '1.1rem', fontFamily: 'inherit', flexShrink: 0 }} disabled={cart[product._id] >= product.stock}>+</button>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}>Rs. {(product.price * cart[product._id]).toLocaleString()}</span>
                </div>
              ) : (
                <button onClick={() => handleAdd(product._id)} className="btn btn-primary" disabled={product.stock === 0}>
                  {product.stock === 0 ? 'Out of Stock' : '+ Add to Cart'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
