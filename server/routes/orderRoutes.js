const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { verifyToken, optionalToken, requireAdmin } = require('../middleware/auth');

router.post('/', optionalToken, createOrder);
router.get('/my-orders', verifyToken, getMyOrders);
router.get('/:id', getOrderById);
router.get('/', verifyToken, requireAdmin, getAllOrders);
router.put('/:id/status', verifyToken, requireAdmin, updateOrderStatus);

module.exports = router;
