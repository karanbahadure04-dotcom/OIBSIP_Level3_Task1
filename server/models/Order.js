const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  pizzaId: { type: String, required: true },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  size: { type: String, default: 'regular' },
  crust: { type: String, default: 'Thin Crust' },
  base: { type: String, default: 'Thin Crust' },
  sauce: { type: String, default: 'Classic Marinara' },
  cheese: { type: String, default: 'Mozzarella' },
  vegetables: [{ type: String }],
  extraToppings: [
    {
      name: { type: String },
      price: { type: Number }
    }
  ],
  isCustom: { type: Boolean, default: false },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  guestInfo: {
    name: String,
    email: String,
    phone: String
  },
  items: [orderItemSchema],
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    zipCode: { type: String, required: true },
    landmark: { type: String, default: '' },
    phone: { type: String, required: true },
    name: { type: String, required: true }
  },
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  totalAmount: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['Razorpay', 'COD'],
    default: 'Razorpay'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed'],
    default: 'Pending'
  },
  razorpayOrderId: { type: String, default: '' },
  razorpayPaymentId: { type: String, default: '' },
  razorpaySignature: { type: String, default: '' },
  orderStatus: {
    type: String,
    enum: [
      'Order Received',
      'In Kitchen',
      'Sent to Delivery',
      'Delivered',
      'Cancelled'
    ],
    default: 'Order Received'
  },
  statusTimeline: [
    {
      status: { type: String },
      time: { type: Date, default: Date.now },
      note: { type: String, default: '' }
    }
  ],
  estimatedDeliveryTime: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);
