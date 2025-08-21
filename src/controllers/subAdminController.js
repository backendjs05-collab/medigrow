const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const { sendEmail } = require('../config/email');

// Get teachers list
const getTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().select('-password').sort({ createdAt: -1 });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get students list
const getStudents = async (req, res) => {
  try {
    const students = await Student.find().select('-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get courses for approval
const getPendingCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'pending' })
      .populate('teacher', 'name email')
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

module.exports = { getTeachers, getStudents, getPendingCourses, updateCourseStatus };
