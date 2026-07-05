import { useAuth } from '../context/AuthContext';

const tierMeta = {
  SILVER: { label: 'Silver', color: '#878787', bg: '#f5f5f5', icon: '🥈', cashback: '5%', note: 'Spend Rs. 5,000+ to upgrade to Gold' },
  GOLD: { label: 'Gold', color: '#b8860b', bg: '#fff8e1', icon: '🥇', cashback: '7.5%', note: 'Spend Rs. 20,000+ to upgrade to Platinum' },
  PLATINUM: { label: 'Platinum', color: '#1a73e8', bg: '#e8f0fe', icon: '💎', cashback: '10%', note: 'You are at the highest tier!' },
};

export default function Profile() {
  const { user } = useAuth();

  if (!user) return <div className="container"><div className="empty-state"><div className="empty-icon">⏳</div><p>Loading...</p></div></div>;

  const tier = tierMeta[user.tier] || tierMeta.SILVER;

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>My Profile</h2>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ width: '56px', height: '56px', background: '#e8f0fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: '#1a73e8', flexShrink: 0 }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#363636' }}>{user.name}</div>
            <div className="text-muted">{user.email}</div>
          </div>
        </div>

        <div className="profile-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{ background: '#fafafa', border: '1px solid #D3D3D3', borderRadius: '8px', padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>Wallet Balance</div>
            <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#2e7d32' }}>Rs. {user.walletBalance || 0}</div>
          </div>
          <div style={{ background: '#fafafa', border: '1px solid #D3D3D3', borderRadius: '8px', padding: '1rem' }}>
            <div className="text-muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>Lifetime Spend</div>
            <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#363636' }}>Rs. {(user.lifetimeSpend || 0).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem', background: tier.bg, border: `1px solid ${tier.color}30` }}>
        <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: tier.color, fontWeight: 600, marginBottom: '0.25rem' }}>Membership Tier</div>
        <div style={{ fontWeight: 800, fontSize: '1.4rem', color: tier.color, marginBottom: '0.25rem' }}>{tier.icon} {tier.label}</div>
        <div style={{ color: '#5E5E5E', fontSize: '0.875rem' }}>Cashback rate: <strong>{tier.cashback}</strong> · {tier.note}</div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ color: '#5E5E5E', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Your Referral Code</h3>
        <div className="referral-row" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '0.15em', background: '#f5f5f5', border: '1.5px dashed #D3D3D3', padding: '0.6rem 1rem', borderRadius: '8px', color: '#363636', flex: 1 }}>
            {user.referralCode}
          </div>
          <button
            onClick={() => { navigator.clipboard.writeText(user.referralCode); alert('Copied to clipboard!'); }}
            style={{ border: '1.5px solid #D3D3D3', background: '#fff', borderRadius: '6px', padding: '0.5rem 1rem', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, color: '#5E5E5E', transition: 'all 0.15s', flexShrink: 0, width: 'auto' }}
          >
            📋 Copy
          </button>
        </div>
        <p className="text-muted" style={{ marginTop: '0.75rem', fontSize: '0.82rem' }}>
          Share this code with friends. When they place their first order of Rs. 300+, you earn Rs. 100 and they earn Rs. 50!
        </p>
      </div>

      {user.referredBy && (
        <div className="card" style={{ marginBottom: '1rem', background: '#e8f5e9', border: '1px solid #a5d6a7' }}>
          <h3 style={{ color: '#2e7d32', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Referred By</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ width: '40px', height: '40px', background: '#c8e6c9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#2e7d32', flexShrink: 0 }}>
              {user.referredBy.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: '#363636' }}>{user.referredBy.name}</div>
              <div className="text-muted">{user.referredBy.email}</div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ color: '#5E5E5E', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
          People You Referred ({user.referredUsers?.length || 0})
        </h3>
        {!user.referredUsers || user.referredUsers.length === 0 ? (
          <div className="empty-state" style={{ padding: '1.5rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
            <p className="text-muted">No referrals yet. Share your code and start earning!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {user.referredUsers.map(ref => (
              <div key={ref._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem', background: '#fafafa', borderRadius: '8px', border: '1px solid #D3D3D3', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '36px', height: '36px', background: '#e8f0fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#1a73e8', fontSize: '0.9rem', flexShrink: 0 }}>
                    {ref.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#363636', fontSize: '0.9rem' }}>{ref.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>{ref.email} · Joined {new Date(ref.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  {ref.hasPlacedFirstOrder ? (
                    <span className="status-badge status-confirmed">Bonus Paid ✓</span>
                  ) : ref.isReferralDisqualified ? (
                    <span className="status-badge status-cancelled">Disqualified</span>
                  ) : (
                    <span className="status-badge status-pending">Pending Order</span>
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
