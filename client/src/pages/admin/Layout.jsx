import React from 'react'
import { assets } from '../../assets/assets'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useAppContext } from '../../context/AppContext'


const Layout = () => {

  const {axios, setToken, navigate } = useAppContext()

  const logout = () => {
     localStorage.removeItem('token')
     axios.defaults.headers.common['Authorization'] =null;
     setToken(null)
    navigate('/')
  }

  return (
    <>
    <div className='flex items-center justify-between px-6 py-4 border-b'>

      {/* Logo (Left) */}
      <img
        src={assets.logo}
        alt="logo"
        className='w-32 sm:w-40 cursor-pointer'
        onClick={() => navigate('/')}
      />

      {/* Logout (Right) */}
      <button
        onClick={logout}
        className='text-sm px-6 py-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 transition'
      >
        Logout
      </button>

    </div>
    <div className='flex h-[calc(100vh-70px)]'>
            <Sidebar />
            <div className='flex-1'>
                <Outlet />
            </div>
    </div>
    </>
  )
}

export default Layout