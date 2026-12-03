const express = require('express');
const { protect } = require('../controllers/authController');
const {
  createOrder,
  verifyPayment,
  getUserPurchases,
  getCoursePreviewAccess,
} = require('../controllers/paymentController');

const router = express.Router();

router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/purchases', protect, getUserPurchases);
router.get('/preview/:daySlug', protect, getCoursePreviewAccess);

module.exports = router;
