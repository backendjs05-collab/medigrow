const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  razorpayOrderId: {
    type: String,
    required: true,
    unique: true
  },
  razorpayPaymentId: String,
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
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  status: {
    type: String,
    enum: ['pending', 'captured', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: String,
  refundAmount: Number,
  refundReason: String,
  refundedAt: Date,
  referralPartnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReferralPartner'
  },
  referralCommission: Number,
  metadata: Object
}, {
  timestamps: true
});

paymentSchema.index({ razorpayOrderId: 1 });
paymentSchema.index({ studentId: 1 });
paymentSchema.index({ courseId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ referralPartnerId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
