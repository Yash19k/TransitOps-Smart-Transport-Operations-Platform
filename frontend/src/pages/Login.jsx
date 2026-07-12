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
    <div className="min-h-screen flex flex-col md:flex-row font-sans text-slate-800" style={{ background: 'linear-gradient(135deg, #E5F4FF, #F3FAFF)' }}>
      {/* Left side brand intro (Visual Panel) */}
      <div className="hidden md:flex flex-col justify-between p-12 w-1/2 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #2494FF, #0878E8)' }}>
        {/* Soft Radial Glow Effect */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(circle at 30% 30%, rgba(221, 241, 255, 0.25) 0%, transparent 60%)'
        }} />
        
        {/* Top Header */}
        <div className="relative z-10 flex items-center space-x-2">
          <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center text-blue-600 text-base font-black shadow-md">T</div>
          <span className="text-xl font-bold tracking-tight text-white">TransitOps</span>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 my-auto max-w-md space-y-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
            Smart Transport & Fleet Operations Platform
          </h1>
          <p className="text-blue-100 text-base leading-relaxed">
            One platform to manage your fleet, drivers, trips, and operational performance. Seamlessly schedule dispatch pipelines, track servicing events, and monitor real-time business health.
          </p>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 space-y-3.5 shadow-xl mt-8">
            <p className="text-xs font-bold tracking-wider text-blue-100 uppercase">Interactive Roles Included:</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-white">
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 p-2.5 rounded-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                <span>Fleet Manager</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 p-2.5 rounded-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                <span>Dispatcher</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 p-2.5 rounded-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                <span>Safety Officer</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 p-2.5 rounded-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                <span>Financial Analyst</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-blue-200">
          © 2026 TransitOps Operations System. All rights reserved.
        </div>
      </div>

      {/* Right side form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 md:p-10 shadow-2xl shadow-blue-100/50 space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-800">Welcome Back</h2>
            <p className="text-slate-500 text-sm">Enter operational credentials to gain access</p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="operator@transitops.in"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Security Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Cosmetic Role (RBAC Selection)</label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="select-field"
                >
                  <option value="Fleet Manager">Fleet Manager</option>
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Safety Officer">Safety Officer</option>
                  <option value="Financial Analyst">Financial Analyst</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-0 focus:ring-offset-0 h-4 w-4"
                />
                <span className="text-slate-600 font-semibold">Remember this device</span>
              </label>
              <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-blue-500 hover:text-blue-600 font-bold transition">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 mt-6 text-sm font-bold shadow-lg shadow-blue-500/20"
            >
              {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
