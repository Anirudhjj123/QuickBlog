import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const Analytics = () => {
  const { axios } = useAppContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get('/api/admin/analytics');
        if (res.data.success) setData(res.data.analytics);
        else toast.error(res.data.message);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data) return null;

  const statCards = [
    { label: 'Total Users', value: data.totalUsers, icon: '👥', sub: `${data.totalReaders} readers · ${data.totalWriters} writers` },
    { label: 'Total Blogs', value: data.totalBlogs, icon: '📝', sub: `${data.pendingWriters} pending writers` },
    { label: 'Total Views', value: data.totalViews.toLocaleString(), icon: '👁️', sub: 'Across all published posts' },
    { label: 'Total Likes', value: data.totalLikes.toLocaleString(), icon: '❤️', sub: 'From all readers' },
  ];

  return (
    <div className="flex-1 p-6 bg-blue-50/50">
      <h1 className="text-xl font-bold text-gray-700 mb-6">Platform Analytics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl shadow p-4 hover:shadow-md transition">
            <p className="text-2xl mb-1">{card.icon}</p>
            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            <p className="text-sm font-medium text-gray-600">{card.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Blogs by Views */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-700 mb-4">🏆 Top Posts by Views</h2>
          <div className="space-y-3">
            {data.topByViews.length === 0 ? (
              <p className="text-gray-400 text-sm">No published posts yet</p>
            ) : data.topByViews.map((blog, i) => (
              <div key={blog._id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{blog.title}</p>
                  <p className="text-xs text-gray-400">{blog.category}</p>
                </div>
                <span className="text-sm text-gray-600 font-medium whitespace-nowrap">
                  👁️ {blog.views.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-700 mb-4">📊 Posts by Category</h2>
          <div className="space-y-3">
            {data.categoryBreakdown.length === 0 ? (
              <p className="text-gray-400 text-sm">No data yet</p>
            ) : data.categoryBreakdown.map((cat, i) => {
              const max = data.categoryBreakdown[0]?.count || 1;
              const pct = Math.round((cat.count / max) * 100);
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 font-medium">{cat._id}</span>
                    <span className="text-gray-400">{cat.count} posts · {cat.totalViews} views</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Breakdown */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-700 mb-4">👤 User Breakdown</h2>
          <div className="space-y-3">
            {[
              { label: 'Readers', count: data.totalReaders, color: 'bg-blue-500' },
              { label: 'Writers', count: data.totalWriters, color: 'bg-indigo-500' },
              { label: 'Pending Writer Approval', count: data.pendingWriters, color: 'bg-amber-500' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <span className="font-semibold text-gray-800">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
