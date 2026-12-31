import React from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../../assets/assets'

const Sidebar = () => {
  const navLinks = [
    { to: '/admin', icon: assets.home_icon, label: 'Dashboard', end: true },
    { to: '/admin/addBlog', icon: assets.add_icon, label: 'Add Blog' },
    { to: '/admin/listBlog', icon: assets.list_icon, label: 'Blog List' },
    { to: '/admin/comments', icon: assets.comment_icon, label: 'Comments' },
    { to: '/admin/approvals', icon: null, emoji: '⏳', label: 'Approvals' },
    { to: '/admin/users', icon: null, emoji: '👥', label: 'Users' },
    { to: '/admin/analytics', icon: null, emoji: '📊', label: 'Analytics' },
  ];

  return (
    <div className='flex flex-col border-r border-gray-200 min-h-full pt-6 bg-white'>
      {navLinks.map(({ to, icon, emoji, label, end }) => (
        <NavLink
          key={to}
          end={end}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-64 cursor-pointer transition-colors
             ${isActive ? 'bg-primary/10 border-r-4 border-primary text-primary font-medium' : 'hover:bg-gray-50 text-gray-600'}`
          }
        >
          {icon ? (
            <img src={icon} alt="" className='min-w-4 w-5' />
          ) : (
            <span className='text-base w-5 text-center'>{emoji}</span>
          )}
          <p className='hidden md:inline-block text-sm'>{label}</p>
        </NavLink>
      ))}
    </div>
  )
}

export default Sidebar
