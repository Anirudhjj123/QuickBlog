import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Profile = () => {
  const { axios, user, loginUser, token } = useAppContext();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get('/api/auth/profile');
        if (data.success) {
          setProfile(data.user);
          setForm({ name: data.user.name, bio: data.user.bio || '' });
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put('/api/auth/profile', form);
      if (data.success) {
        setProfile(data.user);
        loginUser(token, { ...user, name: data.user.name });
        toast.success('Profile updated!');
        setEditing(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const roleColors = { admin: 'bg-purple-100 text-purple-700', writer: 'bg-indigo-100 text-indigo-700', reader: 'bg-blue-100 text-blue-700' };

  if (loading) return (
    <>
      <Navbar />
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </>
  );

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow p-6 md:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-primary/20 text-primary font-black flex items-center justify-center text-3xl shadow">
              {profile?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              {editing ? (
                <form onSubmit={handleUpdate} className="space-y-3">
                  <input
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="text-xl font-bold w-full border-b-2 border-primary outline-none pb-1"
                  />
                  <textarea
                    value={form.bio}
                    onChange={e => setForm({ ...form, bio: e.target.value })}
                    rows={2}
                    placeholder="Write a short bio..."
                    className="w-full text-sm text-gray-500 border rounded-lg p-2 outline-none resize-none"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-1.5 bg-primary text-white text-sm rounded-lg hover:bg-primary/90 cursor-pointer">Save</button>
                    <button type="button" onClick={() => setEditing(false)} className="px-4 py-1.5 border text-sm rounded-lg hover:bg-gray-50 cursor-pointer">Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-gray-800">{profile?.name}</h1>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${roleColors[profile?.role]}`}>{profile?.role}</span>
                    {profile?.role === 'writer' && !profile?.isApproved && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Pending Approval</span>
                    )}
                  </div>
                  <p className="text-gray-500 mt-1">{profile?.email}</p>
                  <p className="text-sm text-gray-600 mt-1">{profile?.bio || 'No bio yet.'}</p>
                  <button onClick={() => setEditing(true)} className="mt-2 text-sm text-primary hover:underline cursor-pointer">Edit Profile</button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bookmarks */}
        <div className="bg-white rounded-2xl shadow p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">📌 Bookmarked Blogs</h2>
          {profile?.bookmarks?.length === 0 ? (
            <p className="text-gray-400 text-sm">You haven't bookmarked any blogs yet. Browse blogs and click 🔖 to save them!</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile?.bookmarks?.map(blog => (
                <Link key={blog._id} to={`/blog/${blog._id}`}
                  className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary/30 hover:bg-primary/5 transition">
                  <img src={blog.image} alt="" className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 truncate">{blog.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{blog.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Profile;
