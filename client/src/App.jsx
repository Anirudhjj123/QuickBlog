import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import "quill/dist/quill.snow.css";
import { Toaster } from 'react-hot-toast'
import { useAppContext } from './context/AppContext'

// Public pages
import Home from './pages/Home'
import Blog from './pages/Blog'
import LoginPage from './pages/Login'
import RegisterPage from './pages/Register'
import Profile from './pages/Profile'

// Admin pages
import Login from './components/admin/Login'
import Layout from './pages/admin/Layout'
import Dashboard from './pages/admin/Dashboard'
import AddBlog from './pages/admin/AddBlog'
import ListBlog from './pages/admin/ListBlog'
import Comments from './pages/admin/Comments'
import UserManagement from './pages/admin/UserManagement'
import Approvals from './pages/admin/Approvals'
import Analytics from './pages/admin/Analytics'

// Writer pages
import WriterLayout from './pages/writer/WriterLayout'
import WriterDashboard from './pages/writer/WriterDashboard'
import MyBlogs from './pages/writer/MyBlogs'
import NewBlog from './pages/writer/NewBlog'


// ─── Route Guards ─────────────────────────────────────────────────────────
const AdminRoute = () => {
  const { token, user } = useAppContext();
  if (!token) return <Login />;
  if (user && user.role !== 'admin') return <Navigate to="/" />;
  return <Layout />;
};

const ProtectedRoute = ({ children }) => {
  const { token } = useAppContext();
  return token ? children : <Navigate to="/login" />;
};

const App = () => {
  return (
    <div>
      <Toaster />
      <Routes>

        {/* ── Public ──────────────────────────────── */}
        <Route path='/' element={<Home />} />
        <Route path='/blog/:id' element={<Blog />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/register' element={<RegisterPage />} />

        {/* ── Authenticated ───────────────────────── */}
        <Route path='/profile' element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        {/* ── Admin ───────────────────────────────── */}
        <Route path='/admin' element={<AdminRoute />}>
          <Route index element={<Dashboard />} />
          <Route path='addBlog' element={<AddBlog />} />
          <Route path='listBlog' element={<ListBlog />} />
          <Route path='comments' element={<Comments />} />
          <Route path='users' element={<UserManagement />} />
          <Route path='approvals' element={<Approvals />} />
          <Route path='analytics' element={<Analytics />} />
        </Route>

        {/* ── Writer ──────────────────────────────── */}
        <Route path='/writer' element={<WriterLayout />}>
          <Route index element={<WriterDashboard />} />
          <Route path='my-blogs' element={<MyBlogs />} />
          <Route path='new-blog' element={<NewBlog />} />
        </Route>

        {/* ── Fallback ────────────────────────────── */}
        <Route path='*' element={<Navigate to='/' />} />

      </Routes>
    </div>
  )
}

export default App