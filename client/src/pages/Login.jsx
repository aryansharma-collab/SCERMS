import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast, { Toaster } from 'react-hot-toast';
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    { label: 'Admin', email: 'admin@college.edu', role: 'admin' },
    { label: 'Faculty', email: 'priya.sharma@college.edu', role: 'faculty' },
    { label: 'Student', email: 'aryan.kumar@college.edu', role: 'student' },
  ];

  return (
    <div className="min-h-screen flex bg-[#0B0F1A]">
      <Toaster position="top-right" />

      {/* Left: branding panel */}
      <div className="hidden lg:flex lg:w-[480px] flex-col justify-between p-12 bg-[#0d1117] border-r border-gray-800/60">
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">S</div>
            <span className="text-base font-semibold text-white tracking-tight">SCERMS</span>
          </div>
          <h1 className="text-3xl font-semibold text-white leading-tight mb-4">
            Smart College Event<br />& Resource Management
          </h1>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
            Centralise event scheduling, resource booking, and approval workflows for your institution — in one place.
          </p>
        </div>
        <p className="text-[11px] text-gray-600">© 2025 SCERMS · Version 1.0</p>
      </div>

      {/* Right: login form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">S</div>
            <span className="text-base font-semibold text-white">SCERMS</span>
          </div>

          <h2 className="text-xl font-semibold text-white mb-1">Sign in</h2>
          <p className="text-sm text-gray-500 mb-8">Enter your credentials to access your account.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text" htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                className="input-field"
                placeholder="you@college.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="login-password">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <HiOutlineEyeOff className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center h-9"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="text-center mt-6 text-[13px] text-gray-500">
            No account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Create one
            </Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-8 pt-6 border-t border-gray-800/60">
            <p className="section-label mb-3">Quick access (demo)</p>
            <div className="grid grid-cols-3 gap-2">
              {demoUsers.map((u) => (
                <button
                  key={u.label}
                  onClick={() => setForm({ email: u.email, password: 'Admin@123' })}
                  className="py-2 rounded-md text-xs font-medium text-gray-400 bg-gray-800/40 hover:bg-gray-800 hover:text-gray-200 border border-gray-800 transition-colors"
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
