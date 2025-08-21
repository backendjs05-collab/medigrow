const mongoose = require('mongoose');

const universityStaffSchema = new mongoose.Schema({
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
    required: true
  },
  universityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University',
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: ['admin', 'finance_officer', 'course_manager', 'certificate_approver']
  },
  permissions: [{
    type: String,
    enum: ['manage_courses', 'manage_teachers', 'manage_students', 'approve_certificates', 'manage_finances', 'upload_documents']
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

universityStaffSchema.index({ email: 1 });
universityStaffSchema.index({ universityId: 1 });
universityStaffSchema.index({ role: 1 });

module.exports = mongoose.model('UniversityStaff', universityStaffSchema);
