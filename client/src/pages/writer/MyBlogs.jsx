import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const MyBlogs = () => {
  const { axios } = useAppContext();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyBlogs = async () => {
    try {
      const { data } = await axios.get('/api/writer/my-blogs');
      if (data.success) setBlogs(data.blogs);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyBlogs(); }, []);

  const handleSubmitReview = async (id) => {
    try {
      const { data } = await axios.post('/api/writer/submit', { id });
      if (data.success) {
        toast.success(data.message);
        fetchMyBlogs();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this blog? This cannot be undone.')) return;
    try {
      const { data } = await axios.post('/api/writer/delete', { id });
      if (data.success) {
        toast.success('Blog deleted');
        fetchMyBlogs();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const statusConfig = {
    draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600' },
    pending: { label: 'Pending Review', cls: 'bg-amber-100 text-amber-700' },
    approved: { label: 'Published', cls: 'bg-green-100 text-green-700' },
    rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-700' },
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Blogs</h1>
          <p className="text-slate-500 text-sm">{blogs.length} post{blogs.length !== 1 ? 's' : ''} total</p>
        </div>
        <button
          onClick={() => navigate('/writer/new-blog')}
          className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm font-medium hover:bg-indigo-600 transition cursor-pointer flex items-center gap-2"
        >
          <span>+</span> New Blog
        </button>
      </div>

      {blogs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
          <p className="text-5xl mb-3">✍️</p>
          <p className="text-lg font-medium text-slate-700">No blogs yet</p>
          <p className="text-slate-400 mt-1">Write your first blog post to get started</p>
          <button
            onClick={() => navigate('/writer/new-blog')}
            className="mt-4 px-6 py-2 bg-indigo-500 text-white rounded-xl text-sm font-medium hover:bg-indigo-600 transition cursor-pointer"
          >
            Write Now
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-400 uppercase bg-slate-50">
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Blog</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Category</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Views</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {blogs.map((blog, i) => {
                  const sc = statusConfig[blog.status] || statusConfig.draft;
                  const canEdit = blog.status === 'draft' || blog.status === 'rejected';
                  const canSubmit = blog.status === 'draft' || blog.status === 'rejected';
                  return (
                    <tr key={blog._id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={blog.image} alt="" className="w-10 h-10 object-cover rounded-lg" />
                          <div>
                            <p className="font-medium text-slate-800 max-w-xs truncate">{blog.title}</p>
                            {blog.status === 'rejected' && blog.rejectionReason && (
                              <p className="text-xs text-red-500 mt-0.5">❌ {blog.rejectionReason}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{blog.category}</td>
                      <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                        👁️ {blog.views || 0} &nbsp; ❤️ {blog.likes?.length || 0}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${sc.cls}`}>{sc.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {canEdit && (
                            <button
                              onClick={() => navigate(`/writer/edit/${blog._id}`)}
                              className="text-xs px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition cursor-pointer"
                            >
                              Edit
                            </button>
                          )}
                          {canSubmit && (
                            <button
                              onClick={() => handleSubmitReview(blog._id)}
                              className="text-xs px-3 py-1 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition cursor-pointer"
                            >
                              Submit
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(blog._id)}
                            className="text-xs px-3 py-1 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBlogs;
