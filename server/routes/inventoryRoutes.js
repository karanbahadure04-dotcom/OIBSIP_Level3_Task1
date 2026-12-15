const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// Public or client read (for pizza builder availability)
router.get('/', inventoryController.getInventory);

// Admin-only operations
router.put('/:id', verifyToken, requireAdmin, inventoryController.updateInventoryItem);
router.post('/:id/restock', verifyToken, requireAdmin, inventoryController.restockItem);
router.post('/check-thresholds', verifyToken, requireAdmin, inventoryController.checkThresholdsNow);
router.get('/logs', verifyToken, requireAdmin, inventoryController.getNotificationLogs);

module.exports = router;
