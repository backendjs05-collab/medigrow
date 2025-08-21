const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true
  },
  role: {
    type: String,
    default: 'student',
    enum: ['student']
  },
  loginPreference: {
    type: String,
    enum: ['sms', 'email'],
    default: 'sms'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  profile: {
    photo: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      pincode: String
    },
    education: {
      currentLevel: String,
      institution: String,
      year: Number
    }
  },
  enrolledCourses: [{
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0
    },
    completedModules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }],
    completedAt: Date,
    certificateGenerated: {
      type: Boolean,
      default: false
    }
  }],
  referralCode: {
    type: String,
    unique: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReferralPartner'
  },
  totalSpent: {
    type: Number,
    default: 0
  },
  lastLogin: Date
}, {
  timestamps: true
});

studentSchema.index({ email: 1 });
studentSchema.index({ phone: 1 });
studentSchema.index({ role: 1 });
studentSchema.index({ referralCode: 1 });
studentSchema.index({ referredBy: 1 });

module.exports = mongoose.model('Student', studentSchema);
