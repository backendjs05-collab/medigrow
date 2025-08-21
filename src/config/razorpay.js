// RAZORPAY CONFIGURATION TEMPORARILY DISABLED - SKIPPING PAYMENT FOR NOW
/*
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

module.exports = razorpay;
*/

// Temporary placeholder - Payment functionality disabled
const razorpay = {
  orders: {
    create: async () => {
      throw new Error('Payment functionality temporarily disabled');
    }
  },
  payments: {
    capture: async () => {
      throw new Error('Payment functionality temporarily disabled');
    },
    refund: async () => {
      throw new Error('Payment functionality temporarily disabled');
    }
  }
};

module.exports = razorpay;
