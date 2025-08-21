const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const publicRoutes = require('./src/routes/public');
const authRoutes = require('./src/routes/auth');
const studentRoutes = require('./src/routes/student');
const superAdminRoutes = require('./src/routes/superAdmin');
const subAdminRoutes = require('./src/routes/subAdmin');
const teacherRoutes = require('./src/routes/teacher');
const referralRoutes = require('./src/routes/referral');
const universityRoutes = require('./src/routes/university');
const connectDB = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Larnik E-Learning Backend is running' });
});

// API Routes - Clean, organized by functionality
app.use('/api', publicRoutes);           // Public: home, courses, blogs
app.use('/api/auth', authRoutes);        // Authentication: login, signup, OTP
app.use('/api/student', studentRoutes);  // Student: profile, dashboard, learning
app.use('/api/super-admin', superAdminRoutes); // Super Admin: platform management
app.use('/api/sub-admin', subAdminRoutes);     // Sub Admin: basic admin functions
app.use('/api/teacher', teacherRoutes);        // Teacher: course management
app.use('/api/referral', referralRoutes);      // Referral Partner: referrals
app.use('/api/university', universityRoutes);  // University: institution management

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Database connection
// mongoose.connect(process.env.MONGODB_URI, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// })
// .then(() => {
//   console.log('Connected to MongoDB');
//   app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//   });
// })
// .catch((err) => {
//   console.error('MongoDB connection error:', err);
//   process.exit(1);
// });
connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
module.exports = app;
