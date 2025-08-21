// PAYMENT ROUTES TEMPORARILY DISABLED - SKIPPING RAZORPAY FOR NOW
/*
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const paymentService = require('../services/paymentService');
const Course = require('../models/Course');
const Student = require('../models/Student');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Create payment order
router.post('/create-order', async (req, res) => {
  try {
    const { courseId, referralCode } = req.body;
    const { userId } = req.user;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.status !== 'published') {
      return res.status(400).json({ message: 'Course is not available for purchase' });
    }

    const amount = course.discountedPrice || course.price;
    const receipt = `course_${courseId}_${userId}`;

    const order = await paymentService.createOrder(amount, 'INR', receipt);

    res.json({
      message: 'Order created successfully',
      orderId: order.id,
      amount: order.amount / 100,
      currency: order.currency
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Capture payment
router.post('/capture', async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, courseId, referralCode } = req.body;
    const { userId } = req.user;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const amount = course.discountedPrice || course.price;

    // Capture payment with Razorpay
    const payment = await paymentService.capturePayment(razorpayPaymentId, amount);

    if (payment.status === 'captured') {
      // Process payment in our system
      const paymentData = {
        razorpayOrderId,
        razorpayPaymentId,
        studentId: userId,
        courseId,
        amount,
        referralPartnerId: referralCode ? await getReferralPartnerId(referralCode) : null
      };

      const processedPayment = await paymentService.processPayment(paymentData);

      // Enroll student in course
      await enrollStudentInCourse(userId, courseId);

      res.json({
        message: 'Payment successful',
        payment: processedPayment
      });
    } else {
      res.status(400).json({ message: 'Payment capture failed' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Payment webhook
router.post('/webhook', async (req, res) => {
  try {
    const { event, payload } = req.body;

    if (event === 'payment.captured') {
      const { id, order_id, amount } = payload.payment.entity;
      
      // Verify payment signature
      // Update payment status
      // Process enrollment
    }

    res.json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ message: 'Webhook error' });
  }
});

// Refund payment
router.post('/refund', async (req, res) => {
  try {
    const { paymentId, amount, reason } = req.body;
    const { userId } = req.user;

    // Verify user owns this payment
    const payment = await paymentService.getPaymentStatus(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const refund = await paymentService.refundPayment(paymentId, amount, reason);

    res.json({
      message: 'Refund processed successfully',
      refund
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get payment status
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const status = await paymentService.getPaymentStatus(orderId);
    
    res.json({ status });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper functions
async function getReferralPartnerId(referralCode) {
  // Implementation to get referral partner ID from code
  return null;
}

async function enrollStudentInCourse(studentId, courseId) {
  // Implementation to enroll student in course
}

module.exports = router;
*/

// Temporary placeholder routes - Payment functionality disabled
const express = require('express');
const router = express.Router();

router.post('/create-order', (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

router.post('/capture', (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

router.post('/webhook', (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

router.post('/refund', (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

router.get('/status/:orderId', (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
});

module.exports = router;
