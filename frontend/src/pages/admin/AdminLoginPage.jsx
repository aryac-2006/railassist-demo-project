import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const unauthorized = searchParams.get('unauthorized') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(
    unauthorized ? 'Administrator credentials are required to access the Admin Portal.' : ''
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        logout();
        setError('Access denied. This account has Passenger privileges only.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-white p-7 shadow-elevated">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-navy-900">Admin Portal Login</h1>
            <p className="text-xs text-slate-500">RailAssist Station Operations Console</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="label-text">Administrator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@railassist.in"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-navy w-full">
            <Lock className="h-4 w-4" />
            {loading ? 'Verifying...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Demo Admin Account</span>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@railassist.in');
                setPassword('Admin@123');
              }}
              className="font-semibold text-rail-600 hover:underline"
            >
              Auto-fill
            </button>
          </div>
          <p className="mt-1 font-mono text-[11px] text-navy-900">
            admin@railassist.in / Admin@123
          </p>
        </div>

        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Passenger Website
        </Link>
      </div>
    </div>
  );
}
