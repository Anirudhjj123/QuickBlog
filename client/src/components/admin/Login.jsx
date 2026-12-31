import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Login = () => {
  const { axios, loginUser, navigate } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Try new user-based login first
      const { data } = await axios.post('/api/auth/login', { email, password });

      if (data.success) {
        if (data.user.role !== 'admin') {
          return toast.error('Access denied. Admin only.');
        }
        loginUser(data.token, data.user);
        toast.success('Welcome back, Admin!');
        navigate('/admin');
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
    <div className='flex items-center justify-center h-screen bg-gray-50'>
      <div className='w-full max-w-sm p-6 max-md:m-6 border border-primary/30 shadow-xl shadow-primary/10 rounded-2xl bg-white'>
        <div className='flex flex-col items-center justify-center'>
          <div className='w-full py-6 text-center'>
            <h1 className='text-3xl font-bold'>
              <span className='text-primary'>Admin</span> Panel
            </h1>
            <p className='font-light text-gray-500 mt-1 text-sm'>Enter your credentials to access</p>
          </div>

          <form onSubmit={handleSubmit} className='mt-2 w-full text-gray-600 space-y-4'>
            <div className='flex flex-col gap-1'>
              <label className='text-sm font-medium'>Email</label>
              <input
                onChange={e => setEmail(e.target.value)}
                value={email}
                type="email"
                required
                placeholder='admin@quickblog.com'
                className='border border-gray-200 rounded-lg p-2.5 outline-none focus:border-primary transition'
              />
            </div>
            <div className='flex flex-col gap-1'>
              <label className='text-sm font-medium'>Password</label>
              <input
                onChange={e => setPassword(e.target.value)}
                value={password}
                type="password"
                required
                placeholder='••••••••'
                className='border border-gray-200 rounded-lg p-2.5 outline-none focus:border-primary transition'
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className='w-full py-3 font-medium bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 transition-all disabled:opacity-50'
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className='mt-5 text-sm text-gray-400'>
            Not an admin?{' '}
            <Link to="/login" className='text-primary hover:underline'>User Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
