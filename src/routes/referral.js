const express = require('express');
const router = express.Router();
const { getProfile, getReferralStats, getReferralLink, getWalletBalance } = require('../controllers/referralController');
const { authenticateToken } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Referral Partner routes - need authentication and referral_partner role
router.get('/profile', authenticateToken, checkRole(['referral_partner']), getProfile);
router.get('/stats', authenticateToken, checkRole(['referral_partner']), getReferralStats);
router.get('/referral-link', authenticateToken, checkRole(['referral_partner']), getReferralLink);
router.get('/wallet', authenticateToken, checkRole(['referral_partner']), getWalletBalance);

module.exports = router;
