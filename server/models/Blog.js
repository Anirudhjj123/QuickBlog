import mongoose from "mongoose";

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subTitle: { type: String },
  description: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  isPublished: { type: Boolean, default: false },

  // ─── New fields ───────────────────────────────────────────────────────────
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  tags: [{ type: String }],
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  readTime: { type: Number, default: 3 },  // in minutes
  // status: pending (submitted by writer, waiting admin approval)
  //         approved (admin approved, now published)
  //         rejected (admin rejected)
  //         draft (writer saved as draft, not submitted)
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected'],
    default: 'draft'
  },
  rejectionReason: { type: String, default: '' },
}, { timestamps: true });

const Blog = mongoose.model('blog', blogSchema);
export default Blog;