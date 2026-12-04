const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const {
  getStats,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrollments,
  getUsers,
  updateUserAccess,
  updateUserRole,
} = require('../controllers/adminController');
const {
  getAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');

const router = express.Router();

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many admin API requests. Please wait a moment and try again.',
  },
});

router.use(adminLimiter, protect, requireAdmin);

router.get('/stats', getStats);
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);
router.get('/enrollments', getEnrollments);
router.get('/users', getUsers);
router.patch('/users/:id/access', updateUserAccess);
router.patch('/users/:id/role', updateUserRole);
router.get('/coupons', getAdminCoupons);
router.post('/coupons', createCoupon);
router.patch('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

module.exports = router;
