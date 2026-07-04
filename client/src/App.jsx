import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import OrderDetails from './pages/OrderDetails';
import './index.css';

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  return (
    <nav style={{ padding: '1rem', background: '#333', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.2rem' }}>ShopReward</Link>
      <div>
        {user ? (
          <>
            <span style={{ marginRight: '1rem', color: '#4caf50', fontWeight: 'bold' }}>Wallet: Rs. {user.walletBalance || 0}</span>
            <span style={{ marginRight: '1rem', background: '#555', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{user.tier}</span>
            <button onClick={logout} style={{ background: '#f44336', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#fff', marginRight: '1rem', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{ color: '#fff', textDecoration: 'none' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Navbar />
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          <Route path="/order/:id" element={user ? <OrderDetails /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
