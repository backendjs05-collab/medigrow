const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');
const { uploadVideo, uploadDocument, uploadImage } = require('../middleware/upload');

const router = express.Router();

// Models
const Course = require('../models/Course');
const Module = require('../models/Module');
const Video = require('../models/Video');
const Notes = require('../models/Notes');
const MCQ = require('../models/MCQ');

// Apply authentication to all routes
router.use(authenticateToken);

// Get all published courses
router.get('/published', async (req, res) => {
  try {
    const courses = await Course.find({ status: 'published', isActive: true })
      .populate('categoryId', 'name')
      .populate('subCategoryId', 'name')
      .populate('teacherId', 'name')
      .populate('universityId', 'name');
    
    res.json({ courses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('categoryId', 'name')
      .populate('subCategoryId', 'name')
      .populate('teacherId', 'name')
      .populate('universityId', 'name');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json({ course });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course modules (for enrolled students)
router.get('/:id/modules', checkRole(['student']), async (req, res) => {
  try {
    const modules = await Module.find({ courseId: req.params.id, isActive: true })
      .sort('order');
    
    res.json({ modules });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get module content (for enrolled students)
router.get('/modules/:moduleId/content', checkRole(['student']), async (req, res) => {
  try {
    const { moduleId } = req.params;
    
    const videos = await Video.find({ moduleId, isActive: true }).sort('order');
    const notes = await Notes.find({ moduleId, isActive: true }).sort('order');
    const mcqs = await MCQ.find({ moduleId, isActive: true }).sort('order');
    
    res.json({ videos, notes, mcqs });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Teacher/University routes
router.post('/', checkRole(['teacher', 'university']), async (req, res) => {
  try {
    const courseData = {
      ...req.body,
      teacherId: req.user.role === 'teacher' ? req.user.userId : req.body.teacherId,
      universityId: req.user.role === 'university' ? req.user.userId : req.body.universityId
    };
    
    const course = new Course(courseData);
    await course.save();
    
    res.status(201).json({ message: 'Course created successfully', course });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update course
router.put('/:id', checkRole(['teacher', 'university']), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check ownership
    if (req.user.role === 'teacher' && course.teacherId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (req.user.role === 'university' && course.universityId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Course updated successfully', course: updatedCourse });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload course content
router.post('/:id/modules', checkRole(['teacher', 'university']), uploadDocument, async (req, res) => {
  try {
    const { title, description, order } = req.body;
    const { id: courseId } = req.params;
    
    const module = new Module({
      title,
      description,
      courseId,
      order
    });
    
    await module.save();
    res.status(201).json({ message: 'Module created successfully', module });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload video
router.post('/modules/:moduleId/videos', checkRole(['teacher', 'university']), uploadVideo, async (req, res) => {
  try {
    const { title, description, order, duration } = req.body;
    const { moduleId } = req.params;
    
    const video = new Video({
      title,
      description,
      moduleId,
      courseId: req.body.courseId,
      file: req.file.path,
      duration,
      order
    });
    
    await video.save();
    res.status(201).json({ message: 'Video uploaded successfully', video });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload notes
router.post('/modules/:moduleId/notes', checkRole(['teacher', 'university']), uploadDocument, async (req, res) => {
  try {
    const { title, description, order } = req.body;
    const { moduleId } = req.params;
    
    const notes = new Notes({
      title,
      description,
      moduleId,
      courseId: req.body.courseId,
      file: req.file.path,
      order
    });
    
    await notes.save();
    res.status(201).json({ message: 'Notes uploaded successfully', notes });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add MCQ
router.post('/modules/:moduleId/mcqs', checkRole(['teacher', 'university']), async (req, res) => {
  try {
    const { question, options, correctAnswer, explanation, order } = req.body;
    const { moduleId } = req.params;
    
    const mcq = new MCQ({
      question,
      options,
      correctAnswer,
      explanation,
      moduleId,
      courseId: req.body.courseId,
      order
    });
    
    await mcq.save();
    res.status(201).json({ message: 'MCQ added successfully', mcq });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
