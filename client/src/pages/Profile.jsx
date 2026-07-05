import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>My Profile</h2>
      
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Account Details</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Name</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{user.name}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Email</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{user.email}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Tier</div>
            <span className="status-badge" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary)', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
              {user.tier}
            </span>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Lifetime Spend</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>Rs. {user.lifetimeSpend}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Available Wallet Balance</div>
            <div style={{ fontWeight: 600, fontSize: '1.125rem', color: 'var(--success)' }}>Rs. {user.walletBalance}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>My Referral Code</div>
            <div style={{ fontWeight: 700, letterSpacing: '2px', background: 'rgba(255,255,255,0.1)', padding: '0.25rem 0.5rem', borderRadius: '4px', display: 'inline-block' }}>
              {user.referralCode}
            </div>
          </div>
        </div>
      </div>

      {user.referredBy && (
        <div className="glass-panel" style={{ marginBottom: '2rem', background: 'rgba(16, 185, 129, 0.05)' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--success)' }}>Referred By</h3>
          <p style={{ margin: 0 }}>
            You were invited by <strong>{user.referredBy.name}</strong> ({user.referredBy.email}).
          </p>
        </div>
      )}

      <div className="glass-panel">
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--secondary)' }}>Users You Referred</h3>
        
        {!user.referredUsers || user.referredUsers.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>You haven't referred anyone yet. Share your referral code!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {user.referredUsers.map(refUser => (
              <div key={refUser._id} style={{ padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{refUser.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{refUser.email}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>Joined: {new Date(refUser.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {refUser.hasPlacedFirstOrder ? (
                    <span className="status-badge status-confirmed">Qualifying Order Placed (Bonus Paid)</span>
                  ) : refUser.isReferralDisqualified ? (
                    <span className="status-badge status-cancelled">Disqualified (First order under Rs.300)</span>
                  ) : (
                    <span className="status-badge status-pending">Pending Qualifying Order</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
