const mongoose = require('mongoose');

const subAdminSchema = new mongoose.Schema({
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
    default: 'sub_admin',
    enum: ['sub_admin']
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
    enum: ['manage_teachers', 'manage_students', 'manage_universities', 'approve_courses', 'upload_certificates', 'bulk_notifications', 'export_analytics']
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SuperAdmin',
    required: true
  }
}, {
  timestamps: true
});

subAdminSchema.index({ email: 1 });
subAdminSchema.index({ phone: 1 });
subAdminSchema.index({ role: 1 });
subAdminSchema.index({ createdBy: 1 });

module.exports = mongoose.model('SubAdmin', subAdminSchema);
