const mongoose = require('mongoose');

const crustOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  additionalPrice: { type: Number, default: 0 }
});

const toppingOptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 40 },
  isVeg: { type: Boolean, default: true }
});

const pizzaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide pizza name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide description']
  },
  category: {
    type: String,
    enum: ['Veg', 'Non-Veg', 'Beverages', 'Desserts', 'Custom'],
    required: true,
    default: 'Veg'
  },
  isVeg: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    required: true
  },
  prices: {
    regular: { type: Number, required: true },
    medium: { type: Number, default: 0 },
    large: { type: Number, default: 0 }
  },
  crustOptions: [crustOptionSchema],
  toppings: [toppingOptionSchema],
  badge: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    default: 4.6
  },
  ratingCount: {
    type: Number,
    default: 120
  },
  inStock: {
    type: Boolean,
    default: true
  },
  preparationTime: {
    type: Number,
    default: 25
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pizza', pizzaSchema);
