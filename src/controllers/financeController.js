const Payment = require('../models/Payment');
const Wallet = require('../models/Wallet');
const Course = require('../models/Course');
const Teacher = require('../models/Teacher');

// Get all payments
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('student', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get payment statistics
const getPaymentStats = async (req, res) => {
  try {
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { 
        _id: { 
          year: { $year: '$completedAt' }, 
          month: { $month: '$completedAt' } 
        }, 
        total: { $sum: '$amount' } 
      }},
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get teacher settlements
const getTeacherSettlements = async (req, res) => {
  try {
    const settlements = await Wallet.aggregate([
      { $match: { type: 'teacher_settlement' } },
      { $lookup: { from: 'teachers', localField: 'user', foreignField: '_id', as: 'teacher' } },
      { $unwind: '$teacher' },
      { $project: { 
        teacherName: '$teacher.name', 
        amount: '$amount', 
        date: '$createdAt' 
      }}
    ]);

    res.json(settlements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Process teacher settlement
const processSettlement = async (req, res) => {
  try {
    const { teacherId, amount } = req.body;

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    const settlement = new Wallet({
      user: teacherId,
      type: 'teacher_settlement',
      amount,
      description: 'Teacher settlement payment'
    });

    await settlement.save();
    res.json({ message: 'Settlement processed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getAllPayments, 
  getPaymentStats, 
  getTeacherSettlements, 
  processSettlement 
};
