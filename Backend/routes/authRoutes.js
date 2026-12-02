const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  googleAuth,
  sendRegisterOtp,
  verifyRegisterOtp,
  login,
  protect,
  getMe,
} = require('../controllers/authController');

const router = express.Router();

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many OTP requests. Please wait a few minutes and try again.',
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});

router.post('/google', googleAuth);
router.post('/register/send-otp', otpLimiter, sendRegisterOtp);
router.post('/register/verify-otp', otpLimiter, verifyRegisterOtp);
router.post('/login', loginLimiter, login);
router.get('/me', protect, getMe);

module.exports = router;
