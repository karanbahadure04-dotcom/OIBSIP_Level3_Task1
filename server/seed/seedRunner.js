require('dotenv').config();
const mongoose = require('mongoose');
const Pizza = require('../models/Pizza');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { pizzas, coupons, defaultUsers } = require('./seedData');

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pizza_delivery';
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri);

    console.log('Clearing existing collections...');
    await Pizza.deleteMany({});
    await Coupon.deleteMany({});
    await User.deleteMany({});

    console.log(`Seeding ${pizzas.length} Pizzas and Items...`);
    await Pizza.insertMany(pizzas);

    console.log(`Seeding ${coupons.length} Discount Coupons...`);
    await Coupon.insertMany(coupons);

    console.log(`Seeding ${defaultUsers.length} Users (Admin & Customer)...`);
    for (const u of defaultUsers) {
      await User.create(u);
    }

    console.log('🎉 Database successfully seeded with authentic Pizza & User data!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
