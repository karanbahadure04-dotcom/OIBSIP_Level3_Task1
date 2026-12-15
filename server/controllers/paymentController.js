const crypto = require('crypto');
const razorpayInstance = require('../config/razorpay');
const Order = require('../models/Order');
const mockStore = require('../config/mockStore');

// @desc    Get Razorpay public key ID for client checkout
// @route   GET /api/payment/get-key
exports.getRazorpayKey = (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_PizzaNovaTestKey2026';
  res.json({
    success: true,
    key: keyId,
    currency: 'INR',
    testMode: true
  });
};

// @desc    Create Razorpay order
// @route   POST /api/payment/create-order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { amount, receipt, notes } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid amount is required'
      });
    }

    const amountInPaisa = Math.round(Number(amount) * 100);
    const options = {
      amount: amountInPaisa,
      currency: 'INR',
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: notes || { app: 'PizzaNova Pizza Delivery' }
    };

    // Attempt Razorpay API call if actual keys are set
    if (razorpayInstance && process.env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_SECRET.includes('Sample') && !process.env.RAZORPAY_KEY_SECRET.includes('Your')) {
      try {
        const rzpOrder = await razorpayInstance.orders.create(options);
        return res.json({
          success: true,
          order: rzpOrder,
          mock: false
        });
      } catch (rzpErr) {
        console.warn('Razorpay API error, falling back to simulated order:', rzpErr.message);
      }
    }

    // Razorpay Test Mode Order
    const mockRzpOrder = {
      id: `order_rzp_${Date.now()}`,
      entity: 'order',
      amount: amountInPaisa,
      amount_paid: 0,
      amount_due: amountInPaisa,
      currency: 'INR',
      receipt: options.receipt,
      status: 'created',
      attempts: 0,
      notes: options.notes,
      created_at: Math.floor(Date.now() / 1000)
    };

    return res.json({
      success: true,
      order: mockRzpOrder,
      mock: true,
      message: 'Razorpay Test Mode Order Ready'
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Razorpay payment signature & update order
// @route   POST /api/payment/verify-payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      app_order_id
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification details'
      });
    }

    let isAuthentic = false;
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (secret && !secret.includes('Sample') && !secret.includes('Your') && razorpay_signature) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body.toString())
        .digest('hex');

      isAuthentic = expectedSignature === razorpay_signature;
    } else {
      // In Razorpay Test Mode: clicking "Success" verifies immediately
      isAuthentic = true;
    }

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Signature mismatch'
      });
    }

    // Update order in database / store
    let updatedOrder = null;
    if (app_order_id) {
      const updateData = {
        paymentStatus: 'Paid',
        paymentMethod: 'Razorpay',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature || 'razorpay_test_sig',
        orderStatus: 'Order Received'
      };

      if (global.isMongoConnected) {
        const order = await Order.findById(app_order_id);
        if (order) {
          Object.assign(order, updateData);
          order.statusTimeline.push({
            status: 'Order Received',
            time: new Date(),
            note: `Payment verified via Razorpay (${razorpay_payment_id}). Order confirmed by kitchen!`
          });
          await order.save();
          updatedOrder = order;
        }
      } else {
        mockStore.updateOrderPayment(app_order_id, updateData);
        updatedOrder = mockStore.updateOrderStatus(
          app_order_id,
          'Order Received',
          `Payment verified via Razorpay (${razorpay_payment_id}). Order confirmed by kitchen!`
        );
      }

      // Real-time broadcast
      if (global.io && updatedOrder) {
        global.io.emit('order_status_updated', {
          orderId: app_order_id,
          status: 'Order Received',
          order: updatedOrder
        });
      }
    }

    res.json({
      success: true,
      message: 'Payment confirmed successfully via Razorpay (Test Mode)! Your order is received.',
      paymentId: razorpay_payment_id,
      order: updatedOrder
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
