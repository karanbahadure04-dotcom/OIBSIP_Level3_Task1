const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  category: {
    type: String,
    required: true,
    enum: ['base', 'sauce', 'cheese', 'vegetable']
  },
  stock: {
    type: Number,
    required: true,
    default: 50,
    min: 0
  },
  threshold: {
    type: Number,
    required: true,
    default: 20,
    min: 1
  },
  unit: {
    type: String,
    default: 'units'
  },
  price: {
    type: Number,
    default: 0
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
