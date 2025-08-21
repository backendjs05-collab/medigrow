// PAYMENT FUNCTIONALITY TEMPORARILY DISABLED - SKIPPING RAZORPAY FOR NOW
/*
const razorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const Course = require('../models/Course');
const Student = require('../models/Student');
const { generateCertificate, sendCertificateEmail } = require('../services/certificateService');

// Create payment order
const createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course || course.status !== 'approved') {
      return res.status(404).json({ error: 'Course not found' });
    }

    const existingPayment = await Payment.findOne({ student: studentId, course: courseId });
    if (existingPayment) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    const options = {
      amount: course.price * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `course_${courseId}_${studentId}`,
      notes: {
        courseId,
        studentId
      }
    };

    const order = await razorpay.orders.create(options);
    
    const payment = new Payment({
      student: studentId,
      course: courseId,
      amount: course.price,
      orderId: order.id,
      status: 'pending'
    });
    await payment.save();

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Verify payment
const verifyPayment = async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;
    const studentId = req.user.id;

    const payment = await Payment.findOne({ orderId, student: studentId });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Verify signature
    const text = orderId + '|' + paymentId;
    const crypto = require('crypto');
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (generatedSignature !== signature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    payment.status = 'completed';
    payment.paymentId = paymentId;
    payment.completedAt = new Date();
    await payment.save();

    res.json({ message: 'Payment successful', enrollmentId: payment._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student enrollments
const getEnrollments = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const enrollments = await Payment.find({ student: studentId, status: 'completed' })
      .populate('course', 'title thumbnail price')
      .sort({ completedAt: -1 });

    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Request certificate
const requestCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const payment = await Payment.findOne({ 
      student: studentId, 
      course: courseId, 
      status: 'completed' 
    });

    if (!payment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const course = await Course.findById(courseId).populate('teacher');
    const student = await Student.findById(studentId);

    const certificate = await generateCertificate(student, course);
    await sendCertificateEmail(student.email, certificate, course.title);

    res.json({ message: 'Certificate sent to your email' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
*/

// Temporary placeholder functions - Payment functionality disabled
const createOrder = async (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
};

const verifyPayment = async (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
};

const getEnrollments = async (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
};

const requestCertificate = async (req, res) => {
  res.status(503).json({ message: 'Payment functionality temporarily disabled' });
};

module.exports = { createOrder, verifyPayment, getEnrollments, requestCertificate };
