const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const SuperAdmin = require('../models/SuperAdmin');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const University = require('../models/University');
const ReferralPartner = require('../models/ReferralPartner');
const SubAdmin = require('../models/SubAdmin');
const otpService = require('../services/otpService');

// Login (unified): supports method=password or method=otp for all roles
const login = async (req, res) => {
  try {
    let { role, method, email, phone, password, otp } = req.body;

    // Normalize inputs
    role = (role || '').toLowerCase();
    method = (method || (password ? 'password' : 'otp')).toLowerCase();
    email = typeof email === 'string' ? email.toLowerCase().trim() : email;
    phone = typeof phone === 'string' ? phone.trim() : phone;

    // Validate role
    const allowedRoles = ['student','super_admin','sub_admin','teacher','university','referral_partner'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Resolve model
    const modelByRole = {
      student: Student,
      super_admin: SuperAdmin,
      sub_admin: SubAdmin,
      teacher: Teacher,
      university: University,
      referral_partner: ReferralPartner
    };
    const Model = modelByRole[role];

    // Find user by identifier
    if (!email && !phone) {
      return res.status(400).json({ error: 'email or phone is required' });
    }
    const query = email ? { email } : { phone };
    const user = await Model.findOne(query);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (method === 'password') {
      if (!password) return res.status(400).json({ error: 'password is required' });
      const ok = await bcrypt.compare(password, user.password || '');
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      if (typeof user.isVerified !== 'undefined' && user.isVerified === false) {
        return res.status(403).json({ error: 'Account not verified' });
      }
    } else if (method === 'otp') {
      const storeKey = user._id.toString();
      if (!otp) {
        // Send OTP and exit
        const code = otpService.generateOTP();
        otpService.storeOTP(storeKey, code);
        const preferSms = !!phone;
        const identifier = preferSms ? (user.phone || phone) : (user.email || email);
        const sent = await otpService.sendOTP(identifier, preferSms ? 'sms' : 'email', code);
        if (!sent) return res.status(500).json({ error: 'Failed to send OTP' });
        return res.json({ message: 'OTP sent', via: preferSms ? 'phone' : 'email' });
      }
      // Verify OTP
      const valid = otpService.verifyOTP(storeKey, otp);
      if (!valid) return res.status(400).json({ error: 'Invalid OTP' });
    } else {
      return res.status(400).json({ error: 'Invalid method. Use password or otp' });
    }

    // Issue tokens on success
    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    const refreshToken = jwt.sign({ id: user._id, role }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN });

    return res.json({
      token,
      refreshToken,
      user: { id: user._id, email: user.email, phone: user.phone, role, name: user.name }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Unified signup function for all user types (except sub_admin)
const signup = async (req, res) => {
  try {
    const { role, name, email, phone, password, ...additionalData } = req.body;
    
    // Validate required fields with better error messages
    if (!role) {
      return res.status(400).json({ 
        success: false, 
        error: 'Role is required. Supported roles: student, super_admin, teacher, university, referral_partner' 
      });
    }
    
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name is required and must be at least 2 characters long' 
      });
    }
    
    if (!email || !email.includes('@')) {
      return res.status(400).json({ 
        success: false, 
        error: 'Valid email is required' 
      });
    }
    
    if (!phone || phone.length < 10) {
      return res.status(400).json({ 
        success: false, 
        error: 'Valid phone number is required (minimum 10 digits)' 
      });
    }
    
    if (!password || password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        error: 'Password is required and must be at least 6 characters long' 
      });
    }

    let existingUser;
    let userModel;
    let userData = { name: name.trim(), email: email.toLowerCase().trim(), phone, password: await bcrypt.hash(password, 10) };

    // Handle different user types with if statements
    if (role === 'student') {
      userModel = Student;
      existingUser = await Student.findOne({ $or: [{ email: userData.email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: existingUser.email === userData.email ? 'Email already registered' : 'Phone number already registered' 
        });
      }
      userData.referralCode = additionalData.referralCode;
      
    } else if (role === 'super_admin') {
      userModel = SuperAdmin;
      existingUser = await SuperAdmin.findOne({ $or: [{ email: userData.email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: existingUser.email === userData.email ? 'Email already registered' : 'Phone number already registered' 
        });
      }
      userData.permissions = additionalData.permissions || ['manage_teachers', 'manage_students', 'manage_universities', 'manage_referrals', 'manage_sub_admins', 'approve_courses', 'upload_certificates', 'bulk_notifications', 'approve_settlements', 'export_analytics'];
      
    } else if (role === 'teacher') {
      userModel = Teacher;
      existingUser = await Teacher.findOne({ $or: [{ email: userData.email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: existingUser.email === userData.email ? 'Email already registered' : 'Phone number already registered' 
        });
      }
      
      if (!additionalData.universityId) {
        return res.status(400).json({ 
          success: false, 
          error: 'universityId is required for Teacher' 
        });
      }
      
      try {
        const university = await University.findById(additionalData.universityId);
        if (!university) {
          return res.status(400).json({ 
            success: false, 
            error: 'Invalid University ID. University not found' 
          });
        }
      } catch (error) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid University ID format' 
        });
      }
      
      userData.universityId = additionalData.universityId;
      userData.profile = {
        specialization: additionalData.specialization || [],
        experience: additionalData.experience || 0,
        bio: additionalData.bio || ''
      };
      
    } else if (role === 'university') {
      userModel = University;
      existingUser = await University.findOne({ $or: [{ email: userData.email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: existingUser.email === userData.email ? 'Email already registered' : 'Phone number already registered' 
        });
      }
      
      userData.address = additionalData.address || {};
      userData.website = additionalData.website || '';
      
    } else if (role === 'referral_partner') {
      userModel = ReferralPartner;
      existingUser = await ReferralPartner.findOne({ $or: [{ email: userData.email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          error: existingUser.email === userData.email ? 'Email already registered' : 'Phone number already registered' 
        });
      }
      
      const referralCode = generateReferralCode();
      userData.referralCode = referralCode;
      userData.profile = {
        address: additionalData.address || {},
        bankDetails: additionalData.bankDetails || {},
        upiId: additionalData.upiId || ''
      };
      
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid role. Supported roles: student, super_admin, teacher, university, referral_partner' 
      });
    }

    const newUser = new userModel(userData);
    await newUser.save();

    let message = `${role.charAt(0).toUpperCase() + role.slice(1)} registered successfully`;
    
    if (role === 'teacher' || role === 'university') {
      message += '. Pending approval from Super Admin.';
    }
    
    if (role === 'referral_partner') {
      message += ` Referral Code: ${userData.referralCode}`;
    }

    res.status(201).json({ 
      success: true, 
      message, 
      userId: newUser._id,
      role: role,
      email: userData.email
    });
    
  } catch (error) {
    console.error('Signup error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        success: false, 
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
      });
    }
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error. Please try again later.' 
    });
  }
};

// Create sub-admin (only Super Admin can do this)
const createSubAdmin = async (req, res) => {
  try {
    const { name, email, phone, password, permissions } = req.body;
    
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email, phone, and password are required' 
      });
    }
    
    const existingSubAdmin = await SubAdmin.findOne({ $or: [{ email }, { phone }] });
    if (existingSubAdmin) {
      return res.status(400).json({ 
        success: false, 
        error: existingSubAdmin.email === email ? 'Email already registered' : 'Phone number already registered' 
      });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const subAdmin = new SubAdmin({ 
      name: name.trim(), 
      email: email.toLowerCase().trim(), 
      phone, 
      password: hashedPassword, 
      permissions: permissions || ['manage_teachers', 'manage_students', 'manage_universities', 'approve_courses', 'upload_certificates', 'bulk_notifications', 'export_analytics'],
      createdBy: req.user.id
    });
    
    await subAdmin.save();
    
    res.status(201).json({ 
      success: true, 
      message: 'Sub Admin created successfully', 
      userId: subAdmin._id,
      email: subAdmin.email
    });
    
  } catch (error) {
    console.error('Create sub-admin error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error. Please try again later.' 
    });
  }
};

// Helper function to generate referral code
const generateReferralCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const token = jwt.sign({ id: decoded.id, role: decoded.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.json({ token });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

module.exports = { 
  login, 
  signup,
  createSubAdmin,
  refreshToken 
};
