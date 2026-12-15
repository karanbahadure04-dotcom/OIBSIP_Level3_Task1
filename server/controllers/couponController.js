const Coupon = require('../models/Coupon');
const mockStore = require('../config/mockStore');

// @desc    Get all active coupons
// @route   GET /api/coupons
exports.getCoupons = async (req, res) => {
  try {
    if (global.isMongoConnected) {
      const coupons = await Coupon.find({ isActive: true });
      return res.json({ success: true, coupons });
    } else {
      const coupons = mockStore.getCoupons();
      return res.json({ success: true, coupons });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Validate and apply a coupon code
// @route   POST /api/coupons/apply
exports.applyCoupon = async (req, res) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code' });
    }

    let coupon;
    if (global.isMongoConnected) {
      coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
    } else {
      coupon = mockStore.findCouponByCode(code.trim());
    }

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired promo code' });
    }

    const subtotal = Number(cartTotal) || 0;
    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `This coupon requires a minimum cart amount of ₹${coupon.minOrderAmount}. Add ₹${(coupon.minOrderAmount - subtotal).toFixed(0)} more!`
      });
    }

    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
        discount = coupon.maxDiscountAmount;
      }
    } else {
      discount = coupon.discountValue;
    }

    discount = Math.min(discount, subtotal);

    return res.json({
      success: true,
      message: `Coupon "${coupon.code}" applied successfully!`,
      coupon: {
        code: coupon.code,
        discount: Math.round(discount),
        description: coupon.description
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
