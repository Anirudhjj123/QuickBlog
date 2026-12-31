import React from 'react';
import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';

const WriterLayout = () => {
  const { user, logoutUser, navigate, isWriter } = useAppContext();

  if (!isWriter) return <Navigate to="/login" />;

  const navItems = [
    { to: '/writer', icon: '📊', label: 'Dashboard', end: true },
    { to: '/writer/new-blog', icon: '✏️', label: 'New Blog' },
    { to: '/writer/my-blogs', icon: '📋', label: 'My Blogs' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <img
            src={assets.logo}
            alt="logo"
            className="w-28 cursor-pointer"
            onClick={() => navigate('/')}
          />
          <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
            Writer
          </span>
        </div>

        <div className="flex items-center gap-4">
          {!user?.isApproved && (
            <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">
              ⏳ Awaiting admin approval
            </span>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="text-sm text-slate-600 font-medium hidden sm:block">{user?.name}</span>
          </div>
          <button
            onClick={logoutUser}
            className="text-sm px-4 py-1.5 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-60px)]">
        {/* Sidebar */}
        <aside className="w-16 md:w-56 bg-white border-r border-slate-200 flex flex-col py-6 gap-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 md:px-5 py-3 mx-2 rounded-xl transition-all text-sm font-medium
                 ${isActive ? 'bg-indigo-500 text-white shadow-md shadow-indigo-200' : 'text-slate-600 hover:bg-slate-100'}`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span className="hidden md:inline">{item.label}</span>
            </NavLink>
          ))}
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default WriterLayout;
