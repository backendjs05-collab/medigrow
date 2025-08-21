const express = require('express');
const router = express.Router();
const { getPendingCourses, updateCourseStatus, getPlatformStats, getRecentActivities } = require('../controllers/adminController');
const { getAllPayments, getPaymentStats, getTeacherSettlements, processSettlement } = require('../controllers/financeController');
const { createBlog, updateBlog, publishBlog } = require('../controllers/blogController');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Super Admin routes - need authentication and super_admin role
router.get('/pending-courses', authenticateToken, checkRole(['super_admin']), getPendingCourses);
router.put('/courses/:courseId/status', authenticateToken, checkRole(['super_admin']), updateCourseStatus);
router.get('/stats', authenticateToken, checkRole(['super_admin']), getPlatformStats);
router.get('/activities', authenticateToken, checkRole(['super_admin']), getRecentActivities);

// Finance management
router.get('/payments', authenticateToken, checkRole(['super_admin']), getAllPayments);
router.get('/payment-stats', authenticateToken, checkRole(['super_admin']), getPaymentStats);
router.get('/settlements', authenticateToken, checkRole(['super_admin']), getTeacherSettlements);
router.post('/settlements', authenticateToken, checkRole(['super_admin']), processSettlement);

// Blog management
router.post('/blogs', authenticateToken, checkRole(['super_admin']), createBlog);
router.put('/blogs/:blogId', authenticateToken, checkRole(['super_admin']), updateBlog);
router.post('/blogs/:blogId/publish', authenticateToken, checkRole(['super_admin']), publishBlog);

module.exports = router;
