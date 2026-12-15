const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const mockStore = require('../config/mockStore');
const emailService = require('../utils/emailService');

// Helper to decrement stock in MongoDB
const decrementMongoInventory = async (items) => {
  const decrementedItems = [];
  try {
    for (const item of items) {
      const quantity = item.quantity || 1;

      // 1. Base
      const baseName = item.base || item.crust || 'Thin Crust';
      const baseItem = await Inventory.findOne({
        category: 'base',
        name: { $regex: new RegExp(baseName, 'i') }
      });
      if (baseItem) {
        baseItem.stock = Math.max(0, baseItem.stock - quantity);
        await baseItem.save();
        decrementedItems.push(baseItem);
        if (baseItem.stock <= baseItem.threshold) {
          emailService.sendLowStockAlert([baseItem]);
        }
      }

      // 2. Sauce
      const sauceName = item.sauce || 'Classic Marinara';
      const sauceItem = await Inventory.findOne({
        category: 'sauce',
        name: { $regex: new RegExp(sauceName, 'i') }
      });
      if (sauceItem) {
        sauceItem.stock = Math.max(0, sauceItem.stock - quantity);
        await sauceItem.save();
        decrementedItems.push(sauceItem);
        if (sauceItem.stock <= sauceItem.threshold) {
          emailService.sendLowStockAlert([sauceItem]);
        }
      }

      // 3. Cheese
      const cheeseName = item.cheese || 'Mozzarella';
      const cheeseItem = await Inventory.findOne({
        category: 'cheese',
        name: { $regex: new RegExp(cheeseName, 'i') }
      });
      if (cheeseItem) {
        cheeseItem.stock = Math.max(0, cheeseItem.stock - quantity);
        await cheeseItem.save();
        decrementedItems.push(cheeseItem);
        if (cheeseItem.stock <= cheeseItem.threshold) {
          emailService.sendLowStockAlert([cheeseItem]);
        }
      }

      // 4. Vegetables
      const veggies = item.vegetables || [];
      for (const vName of veggies) {
        const vegItem = await Inventory.findOne({
          category: 'vegetable',
          name: { $regex: new RegExp(vName, 'i') }
        });
        if (vegItem) {
          vegItem.stock = Math.max(0, vegItem.stock - quantity);
          await vegItem.save();
          decrementedItems.push(vegItem);
          if (vegItem.stock <= vegItem.threshold) {
            emailService.sendLowStockAlert([vegItem]);
          }
        }
      }
    }
  } catch (err) {
    console.error('Error decrementing MongoDB inventory:', err.message);
  }
  return decrementedItems;
};

// @desc    Create a new order
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      deliveryAddress,
      paymentMethod,
      subtotal,
      tax,
      deliveryFee,
      discount,
      couponCode,
      totalAmount,
      guestInfo
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
    }

    if (!deliveryAddress || !deliveryAddress.street || !deliveryAddress.phone) {
      return res.status(400).json({ success: false, message: 'Valid delivery address & phone required.' });
    }

    const estimatedDeliveryTime = new Date(Date.now() + 35 * 60 * 1000); // 35 minutes

    const orderData = {
      user: req.user ? (req.user._id || req.user.id) : null,
      guestInfo: !req.user ? guestInfo : undefined,
      items,
      deliveryAddress,
      subtotal: Number(subtotal),
      tax: Number(tax),
      deliveryFee: Number(deliveryFee || 0),
      discount: Number(discount || 0),
      couponCode: couponCode || '',
      totalAmount: Number(totalAmount),
      paymentMethod: paymentMethod || 'Razorpay',
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Pending',
      orderStatus: 'Order Received',
      estimatedDeliveryTime,
      statusTimeline: [
        {
          status: 'Order Received',
          time: new Date(),
          note: paymentMethod === 'COD' 
            ? 'Order placed with Cash on Delivery' 
            : 'Order initialized, proceeding to Razorpay payment'
        }
      ]
    };

    let createdOrder = null;

    if (global.isMongoConnected) {
      createdOrder = await Order.create(orderData);
      // Automatically decrement stock for ingredients
      await decrementMongoInventory(items);
    } else {
      createdOrder = mockStore.createOrder(orderData);
      // mockStore.createOrder automatically calls mockStore.decrementInventoryForOrder
    }

    // Broadcast new order to Admin portal in real-time
    if (global.io) {
      global.io.emit('new_order', createdOrder);
      global.io.emit('inventory_updated', { timestamp: new Date() });
    }

    return res.status(201).json({
      success: true,
      message: 'Order created successfully!',
      order: createdOrder
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order details by ID (for Live Tracker)
// @route   GET /api/orders/:id
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMongoConnected) {
      const order = await Order.findById(id).populate('user', 'name email phone');
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.json({ success: true, order });
    } else {
      const order = mockStore.getOrderById(id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.json({ success: true, order });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get orders for logged-in user
// @route   GET /api/orders/my-orders
exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isMongoConnected) {
      const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
      return res.json({ success: true, count: orders.length, orders });
    } else {
      const orders = mockStore.getOrdersByUser(userId);
      return res.json({ success: true, count: orders.length, orders });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders + dashboard analytics (Admin)
// @route   GET /api/orders
exports.getAllOrders = async (req, res) => {
  try {
    let orders = [];
    if (global.isMongoConnected) {
      orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email phone');
    } else {
      orders = mockStore.getOrders();
    }

    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const activeOrders = orders.filter(
      (o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)
    ).length;

    const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

    return res.json({
      success: true,
      count: orders.length,
      stats: {
        totalRevenue: Math.round(totalRevenue),
        totalOrders: orders.length,
        activeOrders,
        deliveredOrders
      },
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const allowedStatuses = [
      'Order Received',
      'In Kitchen',
      'Sent to Delivery',
      'Delivered',
      'Cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}`
      });
    }

    let updatedOrder = null;

    if (global.isMongoConnected) {
      const order = await Order.findById(id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      order.orderStatus = status;
      order.statusTimeline.push({
        status,
        time: new Date(),
        note: note || `Order updated to ${status}`
      });

      if (status === 'Delivered' && order.paymentMethod === 'COD') {
        order.paymentStatus = 'Paid';
      }

      await order.save();
      updatedOrder = order;
    } else {
      updatedOrder = mockStore.updateOrderStatus(id, status, note);
      if (!updatedOrder) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
    }

    // Real-time broadcast to user & admin dashboards via WebSockets (Socket.io)
    if (global.io) {
      console.log(`📡 Emitting Socket.io order_status_updated: ${id} -> ${status}`);
      global.io.emit('order_status_updated', {
        orderId: id,
        status,
        order: updatedOrder
      });
    }

    return res.json({ success: true, order: updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
