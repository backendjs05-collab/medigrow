const express = require('express');
const router = express.Router();
const { getMyCourses, createCourse, updateCourse, getCourseEnrollments, getEarnings } = require('../controllers/teacherController');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Teacher routes - need authentication and teacher role
router.get('/courses', authenticateToken, checkRole(['teacher']), getMyCourses);
router.post('/courses', authenticateToken, checkRole(['teacher']), createCourse);
router.put('/courses/:courseId', authenticateToken, checkRole(['teacher']), updateCourse);
router.get('/courses/:courseId/enrollments', authenticateToken, checkRole(['teacher']), getCourseEnrollments);
router.get('/earnings', authenticateToken, checkRole(['teacher']), getEarnings);

module.exports = router;
