const mongoose = require('mongoose');

const superAdminSchema = new mongoose.Schema({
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
  role: {
    type: String,
    default: 'super_admin',
    enum: ['super_admin']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  permissions: [{
    type: String,
    enum: ['manage_teachers', 'manage_students', 'manage_universities', 'manage_referrals', 'manage_sub_admins', 'approve_courses', 'upload_certificates', 'bulk_notifications', 'approve_settlements', 'export_analytics']
  }]
}, {
  timestamps: true
});

superAdminSchema.index({ email: 1 });
superAdminSchema.index({ phone: 1 });
superAdminSchema.index({ role: 1 });

module.exports = mongoose.model('SuperAdmin', superAdminSchema);
