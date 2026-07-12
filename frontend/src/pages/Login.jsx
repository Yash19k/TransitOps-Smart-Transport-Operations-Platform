import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../stores/authStore';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('dispatcher@transitops.in');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState('Dispatcher'); // Cosmetic only as per wireframe
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        setError('❌ Invalid credentials.');
      } else {
        setError('❌ Failed to connect to server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row items-center justify-center p-6 gap-12 font-sans text-slate-100">
      {/* Left side brand intro */}
      <div className="flex flex-col space-y-6 max-w-lg text-center md:text-left">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tight text-emerald-400">TransitOps</h1>
          <p className="text-xl text-slate-400 font-medium mt-2">Smart Transport Operations Platform</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <p className="text-sm font-semibold tracking-wider text-slate-400 uppercase">One login, four roles:</p>
          <ul className="grid grid-cols-2 gap-3 text-sm text-slate-300">
            <li className="flex items-center space-x-2 bg-slate-950 p-3 rounded-lg border border-slate-800/50">
              <span className="h-2 w-2 rounded-full bg-blue-500"></span>
              <span>Fleet Manager</span>
            </li>
            <li className="flex items-center space-x-2 bg-slate-950 p-3 rounded-lg border border-slate-800/50">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>Dispatcher</span>
            </li>
            <li className="flex items-center space-x-2 bg-slate-950 p-3 rounded-lg border border-slate-800/50">
              <span className="h-2 w-2 rounded-full bg-amber-500"></span>
              <span>Safety Officer</span>
            </li>
            <li className="flex items-center space-x-2 bg-slate-950 p-3 rounded-lg border border-slate-800/50">
              <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
              <span>Financial Analyst</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">Sign in to your account</h2>
          <p className="text-slate-400 text-sm">Enter your credentials to continue</p>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-500/50 text-red-200 text-sm p-4 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold tracking-wider text-slate-400 uppercase mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm transition outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-slate-400 uppercase mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm transition outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-slate-400 uppercase mb-2">Role (RBAC)</label>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm transition outline-none appearance-none"
              >
                <option value="Fleet Manager">Fleet Manager</option>
                <option value="Dispatcher">Dispatcher</option>
                <option value="Safety Officer">Safety Officer</option>
                <option value="Financial Analyst">Financial Analyst</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500">
                ▾
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm pt-2">
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0 focus:ring-offset-0"
              />
              <span className="text-slate-300">Remember me</span>
            </label>
            <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-emerald-400 hover:text-emerald-300 transition">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 disabled:bg-emerald-800 text-slate-950 font-bold py-3 rounded-xl transition shadow-lg shadow-emerald-500/10 mt-6 cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
