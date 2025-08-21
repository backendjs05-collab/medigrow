const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'userModel'
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Teacher', 'ReferralPartner']
  },
  balance: {
    type: Number,
    default: 0,
    min: 0
  },
  transactions: [{
    type: {
      type: String,
      enum: ['credit', 'debit']
    },
    amount: Number,
    description: String,
    reference: {
      type: String,
      enum: ['course_sale', 'referral_commission', 'settlement', 'refund', 'adjustment']
    },
    referenceId: mongoose.Schema.Types.ObjectId,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  pendingSettlement: {
    type: Number,
    default: 0
  },
  lastSettlement: Date
}, {
  timestamps: true
});

walletSchema.index({ userId: 1, userModel: 1 });
walletSchema.index({ userModel: 1 });

module.exports = mongoose.model('Wallet', walletSchema);
