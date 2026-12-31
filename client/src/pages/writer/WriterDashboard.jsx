import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const WriterDashboard = () => {
  const { axios, user } = useAppContext();
  const [stats, setStats] = useState({ totalBlogs: 0, published: 0, drafts: 0, pending: 0, totalViews: 0, totalLikes: 0 });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, blogsRes] = await Promise.all([
          axios.get('/api/writer/stats'),
          axios.get('/api/writer/my-blogs')
        ]);
        if (statsRes.data.success) setStats(statsRes.data.stats);
        if (blogsRes.data.success) setRecentBlogs(blogsRes.data.blogs.slice(0, 5));
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Posts', value: stats.totalBlogs, icon: '📝', color: 'from-indigo-500 to-indigo-600' },
    { label: 'Published', value: stats.published, icon: '✅', color: 'from-green-500 to-green-600' },
    { label: 'Pending Review', value: stats.pending, icon: '⏳', color: 'from-amber-500 to-amber-600' },
    { label: 'Drafts', value: stats.drafts, icon: '📄', color: 'from-slate-500 to-slate-600' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: '👁️', color: 'from-cyan-500 to-cyan-600' },
    { label: 'Total Likes', value: stats.totalLikes.toLocaleString(), icon: '❤️', color: 'from-rose-500 to-rose-600' },
  ];

  const statusColors = {
    draft: 'bg-slate-100 text-slate-600',
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Welcome back, {user?.name} ✍️</h1>
        <p className="text-slate-500 mt-1">Here's an overview of your blog performance</p>
        {!user?.isApproved && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            ⏳ Your writer account is awaiting admin approval. You can create drafts, but cannot submit for review yet.
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} text-white text-lg mb-3`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{card.value}</p>
            <p className="text-sm text-slate-500">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Posts */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Recent Posts</h2>
        </div>
        {recentBlogs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <p className="text-4xl mb-2">✍️</p>
            <p>No posts yet. Start writing your first blog!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentBlogs.map(blog => (
              <div key={blog._id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition">
                <img src={blog.image} alt="" className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 truncate">{blog.title}</p>
                  <p className="text-xs text-slate-400">{blog.category} · {blog.views || 0} views · ❤️ {blog.likes?.length || 0}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${statusColors[blog.status] || 'bg-slate-100 text-slate-600'}`}>
                  {blog.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WriterDashboard;
