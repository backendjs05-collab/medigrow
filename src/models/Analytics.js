const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true
  },
  metrics: {
    totalUsers: {
      students: Number,
      teachers: Number,
      universities: Number,
      referralPartners: Number
    },
    courses: {
      total: Number,
      published: Number,
      pending: Number,
      approved: Number
    },
    enrollments: {
      total: Number,
      new: Number,
      completed: Number
    },
    revenue: {
      total: Number,
      courseSales: Number,
      referralCommissions: Number
    },
    certificates: {
      total: Number,
      generated: Number
    },
    payments: {
      total: Number,
      successful: Number,
      failed: Number,
      refunded: Number
    }
  },
  topCourses: [{
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    enrollments: Number,
    revenue: Number
  }],
  topTeachers: [{
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher'
    },
    earnings: Number,
    courses: Number
  }],
  topUniversities: [{
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University'
    },
    courses: Number,
    revenue: Number
  }]
}, {
  timestamps: true
});

analyticsSchema.index({ date: 1, type: 1 });
analyticsSchema.index({ type: 1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
