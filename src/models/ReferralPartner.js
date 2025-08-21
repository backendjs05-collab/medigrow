const mongoose = require('mongoose');

const referralPartnerSchema = new mongoose.Schema({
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
    default: 'referral_partner',
    enum: ['referral_partner']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  profile: {
    photo: String,
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      pincode: String
    },
    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      bankName: String,
      accountHolderName: String
    },
    upiId: String
  },
  referralCode: {
    type: String,
    unique: true,
    required: true
  },
  tier: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  },
  commissionRate: {
    type: Number,
    default: 0.01 // 1% for bronze tier
  },
  totalReferrals: {
    type: Number,
    default: 0
  },
  successfulReferrals: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  pendingSettlement: {
    type: Number,
    default: 0
  },
  wallet: {
    balance: {
      type: Number,
      default: 0
    },
    transactions: [{
      type: {
        type: String,
        enum: ['credit', 'debit']
      },
      amount: Number,
      description: String,
      date: {
        type: Date,
        default: Date.now
      }
    }]
  },
  referredStudents: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    referredAt: {
      type: Date,
      default: Date.now
    },
    commissionEarned: Number,
    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled'],
      default: 'pending'
    }
  }],
  lastLogin: Date
}, {
  timestamps: true
});

referralPartnerSchema.index({ email: 1 });
referralPartnerSchema.index({ phone: 1 });
referralPartnerSchema.index({ role: 1 });
referralPartnerSchema.index({ referralCode: 1 });
referralPartnerSchema.index({ tier: 1 });

module.exports = mongoose.model('ReferralPartner', referralPartnerSchema);
