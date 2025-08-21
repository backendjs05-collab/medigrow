const express = require('express');
const router = express.Router();
const { getHomeData, getAboutData, getCategories, searchCourses } = require('../controllers/homeController');
const { getCourses, getCourse } = require('../controllers/courseController');
const { getBlogs, getBlog } = require('../controllers/blogController');

// Public routes - no authentication needed
router.get('/home', getHomeData);
router.get('/about', getAboutData);
router.get('/categories', getCategories);
router.get('/courses', getCourses);
router.get('/courses/search', searchCourses);
router.get('/courses/:courseId', getCourse);
router.get('/blogs', getBlogs);
router.get('/blogs/:blogId', getBlog);

module.exports = router;
