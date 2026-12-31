import React, { useEffect, useState } from 'react';
import { assets } from '../../assets/assets';
import BlogTableItem from '../../components/admin/BlogTableItem';
import { useAppContext } from '../../context/AppContext';
import { toast } from 'react-hot-toast';

const Dashboard = () => {

  const [dashboardData, setDashboardData] = useState({
    blogs: 0, comments: 0, drafts: 0, pending: 0, totalUsers: 0, subscribers: 0,
    recentBlogs: []
  });

  const { axios } = useAppContext();

  const fetchDashboard = async () => {
    try {
      const { data } = await axios.get('/api/admin/dashboard');
      if (data.success) setDashboardData(data.dashboardData);
      else toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const cards = [
    { label: 'Total Blogs', value: dashboardData.blogs, icon: assets.dashboard_icon_1, color: 'bg-blue-50' },
    { label: 'Comments', value: dashboardData.comments, icon: assets.dashboard_icon_2, color: 'bg-green-50' },
    { label: 'Drafts', value: dashboardData.drafts, icon: assets.dashboard_icon_3, color: 'bg-yellow-50' },
    { label: 'Pending Review', value: dashboardData.pending, icon: null, emoji: '⏳', color: 'bg-amber-50' },
    { label: 'Total Users', value: dashboardData.totalUsers, icon: null, emoji: '👥', color: 'bg-purple-50' },
    { label: 'Subscribers', value: dashboardData.subscribers, icon: null, emoji: '📧', color: 'bg-pink-50' },
  ];

  return (
    <div className='flex-1 p-4 md:p-10 bg-blue-50/50'>

      {/* 🔹 Stats Cards */}
      <div className='flex flex-wrap gap-4 mb-8'>
        {cards.map((card, i) => (
          <div key={i} className={`flex items-center gap-4 ${card.color} p-4 min-w-52 rounded-xl shadow-sm cursor-pointer hover:scale-105 transition-all`}>
            {card.icon ? (
              <img src={card.icon} alt="" />
            ) : (
              <span className="text-2xl">{card.emoji}</span>
            )}
            <div>
              <p className='text-xl font-semibold text-gray-700'>{card.value}</p>
              <p className='text-gray-400 font-light text-sm'>{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 🔹 Latest Blogs */}
      <div>
        <div className='flex items-center gap-3 m-4 mt-6 text-gray-600'>
          <img src={assets.dashboard_icon_4} alt="" />
          <p className="font-medium">Latest Blogs</p>
        </div>

        <div className='relative max-w-4xl overflow-x-auto shadow rounded-xl scrollbar-hide bg-white'>
          <table className='w-full text-sm text-gray-500'>
            <thead className='text-xs text-gray-600 text-left uppercase bg-gray-50'>
              <tr>
                <th className='px-2 py-4 xl:px-6'>#</th>
                <th className='px-2 py-4'>Blog Title</th>
                <th className='px-2 py-4 max-sm:hidden'>Date</th>
                <th className='px-2 py-4 max-sm:hidden'>Status</th>
                <th className='px-2 py-4'>Action</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.recentBlogs.map((blog, index) => (
                <BlogTableItem
                  key={blog._id}
                  blog={blog}
                  fetchBlogs={fetchDashboard}
                  index={index + 1}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;