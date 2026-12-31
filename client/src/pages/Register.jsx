import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { axios, loginUser, navigate } = useAppContext();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'reader' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    try {
      setLoading(true);
      const { data } = await axios.post('/api/auth/register', form);
      if (data.success) {
        loginUser(data.token, data.user);
        if (data.user.role === 'writer') {
          toast.success('Account created! Waiting for admin approval to publish posts.');
          navigate('/writer');
        } else {
          toast.success(`Welcome, ${data.user.name}! 🎉`);
          navigate('/');
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">
            Quick<span className="text-purple-400">Blog</span>
          </h1>
          <p className="text-slate-400">Create your free account</p>
        </div>

        {/* Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">I want to join as</label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 cursor-pointer transition-all ${form.role === 'reader' ? 'border-purple-500 bg-purple-500/20' : 'border-white/20 bg-white/5 hover:bg-white/10'}`}>
                  <input type="radio" name="role" value="reader" checked={form.role === 'reader'} onChange={handleChange} className="sr-only" />
                  <span className="text-2xl">📖</span>
                  <span className="text-sm font-medium text-white">Reader</span>
                  <span className="text-xs text-slate-400 text-center">Read, like & comment</span>
                </label>
                <label className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 cursor-pointer transition-all ${form.role === 'writer' ? 'border-purple-500 bg-purple-500/20' : 'border-white/20 bg-white/5 hover:bg-white/10'}`}>
                  <input type="radio" name="role" value="writer" checked={form.role === 'writer'} onChange={handleChange} className="sr-only" />
                  <span className="text-2xl">✍️</span>
                  <span className="text-sm font-medium text-white">Writer</span>
                  <span className="text-xs text-slate-400 text-center">Write & publish blogs</span>
                </label>
              </div>
              {form.role === 'writer' && (
                <p className="mt-2 text-xs text-amber-400 bg-amber-400/10 rounded-lg px-3 py-2">
                  ⚠️ Writer accounts require admin approval before you can submit posts.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-purple-500/30 cursor-pointer"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-400 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium transition">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
