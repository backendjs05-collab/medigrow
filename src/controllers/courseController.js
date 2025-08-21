const Course = require('../models/Course');
const Module = require('../models/Module');
const Video = require('../models/Video');
const Notes = require('../models/Notes');
const MCQ = require('../models/MCQ');
const Student = require('../models/Student');
const Payment = require('../models/Payment');

// Get all approved courses with pagination
const getCourses = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, level, price, sort = 'createdAt' } = req.query;
    
    let query = { status: 'approved' };
    if (category) query.category = category;
    if (level) query.level = level;
    if (price === 'free') query.price = 0;
    else if (price === 'paid') query.price = { $gt: 0 };

    const courses = await Course.find(query)
      .populate('teacher', 'name')
      .populate('university', 'name')
      .populate('category', 'name')
      .sort(sort === 'price' ? { price: 1 } : { [sort]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single course details
const getCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId)
      .populate('teacher', 'name email')
      .populate('university', 'name')
      .populate('category', 'name')
      .populate('subCategory', 'name');

    if (!course || course.status !== 'approved') {
      return res.status(404).json({ error: 'Course not found' });
    }

    const modules = await Module.find({ course: courseId }).populate('videos notes mcqs');
    
    res.json({ course, modules });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get course content (for enrolled students)
const getCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Payment.findOne({ student: studentId, course: courseId, status: 'completed' });
    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const modules = await Module.find({ course: courseId })
      .populate('videos', 'title duration url')
      .populate('notes', 'title fileUrl')
      .populate('mcqs', 'question options');

    res.json(modules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get course video
const getVideo = async (req, res) => {
  try {
    const { videoId } = req.params;
    const studentId = req.user.id;

    const video = await Video.findById(videoId).populate('module');
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const enrollment = await Payment.findOne({ 
      student: studentId, 
      course: video.module.course, 
      status: 'completed' 
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get course notes
const getNotes = async (req, res) => {
  try {
    const { notesId } = req.params;
    const studentId = req.user.id;

    const notes = await Notes.findById(notesId).populate('module');
    if (!notes) {
      return res.status(404).json({ error: 'Notes not found' });
    }

    const enrollment = await Payment.findOne({ 
      student: studentId, 
      course: notes.module.course, 
      status: 'completed' 
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get course MCQs
const getMCQs = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const studentId = req.user.id;

    const module = await Module.findById(moduleId).populate('course');
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const enrollment = await Payment.findOne({ 
      student: studentId, 
      course: module.course._id, 
      status: 'completed' 
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const mcqs = await MCQ.find({ module: moduleId });
    res.json(mcqs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Submit MCQ answers
const submitMCQ = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { answers } = req.body;
    const studentId = req.user.id;

    const module = await Module.findById(moduleId).populate('course');
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const enrollment = await Payment.findOne({ 
      student: studentId, 
      course: module.course._id, 
      status: 'completed' 
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const mcqs = await MCQ.find({ module: moduleId });
    let correct = 0;
    let total = mcqs.length;

    mcqs.forEach((mcq, index) => {
      if (answers[index] === mcq.correctAnswer) correct++;
    });

    const percentage = (correct / total) * 100;
    const passed = percentage >= 33;

    res.json({ 
      score: correct, 
      total, 
      percentage: percentage.toFixed(2), 
      passed 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getCourses, 
  getCourse, 
  getCourseContent, 
  getVideo, 
  getNotes, 
  getMCQs, 
  submitMCQ 
};
