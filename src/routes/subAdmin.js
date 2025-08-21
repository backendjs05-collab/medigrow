const express = require('express');
const router = express.Router();
const { getTeachers, getStudents, getPendingCourses, updateCourseStatus } = require('../controllers/subAdminController');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Sub Admin routes - need authentication and sub_admin role
router.get('/teachers', authenticateToken, checkRole(['sub_admin']), getTeachers);
router.get('/students', authenticateToken, checkRole(['sub_admin']), getStudents);
router.get('/pending-courses', authenticateToken, checkRole(['sub_admin']), getPendingCourses);
router.put('/courses/:courseId/status', authenticateToken, checkRole(['sub_admin']), updateCourseStatus);

module.exports = router;
