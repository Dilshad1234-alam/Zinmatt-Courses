const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  validateCoupon,
  claimFreeCouponCheckout,
  createOrder,
  verifyPayment,
  getUserPurchases,
  getCoursePreviewAccess,
} = require('../controllers/paymentController');

const router = express.Router();

router.post('/validate-coupon', protect, validateCoupon);
router.post('/free-checkout', protect, claimFreeCouponCheckout);
router.post('/claim-free', protect, claimFreeCouponCheckout);
router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/purchases', protect, getUserPurchases);
router.get('/preview/:daySlug', protect, getCoursePreviewAccess);

module.exports = router;
