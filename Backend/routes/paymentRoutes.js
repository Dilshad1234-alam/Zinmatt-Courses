const express = require('express');
const {
  createOrder,
  verifyPayment,
  getUserPurchases,
} = require('../controllers/paymentController');

const router = express.Router();

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/purchases', getUserPurchases);

module.exports = router;
