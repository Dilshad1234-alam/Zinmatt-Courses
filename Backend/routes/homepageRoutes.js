const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const {
  getHomepageContent,
  updateHomepageContent,
} = require('../controllers/homepageController');

const router = express.Router();

const homepageAdminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many homepage update requests. Please wait a moment and try again.',
  },
});

router.get('/', getHomepageContent);
router.put('/', homepageAdminLimiter, protect, requireAdmin, updateHomepageContent);

module.exports = router;
