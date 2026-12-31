import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

/* ── Small modal to preview a blog before approving ─────────────────── */
const PreviewModal = ({ blog, onClose }) => {
  if (!blog) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="font-bold text-slate-800 text-lg">Blog Preview</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Cover image */}
        {blog.image && (
          <img
            src={blog.image}
            alt={blog.title}
            className="w-full h-56 object-cover"
          />
        )}

        <div className="px-6 py-5 space-y-4">
          {/* Meta */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full font-medium">
              {blog.category}
            </span>
            {blog.readTime && (
              <span className="bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">
                ⏱ {blog.readTime} min read
              </span>
            )}
            {blog.author && (
              <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">
                ✍️ {blog.author.name} · {blog.author.email}
              </span>
            )}
          </div>

          {/* Title & subtitle */}
          <div>
            <h3 className="text-xl font-bold text-slate-800">{blog.title}</h3>
            {blog.subTitle && (
              <p className="text-slate-500 mt-1 text-sm">{blog.subTitle}</p>
            )}
          </div>

          {/* Tags */}
          {blog.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {blog.tags.map((tag, i) => (
                <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Full content */}
          <div
            className="prose prose-sm max-w-none text-slate-700 border-t border-slate-100 pt-4"
            dangerouslySetInnerHTML={{ __html: blog.description }}
          />
        </div>
      </div>
    </div>
  );
};

/* ── Main Approvals page ─────────────────────────────────────────────── */
const Approvals = () => {
  const { axios } = useAppContext();
  const [pendingWriters, setPendingWriters] = useState([]);
  const [pendingBlogs, setPendingBlogs] = useState([]);
  const [activeTab, setActiveTab] = useState('blogs');
  const [loading, setLoading] = useState(true);
  const [previewBlog, setPreviewBlog] = useState(null);

  const fetchData = async () => {
    try {
      const [writersRes, blogsRes] = await Promise.all([
        axios.get('/api/admin/pending-writers'),
        axios.get('/api/admin/pending-blogs')
      ]);
      if (writersRes.data.success) setPendingWriters(writersRes.data.writers);
      if (blogsRes.data.success) setPendingBlogs(blogsRes.data.blogs);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const approveWriter = async (userId) => {
    try {
      const { data } = await axios.post('/api/admin/approve-writer', { userId });
      if (data.success) { toast.success(data.message); fetchData(); }
      else toast.error(data.message);
    } catch (error) { toast.error(error.message); }
  };

  const rejectWriter = async (userId) => {
    try {
      const { data } = await axios.post('/api/admin/reject-writer', { userId });
      if (data.success) { toast.success(data.message); fetchData(); }
      else toast.error(data.message);
    } catch (error) { toast.error(error.message); }
  };

  const approveBlog = async (id) => {
    try {
      const { data } = await axios.post('/api/admin/approve-blog', { id });
      if (data.success) {
        toast.success('Blog approved and published!');
        setPreviewBlog(null);
        fetchData();
      } else toast.error(data.message);
    } catch (error) { toast.error(error.message); }
  };

  const rejectBlog = async (id) => {
    const reason = prompt('Rejection reason (optional):') || 'Does not meet guidelines';
    try {
      const { data } = await axios.post('/api/admin/reject-blog', { id, reason });
      if (data.success) {
        toast.success('Blog rejected');
        setPreviewBlog(null);
        fetchData();
      } else toast.error(data.message);
    } catch (error) { toast.error(error.message); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <>
      {/* Preview modal */}
      <PreviewModal blog={previewBlog} onClose={() => setPreviewBlog(null)} />

      <div className="flex-1 p-6 bg-blue-50/50">
        <h1 className="text-xl font-bold text-gray-700 mb-6">Pending Approvals</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setActiveTab('blogs')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer
              ${activeTab === 'blogs' ? 'bg-primary text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
            📝 Blog Posts ({pendingBlogs.length})
          </button>
          <button onClick={() => setActiveTab('writers')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer
              ${activeTab === 'writers' ? 'bg-primary text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
            ✍️ Writers ({pendingWriters.length})
          </button>
        </div>

        {/* Pending Blogs */}
        {activeTab === 'blogs' && (
          <div className="space-y-4">
            {pendingBlogs.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow">
                <p className="text-4xl mb-2">✅</p>
                <p>No pending blog submissions</p>
              </div>
            ) : pendingBlogs.map(blog => (
              <div key={blog._id} className="bg-white rounded-xl shadow p-4 flex gap-4 items-start">
                <img src={blog.image} alt="" className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{blog.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{blog.subTitle}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{blog.category}</span>
                    {blog.author && (
                      <span className="text-xs text-gray-400">by <strong>{blog.author.name}</strong> ({blog.author.email})</span>
                    )}
                    {blog.tags?.length > 0 && (
                      <span className="text-xs text-gray-400">{blog.tags.join(', ')}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {/* Preview button */}
                  <button
                    onClick={() => setPreviewBlog(blog)}
                    className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-sm rounded-lg hover:bg-indigo-100 transition cursor-pointer border border-indigo-200"
                  >
                    👁️ Preview
                  </button>
                  <button onClick={() => approveBlog(blog._id)}
                    className="px-4 py-1.5 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition cursor-pointer">
                    ✅ Approve
                  </button>
                  <button onClick={() => rejectBlog(blog._id)}
                    className="px-4 py-1.5 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition cursor-pointer">
                    ❌ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pending Writers */}
        {activeTab === 'writers' && (
          <div className="space-y-4">
            {pendingWriters.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow">
                <p className="text-4xl mb-2">✅</p>
                <p>No pending writer requests</p>
              </div>
            ) : pendingWriters.map(writer => (
              <div key={writer._id} className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center text-lg flex-shrink-0">
                  {writer.name[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{writer.name}</p>
                  <p className="text-sm text-gray-500">{writer.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Applied {new Date(writer.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveWriter(writer._id)}
                    className="px-4 py-1.5 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition cursor-pointer">
                    Approve
                  </button>
                  <button onClick={() => rejectWriter(writer._id)}
                    className="px-4 py-1.5 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition cursor-pointer">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Approvals;
