const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const mockStore = require('../config/mockStore');
const emailService = require('./emailService');

let cronTask = null;

const initCronJobs = () => {
  // Run inventory stock monitor every minute ('* * * * *')
  // In production, this can also run every hour or every day ('0 * * * *')
  cronTask = cron.schedule('* * * * *', async () => {
    console.log(`[${new Date().toLocaleTimeString()}] ⏱️ Running automated inventory threshold check (node-cron)...`);
    try {
      let items = [];
      if (global.isMongoConnected) {
        items = await Inventory.find();
      } else {
        items = mockStore.getInventory();
      }

      const lowStockItems = items.filter(item => item.stock <= item.threshold);

      if (lowStockItems.length > 0) {
        console.warn(`⚠️ [CRON MONITOR] ${lowStockItems.length} items below stock threshold! Sending automated email alert...`);
        await emailService.sendLowStockAlert(lowStockItems);
      } else {
        console.log(`✅ [CRON MONITOR] All ${items.length} inventory items have healthy stock levels.`);
      }
    } catch (err) {
      console.error('Error during scheduled inventory check:', err.message);
    }
  });

  console.log('⏰ Scheduled node-cron job initialized: Monitoring inventory stock every 60 seconds.');
};

module.exports = { initCronJobs };
