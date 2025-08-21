const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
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
  universityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University',
    required: true
  },
  role: {
    type: String,
    default: 'teacher',
    enum: ['teacher']
  },
  profile: {
    photo: String,
    idProof: String,
    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      bankName: String,
      accountHolderName: String
    },
    upiId: String,
    bio: String,
    specialization: [String],
    experience: Number,
    education: [{
      degree: String,
      institution: String,
      year: Number
    }]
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
  totalEarnings: {
    type: Number,
    default: 0
  },
  pendingSettlement: {
    type: Number,
    default: 0
  },
  lastLogin: Date
}, {
  timestamps: true
});

teacherSchema.index({ email: 1 });
teacherSchema.index({ phone: 1 });
teacherSchema.index({ universityId: 1 });
teacherSchema.index({ role: 1 });
teacherSchema.index({ isApproved: 1 });

module.exports = mongoose.model('Teacher', teacherSchema);
