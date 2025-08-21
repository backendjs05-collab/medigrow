const Blog = require('../models/Blog');

// Get all published blogs
const getBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, category } = req.query;
    
    let query = { status: 'published' };
    if (category) query.category = category;

    const blogs = await Blog.find(query)
      .populate('author', 'name')
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Blog.countDocuments(query);

    res.json({
      blogs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single blog
const getBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    
    const blog = await Blog.findById(blogId)
      .populate('author', 'name email')
      .populate('category', 'name');

    if (!blog || blog.status !== 'published') {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json(blog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create blog (admin only)
const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, featured } = req.body;
    const authorId = req.user.id;

    const blog = new Blog({
      title,
      content,
      excerpt,
      category,
      tags,
      featured,
      author: authorId,
      status: 'draft'
    });

    await blog.save();
    res.status(201).json({ message: 'Blog created successfully', blog });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update blog
const updateBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    const updates = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    Object.assign(blog, updates);
    await blog.save();

    res.json({ message: 'Blog updated successfully', blog });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Publish blog
const publishBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    blog.status = 'published';
    blog.publishedAt = new Date();
    await blog.save();

    res.json({ message: 'Blog published successfully', blog });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getBlogs, 
  getBlog, 
  createBlog, 
  updateBlog, 
  publishBlog 
};
