const Course = require('../models/Course');
const Category = require('../models/Category');
const Teacher = require('../models/Teacher');
const University = require('../models/University');
const Student = require('../models/Student');

// Homepage data
const getHomeData = async (req, res) => {
  try {
    const featuredCourses = await Course.find({ status: 'approved', featured: true })
      .populate('teacher', 'name')
      .populate('university', 'name')
      .limit(6);

    const categories = await Category.find().limit(8);
    const totalStudents = await Student.countDocuments();
    const totalCourses = await Course.countDocuments({ status: 'approved' });
    const totalTeachers = await Teacher.countDocuments();

    res.json({
      featuredCourses,
      categories,
      stats: { totalStudents, totalCourses, totalTeachers }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// About page data
const getAboutData = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalCourses = await Course.countDocuments({ status: 'approved' });
    const totalUniversities = await University.countDocuments();
    const totalTeachers = await Teacher.countDocuments();

    res.json({
      stats: { totalStudents, totalCourses, totalUniversities, totalTeachers },
      description: "Larnik is a leading e-learning platform connecting students with quality education from top universities and teachers worldwide."
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Categories for navigation
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().populate('subCategories');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Search courses
const searchCourses = async (req, res) => {
  try {
    const { q, category, level, price } = req.query;
    
    let query = { status: 'approved' };
    
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (price) {
      if (price === 'free') query.price = 0;
      else if (price === 'paid') query.price = { $gt: 0 };
    }

    const courses = await Course.find(query)
      .populate('teacher', 'name')
      .populate('university', 'name')
      .populate('category', 'name');

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getHomeData, getAboutData, getCategories, searchCourses };
