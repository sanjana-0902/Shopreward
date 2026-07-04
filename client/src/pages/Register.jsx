import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Register() {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password, referralCode);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
      <h2>Register</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Name" required value={name} onChange={(e)=>setName(e.target.value)} />
        <input type="email" placeholder="Email" required value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input type="password" placeholder="Password" required value={password} onChange={(e)=>setPassword(e.target.value)} />
        <input type="text" placeholder="Referral Code (Optional)" value={referralCode} onChange={(e)=>setReferralCode(e.target.value)} />
        <button className="btn" style={{ width: '100%' }}>Register</button>
      </form>
    </div>
  );
}
