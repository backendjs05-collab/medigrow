const Course = require('../models/Course');
const Module = require('../models/Module');
const Video = require('../models/Video');
const Notes = require('../models/Notes');
const MCQ = require('../models/MCQ');
const Payment = require('../models/Payment');

// Get teacher's courses
const getMyCourses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await Course.find({ teacher: teacherId })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create course
const createCourse = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { title, description, price, category, subCategory, level, thumbnail } = req.body;

    const course = new Course({
      title,
      description,
      price,
      category,
      subCategory,
      level,
      thumbnail,
      teacher: teacherId,
      status: 'pending'
    });

    await course.save();
    res.status(201).json({ message: 'Course created successfully', course });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const teacherId = req.user.id;

    const course = await Course.findOne({ _id: courseId, teacher: teacherId });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    Object.assign(course, req.body);
    course.status = 'pending'; // Reset to pending after update
    await course.save();

    res.json({ message: 'Course updated successfully', course });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get course enrollments
const getCourseEnrollments = async (req, res) => {
  try {
    const { courseId } = req.params;
    const teacherId = req.user.id;

    const course = await Course.findOne({ _id: courseId, teacher: teacherId });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const enrollments = await Payment.find({ course: courseId, status: 'completed' })
      .populate('student', 'name email')
      .sort({ completedAt: -1 });

    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get teacher earnings
const getEarnings = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const earnings = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $match: { 'course.teacher': teacherId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({ totalEarnings: earnings[0]?.total || 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getMyCourses, 
  createCourse, 
  updateCourse, 
  getCourseEnrollments, 
  getEarnings 
};
