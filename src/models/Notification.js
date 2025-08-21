const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['sms', 'email', 'push'],
    required: true
  },
  recipients: [{
    userId: mongoose.Schema.Types.ObjectId,
    userModel: {
      type: String,
      enum: ['Student', 'Teacher', 'University', 'ReferralPartner']
    },
    sent: {
      type: Boolean,
      default: false
    },
    sentAt: Date,
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending'
    }
  }],
  filters: {
    roles: [String],
    universities: [mongoose.Schema.Types.ObjectId],
    courses: [mongoose.Schema.Types.ObjectId]
  },
  scheduledAt: Date,
  sentAt: Date,
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sending', 'completed', 'failed'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SuperAdmin',
    required: true
  },
  totalRecipients: {
    type: Number,
    default: 0
  },
  successCount: {
    type: Number,
    default: 0
  },
  failureCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

notificationSchema.index({ status: 1 });
notificationSchema.index({ scheduledAt: 1 });
notificationSchema.index({ createdBy: 1 });
notificationSchema.index({ type: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
