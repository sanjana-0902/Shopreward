import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">ShopReward</Link>
      
      <div className="nav-links">
        {user ? (
          <>
            <div className="wallet-badge">
              <span>💳</span>
              <span>Rs. {user.walletBalance || 0}</span>
            </div>
            <Link to="/products" className="nav-link">Shop</Link>
            <Link to="/" className="nav-link">Orders</Link>
            <Link to="/profile" className="nav-link">Profile</Link>
            <button onClick={logout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="nav-link">Login</Link>
        )}
      </div>
    </nav>
  );
}
