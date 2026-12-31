import React, { useState, useRef, useEffect } from 'react'
import { assets } from '../assets/assets'
import { useNavigate, Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext';

const Navbar = () => {
  const { navigate, user, logoutUser, isAdmin, isWriter } = useAppContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className='flex justify-between items-center py-5 mx-8 sm:mx-20 xl:mx-32'>
      <img
        onClick={() => navigate('/')}
        src={assets.logo}
        alt="logo"
        className='w-32 sm:w-44 cursor-pointer'
      />

      {user ? (
        /* ── Logged-in user menu ──────────────────────── */
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 rounded-full text-sm cursor-pointer bg-primary/10 text-primary px-4 py-2 hover:bg-primary/20 transition"
          >
            <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <span className="hidden sm:block font-medium">{user.name}</span>
            <span className="text-xs bg-primary/20 px-1.5 py-0.5 rounded-full capitalize">{user.role}</span>
            <span className="text-xs">▾</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  🛡️ Admin Panel
                </Link>
              )}
              {isWriter && (
                <Link
                  to="/writer"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  ✍️ Writer Dashboard
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                👤 My Profile
              </Link>
              <hr className="border-gray-100" />
              <button
                onClick={() => { logoutUser(); setDropdownOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition cursor-pointer"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      ) : (
        /* ── Guest buttons ────────────────────────────── */
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-gray-600 hover:text-primary font-medium transition">
            Login
          </Link>
          <Link
            to="/register"
            className='flex items-center gap-2 rounded-full text-sm cursor-pointer bg-primary text-white px-6 py-2.5 hover:bg-primary/90 transition'
          >
            Get Started
            <img src={assets.arrow} className='w-3' alt="arrow" />
          </Link>
        </div>
      )}
    </div>
  )
}

export default Navbar