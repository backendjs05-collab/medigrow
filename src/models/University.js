const mongoose = require('mongoose');

const universitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true,
    unique: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    pincode: String
  },
  website: String,
  logo: String,
  role: {
    type: String,
    default: 'university',
    enum: ['university']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SuperAdmin'
  },
  approvedAt: Date,
  staff: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UniversityStaff'
    },
    role: {
      type: String,
      enum: ['admin', 'finance_officer', 'course_manager', 'certificate_approver']
    },
    permissions: [String]
  }],
  documents: [{
    name: String,
    file: String,
    type: {
      type: String,
      enum: ['mou', 'certificate', 'other']
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  lastLogin: Date
}, {
  timestamps: true
});

universitySchema.index({ email: 1 });
universitySchema.index({ phone: 1 });
universitySchema.index({ role: 1 });
universitySchema.index({ isApproved: 1 });

module.exports = mongoose.model('University', universitySchema);
