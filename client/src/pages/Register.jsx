import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast, { Toaster } from 'react-hot-toast';
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      const errs = err.response?.data?.errors;
      if (errs) errs.forEach((e) => toast.error(e.message));
      else toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-[#0B0F1A]">
      <Toaster position="top-right" />
      <div className="hidden lg:flex lg:w-[480px] flex-col justify-between p-12 bg-[#0d1117] border-r border-gray-800/60">
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">S</div>
            <span className="text-base font-semibold text-white tracking-tight">SCERMS</span>
          </div>
          <h1 className="text-3xl font-semibold text-white leading-tight mb-4">Join your<br />campus platform</h1>
          <p className="text-gray-500 text-sm leading-relaxed max-w-sm">Create an account to start scheduling events and booking resources.</p>
        </div>
        <p className="text-[11px] text-gray-600">© 2025 SCERMS · Version 1.0</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">S</div>
            <span className="text-base font-semibold text-white">SCERMS</span>
          </div>
          <h2 className="text-xl font-semibold text-white mb-1">Create account</h2>
          <p className="text-sm text-gray-500 mb-8">Fill in your details to get started.</p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div><label className="label-text">Full name</label><input className="input-field" placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><label className="label-text">Email address</label><input type="email" className="input-field" placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div><label className="label-text">Role</label><select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="student">Student</option><option value="faculty">Faculty</option></select></div>
            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input-field pr-10" placeholder="Min 8 chars, A-Z, a-z, 0-9, !@#" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300" tabIndex={-1}>
                  {showPass ? <HiOutlineEyeOff className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div><label className="label-text">Confirm password</label><input type="password" className="input-field" placeholder="Re-enter password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required /></div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center h-9 mt-1">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create account'}
            </button>
          </form>
          <p className="text-center mt-6 text-[13px] text-gray-500">Already have an account? <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
