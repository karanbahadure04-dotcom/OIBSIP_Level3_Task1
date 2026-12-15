const Inventory = require('../models/Inventory');
const mockStore = require('../config/mockStore');
const emailService = require('../utils/emailService');

// Initial default inventory items
const DEFAULT_INVENTORY = [
  // 5 Pizza Bases
  { name: 'Thin Crust', category: 'base', stock: 45, threshold: 20, unit: 'bases', price: 220 },
  { name: 'Fresh Pan Crust', category: 'base', stock: 40, threshold: 20, unit: 'bases', price: 260 },
  { name: 'Cheese Burst', category: 'base', stock: 35, threshold: 20, unit: 'bases', price: 320 },
  { name: 'Whole Wheat Crust', category: 'base', stock: 25, threshold: 20, unit: 'bases', price: 240 },
  { name: 'Gluten-Free Base', category: 'base', stock: 15, threshold: 20, unit: 'bases', price: 280 }, // demo low stock

  // 5 Sauces
  { name: 'Classic Marinara', category: 'sauce', stock: 50, threshold: 20, unit: 'portions', price: 0 },
  { name: 'Spicy Peri-Peri', category: 'sauce', stock: 35, threshold: 20, unit: 'portions', price: 30 },
  { name: 'Creamy Garlic Alfredo', category: 'sauce', stock: 30, threshold: 20, unit: 'portions', price: 40 },
  { name: 'Smoky BBQ Sauce', category: 'sauce', stock: 25, threshold: 20, unit: 'portions', price: 30 },
  { name: 'Basil Pesto', category: 'sauce', stock: 18, threshold: 20, unit: 'portions', price: 50 }, // demo low stock

  // 5 Cheeses
  { name: 'Mozzarella', category: 'cheese', stock: 60, threshold: 20, unit: 'portions', price: 0 },
  { name: 'Cheddar Cheese', category: 'cheese', stock: 40, threshold: 20, unit: 'portions', price: 40 },
  { name: 'Ricotta Cheese', category: 'cheese', stock: 25, threshold: 20, unit: 'portions', price: 50 },
  { name: 'Parmesan Blend', category: 'cheese', stock: 30, threshold: 20, unit: 'portions', price: 60 },
  { name: 'Vegan Cheese', category: 'cheese', stock: 19, threshold: 20, unit: 'portions', price: 50 }, // demo low stock

  // 7 Vegetables
  { name: 'Bell Peppers', category: 'vegetable', stock: 45, threshold: 20, unit: 'servings', price: 30 },
  { name: 'Button Mushrooms', category: 'vegetable', stock: 40, threshold: 20, unit: 'servings', price: 35 },
  { name: 'Black Olives', category: 'vegetable', stock: 45, threshold: 20, unit: 'servings', price: 35 },
  { name: 'Jalapenos', category: 'vegetable', stock: 35, threshold: 20, unit: 'servings', price: 30 },
  { name: 'Caramelized Onions', category: 'vegetable', stock: 40, threshold: 20, unit: 'servings', price: 25 },
  { name: 'Golden Sweet Corn', category: 'vegetable', stock: 35, threshold: 20, unit: 'servings', price: 30 },
  { name: 'Fresh Basil', category: 'vegetable', stock: 14, threshold: 20, unit: 'servings', price: 25 } // demo low stock
];

// Helper to seed inventory if empty in MongoDB
const ensureInventorySeeded = async () => {
  if (global.isMongoConnected) {
    const count = await Inventory.countDocuments();
    if (count === 0) {
      await Inventory.insertMany(DEFAULT_INVENTORY);
      console.log('🌱 MongoDB inventory pre-seeded with bases, sauces, cheeses, and vegetables');
    }
  }
};

// @desc    Get all inventory items
// @route   GET /api/inventory
exports.getInventory = async (req, res) => {
  try {
    await ensureInventorySeeded();

    let items = [];
    if (global.isMongoConnected) {
      items = await Inventory.find().sort({ category: 1, name: 1 });
    } else {
      items = mockStore.getInventory();
    }

    const itemsWithStatus = items.map(item => {
      const obj = item.toObject ? item.toObject() : { ...item };
      obj.isLowStock = obj.stock <= obj.threshold;
      return obj;
    });

    const lowStockCount = itemsWithStatus.filter(i => i.isLowStock).length;

    res.json({
      success: true,
      count: itemsWithStatus.length,
      lowStockCount,
      inventory: itemsWithStatus,
      summary: {
        bases: itemsWithStatus.filter(i => i.category === 'base'),
        sauces: itemsWithStatus.filter(i => i.category === 'sauce'),
        cheeses: itemsWithStatus.filter(i => i.category === 'cheese'),
        vegetables: itemsWithStatus.filter(i => i.category === 'vegetable')
      }
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update an inventory item manually
// @route   PUT /api/inventory/:id
exports.updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, threshold, price } = req.body;

    let updatedItem = null;

    if (global.isMongoConnected) {
      const updateFields = {};
      if (stock !== undefined) updateFields.stock = Math.max(0, Number(stock));
      if (threshold !== undefined) updateFields.threshold = Math.max(1, Number(threshold));
      if (price !== undefined) updateFields.price = Number(price);
      updateFields.lastRestocked = new Date();

      updatedItem = await Inventory.findByIdAndUpdate(id, updateFields, { new: true });
    } else {
      updatedItem = mockStore.updateInventoryItem(id, { stock, threshold, price });
    }

    if (!updatedItem) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    // Check if item is now low stock and emit socket
    if (global.io) {
      global.io.emit('inventory_updated', {
        item: updatedItem,
        timestamp: new Date()
      });
    }

    // If stock dropped below threshold, check and send alert
    if (updatedItem.stock <= updatedItem.threshold) {
      emailService.sendLowStockAlert([updatedItem]);
    }

    res.json({
      success: true,
      message: 'Inventory updated successfully',
      item: updatedItem
    });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Restock an inventory item (+quantity)
// @route   POST /api/inventory/:id/restock
exports.restockItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const addAmount = Number(quantity) || 50;

    let updatedItem = null;

    if (global.isMongoConnected) {
      const item = await Inventory.findById(id);
      if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
      item.stock += addAmount;
      item.lastRestocked = new Date();
      await item.save();
      updatedItem = item;
    } else {
      const item = mockStore.getInventoryItem(id);
      if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
      updatedItem = mockStore.updateInventoryItem(id, {
        stock: item.stock + addAmount
      });
    }

    if (global.io) {
      global.io.emit('inventory_updated', { item: updatedItem, timestamp: new Date() });
    }

    res.json({
      success: true,
      message: `Restocked ${updatedItem.name} by +${addAmount} units!`,
      item: updatedItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Trigger manual stock threshold check (runs the same logic as cron job)
// @route   POST /api/inventory/check-thresholds
exports.checkThresholdsNow = async (req, res) => {
  try {
    let items = [];
    if (global.isMongoConnected) {
      items = await Inventory.find();
    } else {
      items = mockStore.getInventory();
    }

    const lowStockItems = items.filter(i => i.stock <= i.threshold);

    let alertResult = null;
    if (lowStockItems.length > 0) {
      alertResult = await emailService.sendLowStockAlert(lowStockItems);
    }

    res.json({
      success: true,
      message: lowStockItems.length > 0 
        ? `Alert triggered! ${lowStockItems.length} items are below stock threshold.` 
        : 'All stock levels are healthy! No items below threshold.',
      lowStockItems,
      alertResult
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get email notification logs
// @route   GET /api/inventory/logs
exports.getNotificationLogs = (req, res) => {
  res.json({
    success: true,
    logs: emailService.getEmailLogs()
  });
};

exports.DEFAULT_INVENTORY = DEFAULT_INVENTORY;
