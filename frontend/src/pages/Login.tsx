import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'pharmacy') navigate('/seller');
      else if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'pharmacist') navigate('/pharmacist');
      else navigate('/dashboard');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-ink text-center mb-1">Welcome back</h1>
        <p className="text-xs text-jumia-muted text-center mb-6">
          Sign in as a shopper or pharmacy seller
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-[#B91C1C] text-xs font-medium">{error}</p>}
          <button className="btn-primary w-full uppercase tracking-wide text-xs py-3" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-5 pt-4 border-t border-mist space-y-2 text-center text-xs text-ink/70">
          <p>
            Don't have an account? <Link to="/register" className="text-clove font-semibold hover:underline">Create one</Link>
          </p>
          <p>
            Own a pharmacy? <Link to="/sell" className="text-clove font-semibold hover:underline">Sell on PharmaCare →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
