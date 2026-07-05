import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMenuOpen(false);
    const result = await Swal.fire({
      title: 'Logging out?',
      text: 'Are you sure you want to sign out?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#c62828',
      cancelButtonColor: '#878787',
      confirmButtonText: 'Yes, Logout',
      cancelButtonText: 'Stay',
      borderRadius: '12px',
    });
    if (result.isConfirmed) {
      logout();
      navigate('/login');
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Logged out successfully',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
      });
    }
  };

  const navLinkStyle = (path) => ({
    textDecoration: 'none',
    padding: '0.3rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: 500,
    color: isActive(path) ? '#1a73e8' : '#5E5E5E',
    background: isActive(path) ? '#e8f0fe' : 'transparent',
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  });

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ background: '#1a73e8', padding: '0.3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.78rem', fontWeight: 500, letterSpacing: '0.02em' }}>
          🎉 Earn up to <strong>10% cashback</strong> on every order · Refer friends & earn Rs. 100
        </p>
      </div>

      <nav style={{ background: '#fff', borderBottom: '1px solid #D3D3D3', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', height: '60px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>

          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', flexShrink: 0 }}>
            <span style={{ fontSize: '1.4rem' }}>🛍</span>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a73e8', letterSpacing: '-0.03em', lineHeight: 1 }}>ShopReward</span>
          </Link>

          <div style={{ height: '28px', width: '1px', background: '#D3D3D3', flexShrink: 0 }} />

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1 }}>
              <Link to="/products" style={navLinkStyle('/products')} className="desktop-only">Shop</Link>
              <Link to="/" style={navLinkStyle('/')} className="desktop-only">My Orders</Link>
            </div>
          )}

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2e7d32', padding: '0.35rem 0.85rem', borderRadius: '999px', fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }} className="desktop-only">
                  <span>💰</span>
                  <span>Rs. {(user.walletBalance || 0).toLocaleString()}</span>
                </div>

                <div style={{ position: 'relative' }} ref={dropdownRef} className="avatar-btn">
                  <button
                    onClick={() => setDropdownOpen(v => !v)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: '1.5px solid #D3D3D3', borderRadius: '999px', padding: '0.3rem 0.75rem 0.3rem 0.3rem', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#1a73e8'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = dropdownOpen ? '#1a73e8' : '#D3D3D3'}
                  >
                    <div style={{ width: '30px', height: '30px', background: '#1a73e8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: '#fff', flexShrink: 0 }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#363636', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} className="desktop-only">
                      {user.name?.split(' ')[0]}
                    </span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#878787" strokeWidth="2.5" style={{ flexShrink: 0, transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {dropdownOpen && (
                    <div style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, background: '#fff', border: '1px solid #D3D3D3', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: '220px', overflow: 'hidden', animation: 'fadeIn 0.15s ease' }}>
                      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '40px', height: '40px', background: '#1a73e8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: '#fff', flexShrink: 0 }}>
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#363636', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                            <div style={{ fontSize: '0.78rem', color: '#878787', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                          </div>
                        </div>
                        <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#e8f5e9', border: '1px solid #a5d6a7', padding: '0.35rem 0.75rem', borderRadius: '6px' }}>
                          <span style={{ fontSize: '0.8rem' }}>💰</span>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2e7d32' }}>Wallet: Rs. {(user.walletBalance || 0).toLocaleString()}</span>
                          <span style={{ marginLeft: 'auto', fontSize: '0.72rem', background: '#2e7d32', color: '#fff', borderRadius: '999px', padding: '0.1rem 0.5rem', fontWeight: 700 }}>{user.tier}</span>
                        </div>
                      </div>

                      <div style={{ padding: '0.5rem' }}>
                        {[
                          { to: '/products', icon: '🛍', label: 'Shop Now' },
                          { to: '/', icon: '📦', label: 'My Orders' },
                          { to: '/profile', icon: '👤', label: 'My Profile' },
                        ].map(item => (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setDropdownOpen(false)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '8px', textDecoration: 'none', color: isActive(item.to) ? '#1a73e8' : '#363636', background: isActive(item.to) ? '#e8f0fe' : 'transparent', fontSize: '0.875rem', fontWeight: 500, transition: 'background 0.15s' }}
                            onMouseEnter={e => { if (!isActive(item.to)) e.currentTarget.style.background = '#f5f5f5'; }}
                            onMouseLeave={e => { if (!isActive(item.to)) e.currentTarget.style.background = 'transparent'; }}
                          >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                          </Link>
                        ))}

                        <div style={{ height: '1px', background: '#f0f0f0', margin: '0.4rem 0' }} />

                        <button
                          onClick={handleLogout}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontSize: '0.875rem', fontWeight: 600, fontFamily: 'inherit', width: '100%', transition: 'background 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#ffebee'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <span>🚪</span>
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  className={`hamburger${menuOpen ? ' open' : ''}`}
                  onClick={() => setMenuOpen(v => !v)}
                  aria-label="Toggle menu"
                >
                  <span /><span /><span />
                </button>
              </>
            ) : (
              <Link to="/login" style={{ textDecoration: 'none', background: '#1a73e8', color: '#fff', padding: '0.5rem 1.1rem', borderRadius: '6px', fontSize: '0.875rem', fontWeight: 600 }}>
                Login / Register
              </Link>
            )}
          </div>
        </div>

        {user && menuOpen && (
          <div style={{ borderTop: '1px solid #D3D3D3', background: '#fff', padding: '0.5rem 1rem 1rem' }}>
            <div style={{ padding: '0.75rem', background: '#fafafa', borderRadius: '8px', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '36px', height: '36px', background: '#1a73e8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#363636' }}>{user.name}</div>
                <div style={{ fontSize: '0.78rem', color: '#878787' }}>💰 Wallet: Rs. {(user.walletBalance || 0).toLocaleString()} · <span style={{ color: '#1a73e8', fontWeight: 600 }}>{user.tier}</span></div>
              </div>
            </div>

            {[
              { to: '/products', icon: '🛍', label: 'Shop' },
              { to: '/', icon: '📦', label: 'My Orders' },
              { to: '/profile', icon: '👤', label: 'Profile' },
            ].map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0.5rem', textDecoration: 'none', color: isActive(item.to) ? '#1a73e8' : '#363636', fontWeight: 500, fontSize: '0.95rem', borderBottom: '1px solid #f5f5f5' }}
              >
                <span>{item.icon}</span><span>{item.label}</span>
              </Link>
            ))}
            <button
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontWeight: 600, fontFamily: 'inherit', fontSize: '0.95rem', width: '100%' }}
            >
              <span>🚪</span><span>Logout</span>
            </button>
          </div>
        )}
      </nav>

      <style>{`
        @media (min-width: 768px) {
          .desktop-only { display: flex !important; }
          .hamburger { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-only { display: none !important; }
          .avatar-btn { display: none !important; }
        }
      `}</style>
    </header>
  );
}
