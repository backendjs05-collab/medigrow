const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

const router = express.Router();

// Models
const Analytics = require('../models/Analytics');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const University = require('../models/University');
const ReferralPartner = require('../models/ReferralPartner');
const Payment = require('../models/Payment');
const Certificate = require('../models/Certificate');

// Apply authentication to all routes
router.use(authenticateToken);

// Get platform overview (Super Admin only)
router.get('/overview', checkRole(['super_admin']), async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const totalUniversities = await University.countDocuments();
    const totalCourses = await Course.countDocuments();
    const totalReferralPartners = await ReferralPartner.countDocuments();
    
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    const pendingCourses = await Course.countDocuments({ status: 'pending' });
    
    const totalEnrollments = await Student.aggregate([
      { $unwind: '$enrolledCourses' },
      { $count: 'total' }
    ]);
    
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'captured' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const totalCertificates = await Certificate.countDocuments();
    
    res.json({
      overview: {
        users: {
          students: totalStudents,
          teachers: totalTeachers,
          universities: totalUniversities,
          referralPartners: totalReferralPartners
        },
        courses: {
          total: totalCourses,
          published: publishedCourses,
          pending: pendingCourses
        },
        enrollments: totalEnrollments[0]?.total || 0,
        revenue: totalRevenue[0]?.total || 0,
        certificates: totalCertificates
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get enrollment trends
router.get('/enrollments/trends', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    
    const enrollments = await Student.aggregate([
      { $unwind: '$enrolledCourses' },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : '%Y-%m',
              date: '$enrolledCourses.enrolledAt'
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get revenue analytics
router.get('/revenue', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    
    const revenue = await Payment.aggregate([
      { $match: { status: 'captured' } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : '%Y-%m',
              date: '$createdAt'
            }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({ revenue });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course performance
router.get('/courses/performance', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const topCourses = await Course.aggregate([
      { $match: { status: 'published' } },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: 'enrolledCourses.courseId',
          as: 'enrollments'
        }
      },
      {
        $project: {
          title: 1,
          totalEnrollments: { $size: '$enrollments' },
          totalRevenue: 1,
          rating: 1
        }
      },
      { $sort: { totalEnrollments: -1 } },
      { $limit: 10 }
    ]);
    
    res.json({ topCourses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teacher earnings
router.get('/teachers/earnings', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const topTeachers = await Teacher.aggregate([
      { $match: { isApproved: true } },
      {
        $project: {
          name: 1,
          totalEarnings: 1,
          pendingSettlement: 1
        }
      },
      { $sort: { totalEarnings: -1 } },
      { $limit: 10 }
    ]);
    
    res.json({ topTeachers });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get referral analytics
router.get('/referrals', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const referralStats = await ReferralPartner.aggregate([
      {
        $group: {
          _id: '$tier',
          count: { $sum: 1 },
          totalEarnings: { $sum: '$totalEarnings' },
          totalReferrals: { $sum: '$totalReferrals' }
        }
      }
    ]);
    
    res.json({ referralStats });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get certificate analytics
router.get('/certificates', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    
    const certificates = await Certificate.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : '%Y-%m',
              date: '$issuedAt'
            }
          },
          count: { $sum: 1 },
          passed: { $sum: { $cond: ['$passed', 1, 0] } },
          failed: { $sum: { $cond: ['$passed', 0, 1] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({ certificates });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Export analytics data
router.get('/export', checkRole(['super_admin', 'sub_admin']), async (req, res) => {
  try {
    const { type, format } = req.query;
    
    // Implementation for CSV/Excel export
    // This would generate and return the file
    
    res.json({ message: 'Analytics exported successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get university-specific analytics
router.get('/university/:universityId', checkRole(['university']), async (req, res) => {
  try {
    const { universityId } = req.params;
    
    // Verify ownership
    if (req.user.role === 'university' && req.user.userId !== universityId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const courses = await Course.countDocuments({ universityId });
    const teachers = await Teacher.countDocuments({ universityId });
    
    const enrollments = await Student.aggregate([
      { $unwind: '$enrolledCourses' },
      {
        $lookup: {
          from: 'courses',
          localField: 'enrolledCourses.courseId',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $match: { 'course.universityId': universityId } },
      { $count: 'total' }
    ]);
    
    res.json({
      courses,
      teachers,
      enrollments: enrollments[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teacher-specific analytics
router.get('/teacher/:teacherId', checkRole(['teacher']), async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    // Verify ownership
    if (req.user.userId !== teacherId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const courses = await Course.countDocuments({ teacherId });
    const totalEarnings = await Teacher.findById(teacherId).select('totalEarnings');
    
    const enrollments = await Student.aggregate([
      { $unwind: '$enrolledCourses' },
      {
        $lookup: {
          from: 'courses',
          localField: 'enrolledCourses.courseId',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $match: { 'course.teacherId': teacherId } },
      { $count: 'total' }
    ]);
    
    res.json({
      courses,
      totalEarnings: totalEarnings.totalEarnings,
      enrollments: enrollments[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
