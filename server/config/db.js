const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pizza_delivery', {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    global.isMongoConnected = true;
    return true;
  } catch (error) {
    console.warn(`⚠️  MongoDB Connection Warning: ${error.message}`);
    console.warn(`👉 The server will continue running with the robust in-memory mock store fallback.`);
    console.warn(`👉 To use real MongoDB, start mongod or provide a MongoDB Atlas URI in server/.env`);
    global.isMongoConnected = false;
    return false;
  }
};

module.exports = connectDB;
