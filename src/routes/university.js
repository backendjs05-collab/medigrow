const express = require('express');
const router = express.Router();
const { getProfile, getCourses, getTeachers, getStudents } = require('../controllers/universityController');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// University routes - need authentication and university role
router.get('/profile', authenticateToken, checkRole(['university']), getProfile);
router.get('/courses', authenticateToken, checkRole(['university']), getCourses);
router.get('/teachers', authenticateToken, checkRole(['university']), getTeachers);
router.get('/students', authenticateToken, checkRole(['university']), getStudents);

module.exports = router;
