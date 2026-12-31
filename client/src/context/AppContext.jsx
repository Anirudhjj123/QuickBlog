import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);   // full user object { id, name, email, role, avatar, isApproved }
  const [blogs, setBlogs] = useState([]);
  const [input, setInput] = useState('');

  const fetchBlogs = async () => {
    try {
      const { data } = await axios.get('/api/blog/all');
      data.success ? setBlogs(data.blogs) : toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // ─── On mount: restore session from localStorage ─────────────────────────
  useEffect(() => {
    fetchBlogs();

    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken) {
      setToken(savedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (_) {
        localStorage.removeItem('user');
      }
    }
  }, []);

  // ─── Sync axios header whenever token changes ─────────────────────────────
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // ─── Login helper (called from Login/Register pages) ─────────────────────
  const loginUser = (tokenValue, userData) => {
    setToken(tokenValue);
    setUser(userData);
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${tokenValue}`;
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logoutUser = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    navigate('/');
  };

  // ─── Role helpers ──────────────────────────────────────────────────────────
  const isAdmin = user?.role === 'admin';
  const isWriter = user?.role === 'writer' || user?.role === 'admin';
  const isReader = !!user;

  const value = {
    axios, navigate, token, setToken,
    user, setUser,
    blogs, setBlogs,
    input, setInput,
    loginUser, logoutUser,
    isAdmin, isWriter, isReader,
    fetchBlogs,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext);