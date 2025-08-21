const Course = require('../models/Course');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const University = require('../models/University');
const { sendEmail } = require('../config/email');

// Get pending courses for approval
const getPendingCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'pending' })
      .populate('teacher', 'name email')
      .populate('university', 'name')
      .populate('category', 'name');

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Approve/reject course
const updateCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { status, reason } = req.body;

    const course = await Course.findById(courseId).populate('teacher');
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    course.status = status;
    course.approvedAt = status === 'approved' ? new Date() : null;
    course.rejectionReason = status === 'rejected' ? reason : null;
    
    await course.save();

    // Send email notification to teacher
    if (course.teacher && course.teacher.email) {
      const subject = status === 'approved' ? 'Course Approved' : 'Course Rejected';
      const message = status === 'approved' 
        ? `Your course "${course.title}" has been approved.`
        : `Your course "${course.title}" has been rejected. Reason: ${reason}`;
      
      await sendEmail(course.teacher.email, subject, message);
    }

    res.json({ message: `Course ${status} successfully` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get platform statistics
const getPlatformStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const totalUniversities = await University.countDocuments();
    const totalCourses = await Course.countDocuments();
    const approvedCourses = await Course.countDocuments({ status: 'approved' });
    const pendingCourses = await Course.countDocuments({ status: 'pending' });

    res.json({
      totalStudents,
      totalTeachers,
      totalUniversities,
      totalCourses,
      approvedCourses,
      pendingCourses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get recent activities
const getRecentActivities = async (req, res) => {
  try {
    const recentCourses = await Course.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('teacher', 'name')
      .populate('university', 'name');

    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email createdAt');

    res.json({
      recentCourses,
      recentStudents
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getPendingCourses, 
  updateCourseStatus, 
  getPlatformStats, 
  getRecentActivities 
};
