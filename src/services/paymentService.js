// PAYMENT SERVICE TEMPORARILY DISABLED - SKIPPING RAZORPAY FOR NOW
/*
const razorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const Wallet = require('../models/Wallet');
const ReferralPartner = require('../models/ReferralPartner');

class PaymentService {
  async createOrder(amount, currency = 'INR', receipt) {
    try {
      const options = {
        amount: amount * 100, // Razorpay expects amount in paise
        currency,
        receipt,
        payment_capture: 0 // Manual capture
      };

      const order = await razorpay.orders.create(options);
      return order;
    } catch (error) {
      console.error('Order creation error:', error);
      throw error;
    }
  }

  async capturePayment(paymentId, amount) {
    try {
      const payment = await razorpay.payments.capture(paymentId, amount * 100);
      return payment;
    } catch (error) {
      console.error('Payment capture error:', error);
      throw error;
    }
  }

  async processPayment(paymentData) {
    try {
      const { razorpayOrderId, razorpayPaymentId, studentId, courseId, amount, referralPartnerId } = paymentData;

      // Create payment record
      const payment = new Payment({
        razorpayOrderId,
        razorpayPaymentId,
        studentId,
        courseId,
        amount,
        status: 'captured'
      });

      // Calculate referral commission if applicable
      if (referralPartnerId) {
        const referralPartner = await ReferralPartner.findById(referralPartnerId);
        if (referralPartner) {
          const commission = amount * referralPartner.commissionRate;
          payment.referralPartnerId = referralPartnerId;
          payment.referralCommission = commission;

          // Update referral partner wallet
          await this.updateReferralWallet(referralPartnerId, commission, 'referral_commission');
        }
      }

      await payment.save();
      return payment;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  async refundPayment(paymentId, amount, reason) {
    try {
      const refund = await razorpay.payments.refund(paymentId, {
        amount: amount * 100,
        notes: { reason }
      });

      // Update payment record
      await Payment.findOneAndUpdate(
        { razorpayPaymentId: paymentId },
        {
          status: 'refunded',
          refundAmount: amount,
          refundReason: reason,
          refundedAt: new Date()
        }
      );

      return refund;
    } catch (error) {
      console.error('Refund error:', error);
      throw error;
    }
  }

  async updateReferralWallet(referralPartnerId, amount, reference) {
    try {
      let wallet = await Wallet.findOne({ userId: referralPartnerId, userModel: 'ReferralPartner' });
      
      if (!wallet) {
        wallet = new Wallet({
          userId: referralPartnerId,
          userModel: 'ReferralPartner',
          balance: 0
        });
      }

      wallet.balance += amount;
      wallet.transactions.push({
        type: 'credit',
        amount,
        description: 'Referral commission',
        reference,
        referenceId: referralPartnerId
      });

      await wallet.save();
    } catch (error) {
      console.error('Wallet update error:', error);
      throw error;
    }
  }

  async getPaymentStatus(orderId) {
    try {
      const payment = await Payment.findOne({ razorpayOrderId: orderId });
      return payment ? payment.status : null;
    } catch (error) {
      console.error('Payment status check error:', error);
      throw error;
    }
  }
}

module.exports = new PaymentService();
*/

// Temporary placeholder service - Payment functionality disabled
class PaymentService {
  async createOrder() {
    throw new Error('Payment functionality temporarily disabled');
  }
  
  async capturePayment() {
    throw new Error('Payment functionality temporarily disabled');
  }
  
  async processPayment() {
    throw new Error('Payment functionality temporarily disabled');
  }
  
  async refundPayment() {
    throw new Error('Payment functionality temporarily disabled');
  }
  
  async updateReferralWallet() {
    throw new Error('Payment functionality temporarily disabled');
  }
  
  async getPaymentStatus() {
    throw new Error('Payment functionality temporarily disabled');
  }
}

module.exports = new PaymentService();
