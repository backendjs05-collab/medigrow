const ReferralPartner = require('../models/ReferralPartner');
const Student = require('../models/Student');
const Payment = require('../models/Payment');
const Wallet = require('../models/Wallet');

// Get referral partner profile
const getProfile = async (req, res) => {
  try {
    const partnerId = req.user.id;
    const partner = await ReferralPartner.findById(partnerId).select('-password');
    
    if (!partner) {
      return res.status(404).json({ error: 'Referral partner not found' });
    }

    res.json(partner);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get referral statistics
const getReferralStats = async (req, res) => {
  try {
    const partnerId = req.user.id;
    
    const totalReferrals = await Student.countDocuments({ referralPartner: partnerId });
    const totalEarnings = await Wallet.aggregate([
      { $match: { user: partnerId, type: 'referral_commission' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const recentReferrals = await Student.find({ referralPartner: partnerId })
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalReferrals,
      totalEarnings: totalEarnings[0]?.total || 0,
      recentReferrals
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get referral link
const getReferralLink = async (req, res) => {
  try {
    const partnerId = req.user.id;
    const partner = await ReferralPartner.findById(partnerId);
    
    if (!partner) {
      return res.status(404).json({ error: 'Referral partner not found' });
    }

    const referralLink = `${process.env.FRONTEND_URL}/signup?ref=${partner.referralCode}`;
    res.json({ referralLink, referralCode: partner.referralCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get wallet balance
const getWalletBalance = async (req, res) => {
  try {
    const partnerId = req.user.id;
    
    const wallet = await Wallet.findOne({ user: partnerId, type: 'referral_commission' });
    const balance = wallet ? wallet.balance : 0;

    res.json({ balance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getProfile, 
  getReferralStats, 
  getReferralLink, 
  getWalletBalance 
};
