const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  universityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  passed: {
    type: Boolean,
    required: true
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  pdfFile: String,
  qrCode: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

certificateSchema.index({ certificateId: 1 });
certificateSchema.index({ studentId: 1 });
certificateSchema.index({ courseId: 1 });
certificateSchema.index({ teacherId: 1 });
certificateSchema.index({ universityId: 1 });

module.exports = mongoose.model('Certificate', certificateSchema);
