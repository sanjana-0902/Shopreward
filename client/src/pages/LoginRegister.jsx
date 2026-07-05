import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginRegister() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', referralCode: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        login(data, data.token);
        navigate('/');
      } else {
        setError(data.message || 'Something went wrong');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🛍</div>
          <h2 style={{ fontSize: '1.6rem' }}>{isLogin ? 'Welcome back!' : 'Create your account'}</h2>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>
            {isLogin ? 'Sign in to continue shopping' : 'Start earning rewards today'}
          </p>
        </div>

        <div className="card" style={{ padding: '1.75rem' }}>
          {error && (
            <div style={{ background: '#ffebee', border: '1px solid #ef9a9a', color: '#c62828', borderRadius: '6px', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
              ⚠️ {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" name="name" className="input-field" placeholder="John Doe" required onChange={handleChange} />
              </div>
            )}
            <div className="input-group">
              <label>Email Address</label>
              <input type="email" name="email" className="input-field" placeholder="you@example.com" required onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" name="password" className="input-field" placeholder="••••••••" required onChange={handleChange} />
            </div>
            {!isLogin && (
              <div className="input-group">
                <label>Referral Code <span className="text-muted">(Optional)</span></label>
                <input type="text" name="referralCode" className="input-field" placeholder="Enter a friend's code" onChange={handleChange} />
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', color: '#5E5E5E', fontSize: '0.9rem' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', fontSize: 'inherit' }}
          >
            {isLogin ? 'Register for free' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
