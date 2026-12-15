const Razorpay = require('razorpay');

let razorpayInstance = null;

try {
  const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_mockKey123';
  const key_secret = process.env.RAZORPAY_KEY_SECRET || 'mockSecret123';

  razorpayInstance = new Razorpay({
    key_id,
    key_secret
  });
  console.log(`💳 Razorpay client initialized with Key ID: ${key_id}`);
} catch (err) {
  console.warn(`⚠️ Razorpay initialization note: ${err.message}`);
}

module.exports = razorpayInstance;
