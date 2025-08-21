const University = require('../models/University');
const Course = require('../models/Course');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

// Get university profile
const getProfile = async (req, res) => {
  try {
    const universityId = req.user.id;
    const university = await University.findById(universityId).select('-password');
    
    if (!university) {
      return res.status(404).json({ error: 'University not found' });
    }

    res.json(university);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get university courses
const getCourses = async (req, res) => {
  try {
    const universityId = req.user.id;
    const courses = await Course.find({ university: universityId })
      .populate('teacher', 'name')
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get university teachers
const getTeachers = async (req, res) => {
  try {
    const universityId = req.user.id;
    const teachers = await Teacher.find({ university: universityId })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get university students
const getStudents = async (req, res) => {
  try {
    const universityId = req.user.id;
    const students = await Student.find({ university: universityId })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getProfile, getCourses, getTeachers, getStudents };
