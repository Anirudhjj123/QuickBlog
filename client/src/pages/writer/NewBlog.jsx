import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import { parse } from 'marked';
import { useAppContext } from '../../context/AppContext';
import { assets, blogCategories } from '../../assets/assets';
import toast from 'react-hot-toast';

const NewBlog = () => {
  const { axios, user, navigate } = useAppContext();
  const editorRef = useRef(null);
  const quillRef = useRef(null);

  const [image, setImage] = useState(null);
  const [title, setTitle] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [category, setCategory] = useState('Startup');
  const [tags, setTags] = useState('');
  const [readTime, setReadTime] = useState(3);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, { theme: 'snow' });
    }
  }, []);

  const generateContent = async () => {
    if (!title) return toast.error('Please enter a title');
    if (!subTitle) return toast.error('Please enter a subtitle');
    try {
      setAiLoading(true);
      const { data } = await axios.post('/api/blog/generate', { title, subTitle });
      if (data.success) {
        quillRef.current.root.innerHTML = parse(data.content);
        toast.success('AI content generated!');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return toast.error('Please upload a thumbnail image');

    try {
      setLoading(true);
      const blog = {
        title,
        subTitle,
        description: quillRef.current.root.innerHTML,
        category,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        readTime: Number(readTime),
      };

      const formData = new FormData();
      formData.append('blog', JSON.stringify(blog));
      formData.append('image', image);

      const { data } = await axios.post('/api/writer/create', formData);
      if (data.success) {
        toast.success('Blog saved as draft!');
        navigate('/writer/my-blogs');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Write New Blog</h1>
        <p className="text-slate-500 text-sm mt-1">Saved as draft. Submit for review when ready.</p>
        {!user?.isApproved && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            ⏳ Your account is pending approval. You can create drafts but cannot submit for review yet.
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
        {/* Thumbnail */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-2">Thumbnail Image *</label>
          <label htmlFor="new-image" className="cursor-pointer block">
            <div className="w-full h-40 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center hover:border-indigo-400 transition overflow-hidden">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <p className="text-3xl">🖼️</p>
                  <p className="text-sm text-slate-400 mt-1">Click to upload</p>
                </div>
              )}
            </div>
            <input id="new-image" type="file" accept="image/*" hidden onChange={e => setImage(e.target.files[0])} />
          </label>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Blog Title *</label>
          <input
            type="text" required value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Write an engaging title..."
            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {/* Subtitle */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Subtitle</label>
          <input
            type="text" value={subTitle} onChange={e => setSubTitle(e.target.value)}
            placeholder="A brief subtitle or hook..."
            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {/* Category & Read Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Category *</label>
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400">
              {blogCategories.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Read Time (min)</label>
            <input type="number" min={1} max={60} value={readTime} onChange={e => setReadTime(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Tags (comma separated)</label>
          <input type="text" value={tags} onChange={e => setTags(e.target.value)}
            placeholder="react, javascript, tutorial"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>

        {/* Content Editor */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Blog Content *</label>
          <div className="relative border border-slate-300 rounded-xl overflow-hidden">
            <div ref={editorRef} className="min-h-48" />
            <button
              type="button"
              disabled={aiLoading}
              onClick={generateContent}
              className="absolute bottom-2 right-2 text-xs bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition cursor-pointer disabled:opacity-50"
            >
              {aiLoading ? '⏳ Generating...' : '✨ Generate with AI'}
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="flex-1 py-3 bg-indigo-500 text-white font-semibold rounded-xl hover:bg-indigo-600 transition disabled:opacity-50 cursor-pointer">
            {loading ? 'Saving...' : '💾 Save as Draft'}
          </button>
          <button type="button" onClick={() => navigate('/writer/my-blogs')}
            className="px-6 py-3 border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition cursor-pointer">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewBlog;
