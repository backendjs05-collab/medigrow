const express = require('express');
const router = express.Router();
const { 
  login, 
  signup,
  createSubAdmin,
  refreshToken 
} = require('../controllers/authController');

// Public auth routes
router.post('/login', login);
router.post('/signup', signup);

// Protected routes (require authentication)
router.post('/sub-admin/create', createSubAdmin); // Only Super Admin can access

router.post('/refresh', refreshToken);

module.exports = router;
