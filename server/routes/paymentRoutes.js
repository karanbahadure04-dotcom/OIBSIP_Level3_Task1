const express = require('express');
const router = express.Router();
const {
  getRazorpayKey,
  createRazorpayOrder,
  verifyPayment
} = require('../controllers/paymentController');

router.get('/get-key', getRazorpayKey);
router.post('/create-order', createRazorpayOrder);
router.post('/verify-payment', verifyPayment);

module.exports = router;
