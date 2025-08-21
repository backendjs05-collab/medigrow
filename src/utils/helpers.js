const crypto = require('crypto');

const generateReferralCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

const calculateCommission = (amount, tier) => {
  const rates = {
    bronze: 0.01, // 1%
    silver: 0.03, // 3%
    gold: 0.05,   // 5%
    platinum: 0.10 // 10%
  };
  
  return amount * (rates[tier] || rates.bronze);
};

const updateTier = (totalReferrals) => {
  if (totalReferrals >= 100) return 'platinum';
  if (totalReferrals >= 50) return 'gold';
  if (totalReferrals >= 20) return 'silver';
  return 'bronze';
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
};

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

const generateUniqueId = (prefix = 'ID') => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const sanitizeObject = (obj) => {
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && value !== '') {
      sanitized[key] = value;
    }
  }
  return sanitized;
};

module.exports = {
  generateReferralCode,
  calculateCommission,
  updateTier,
  formatCurrency,
  validateEmail,
  validatePhone,
  generateUniqueId,
  sanitizeObject
};
