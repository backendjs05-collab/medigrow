const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getDashboard, submitReview } = require('../controllers/studentController');
const { getCourseContent, getVideo, getNotes, getMCQs, submitMCQ } = require('../controllers/courseController');
// PAYMENT FUNCTIONALITY TEMPORARILY DISABLED
// const { createOrder, verifyPayment, getEnrollments, requestCertificate } = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');

// Student routes - need authentication
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.get('/dashboard', authenticateToken, getDashboard);
router.post('/courses/:courseId/review', authenticateToken, submitReview);

// Course learning
router.get('/courses/:courseId/content', authenticateToken, getCourseContent);
router.get('/videos/:videoId', authenticateToken, getVideo);
router.get('/notes/:notesId', authenticateToken, getNotes);
router.get('/modules/:moduleId/mcqs', authenticateToken, getMCQs);
router.post('/modules/:moduleId/submit-mcq', authenticateToken, submitMCQ);

// PAYMENT ROUTES TEMPORARILY DISABLED
/*
router.post('/payment/create-order', authenticateToken, createOrder);
router.post('/payment/verify', authenticateToken, verifyPayment);
router.get('/enrollments', authenticateToken, getEnrollments);
router.post('/courses/:courseId/certificate', authenticateToken, requestCertificate);
*/

// Temporary placeholder routes - Payment functionality disabled
router.post('/payment/create-order', authenticateToken, (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});
router.post('/payment/verify', authenticateToken, (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});
router.get('/enrollments', authenticateToken, (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});
router.post('/courses/:courseId/certificate', authenticateToken, (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

module.exports = router;
