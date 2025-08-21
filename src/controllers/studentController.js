const Student = require('../models/Student');
const Course = require('../models/Course');
const Payment = require('../models/Payment');

// Get student profile
const getProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const student = await Student.findById(studentId).select('-password');
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update student profile
const updateProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { name, email, phone, avatar } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (name) student.name = name;
    if (email) student.email = email;
    if (phone) student.phone = phone;
    if (avatar) student.avatar = avatar;

    await student.save();
    res.json({ message: 'Profile updated successfully', student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student dashboard data
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const enrollments = await Payment.find({ student: studentId, status: 'completed' })
      .populate('course', 'title thumbnail')
      .sort({ completedAt: -1 })
      .limit(5);

    const totalEnrollments = await Payment.countDocuments({ student: studentId, status: 'completed' });
    const totalSpent = await Payment.aggregate([
      { $match: { student: studentId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      recentEnrollments: enrollments,
      totalEnrollments,
      totalSpent: totalSpent[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Submit course review
const submitReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;
    const studentId = req.user.id;

    const enrollment = await Payment.findOne({ 
      student: studentId, 
      course: courseId, 
      status: 'completed' 
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Add review to course
    const review = {
      student: studentId,
      rating,
      comment,
      date: new Date()
    };

    course.reviews.push(review);
    
    // Update average rating
    const totalRating = course.reviews.reduce((sum, r) => sum + r.rating, 0);
    course.averageRating = totalRating / course.reviews.length;
    
    await course.save();

    res.json({ message: 'Review submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getProfile, updateProfile, getDashboard, submitReview };
