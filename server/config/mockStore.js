const { pizzas: seedPizzas, coupons: seedCoupons, defaultUsers } = require('../seed/seedData');
const bcrypt = require('bcryptjs');

// In-memory data structures
let pizzas = seedPizzas.map((p, idx) => ({
  ...p,
  _id: `pizza_${idx + 1}`,
  id: `pizza_${idx + 1}`,
  // Map ingredients to inventory items for accurate stock decrement
  base: p.crust || 'Thin Crust',
  sauce: p.sauce || 'Classic Marinara',
  cheese: p.cheese || 'Mozzarella',
  vegetables: p.vegetables || ['Bell Peppers', 'Button Mushrooms']
}));

let coupons = seedCoupons.map((c, idx) => ({
  ...c,
  _id: `coupon_${idx + 1}`,
  id: `coupon_${idx + 1}`
}));

let users = defaultUsers.map((u, idx) => {
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(u.password, salt);
  return {
    ...u,
    _id: `user_${idx + 1}`,
    id: `user_${idx + 1}`,
    password: hashedPassword,
    isVerified: true, // Default seeded users verified
    emailVerificationToken: null,
    emailVerificationExpires: null,
    resetPasswordToken: null,
    resetPasswordExpires: null
  };
});

let inventory = [
  // 5 Bases
  { _id: 'inv_b1', id: 'inv_b1', name: 'Thin Crust', category: 'base', stock: 45, threshold: 20, unit: 'bases', price: 220 },
  { _id: 'inv_b2', id: 'inv_b2', name: 'Fresh Pan Crust', category: 'base', stock: 40, threshold: 20, unit: 'bases', price: 260 },
  { _id: 'inv_b3', id: 'inv_b3', name: 'Cheese Burst', category: 'base', stock: 35, threshold: 20, unit: 'bases', price: 320 },
  { _id: 'inv_b4', id: 'inv_b4', name: 'Whole Wheat Crust', category: 'base', stock: 25, threshold: 20, unit: 'bases', price: 240 },
  { _id: 'inv_b5', id: 'inv_b5', name: 'Gluten-Free Base', category: 'base', stock: 15, threshold: 20, unit: 'bases', price: 280 }, // demo low stock

  // 5 Sauces
  { _id: 'inv_s1', id: 'inv_s1', name: 'Classic Marinara', category: 'sauce', stock: 50, threshold: 20, unit: 'portions', price: 0 },
  { _id: 'inv_s2', id: 'inv_s2', name: 'Spicy Peri-Peri', category: 'sauce', stock: 35, threshold: 20, unit: 'portions', price: 30 },
  { _id: 'inv_s3', id: 'inv_s3', name: 'Creamy Garlic Alfredo', category: 'sauce', stock: 30, threshold: 20, unit: 'portions', price: 40 },
  { _id: 'inv_s4', id: 'inv_s4', name: 'Smoky BBQ Sauce', category: 'sauce', stock: 25, threshold: 20, unit: 'portions', price: 30 },
  { _id: 'inv_s5', id: 'inv_s5', name: 'Basil Pesto', category: 'sauce', stock: 18, threshold: 20, unit: 'portions', price: 50 }, // demo low stock

  // 5 Cheeses
  { _id: 'inv_c1', id: 'inv_c1', name: 'Mozzarella', category: 'cheese', stock: 60, threshold: 20, unit: 'portions', price: 0 },
  { _id: 'inv_c2', id: 'inv_c2', name: 'Cheddar Cheese', category: 'cheese', stock: 40, threshold: 20, unit: 'portions', price: 40 },
  { _id: 'inv_c3', id: 'inv_c3', name: 'Ricotta Cheese', category: 'cheese', stock: 25, threshold: 20, unit: 'portions', price: 50 },
  { _id: 'inv_c4', id: 'inv_c4', name: 'Parmesan Blend', category: 'cheese', stock: 30, threshold: 20, unit: 'portions', price: 60 },
  { _id: 'inv_c5', id: 'inv_c5', name: 'Vegan Cheese', category: 'cheese', stock: 19, threshold: 20, unit: 'portions', price: 50 }, // demo low stock

  // 7 Vegetables
  { _id: 'inv_v1', id: 'inv_v1', name: 'Bell Peppers', category: 'vegetable', stock: 45, threshold: 20, unit: 'servings', price: 30 },
  { _id: 'inv_v2', id: 'inv_v2', name: 'Button Mushrooms', category: 'vegetable', stock: 40, threshold: 20, unit: 'servings', price: 35 },
  { _id: 'inv_v3', id: 'inv_v3', name: 'Black Olives', category: 'vegetable', stock: 45, threshold: 20, unit: 'servings', price: 35 },
  { _id: 'inv_v4', id: 'inv_v4', name: 'Jalapenos', category: 'vegetable', stock: 35, threshold: 20, unit: 'servings', price: 30 },
  { _id: 'inv_v5', id: 'inv_v5', name: 'Caramelized Onions', category: 'vegetable', stock: 40, threshold: 20, unit: 'servings', price: 25 },
  { _id: 'inv_v6', id: 'inv_v6', name: 'Golden Sweet Corn', category: 'vegetable', stock: 35, threshold: 20, unit: 'servings', price: 30 },
  { _id: 'inv_v7', id: 'inv_v7', name: 'Fresh Basil', category: 'vegetable', stock: 14, threshold: 20, unit: 'servings', price: 25 } // demo low stock
];

let orders = [
  {
    _id: "order_demo_101",
    id: "order_demo_101",
    user: "user_2",
    items: [
      {
        pizzaId: "pizza_1",
        name: "Artisanal Margherita",
        image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
        size: "medium",
        crust: "Thin Crust",
        base: "Thin Crust",
        sauce: "Classic Marinara",
        cheese: "Mozzarella",
        vegetables: ["Fresh Basil"],
        extraToppings: [{ name: "Extra Mozzarella", price: 60 }],
        quantity: 1,
        unitPrice: 508,
        totalPrice: 508
      }
    ],
    deliveryAddress: {
      name: "Alex Customer",
      phone: "+91 9123456789",
      street: "Flat 402, Sunshine Residency, Park Street",
      city: "Bangalore",
      state: "Karnataka",
      zipCode: "560001",
      landmark: "Opposite City Garden"
    },
    subtotal: 508,
    tax: 25.4,
    deliveryFee: 40,
    discount: 50,
    couponCode: "PIZZA50",
    totalAmount: 523.4,
    paymentMethod: "Razorpay",
    paymentStatus: "Paid",
    razorpayOrderId: "order_mock_demo_rzp",
    razorpayPaymentId: "pay_mock_demo_987",
    orderStatus: "In Kitchen",
    statusTimeline: [
      { status: "Order Received", time: new Date(Date.now() - 25 * 60000), note: "Order received and confirmed by kitchen" },
      { status: "In Kitchen", time: new Date(Date.now() - 10 * 60000), note: "Chef is hand-stretching dough and preparing fresh toppings" }
    ],
    estimatedDeliveryTime: new Date(Date.now() + 20 * 60000),
    createdAt: new Date(Date.now() - 25 * 60000)
  }
];

const mockStore = {
  // Pizzas
  getPizzas: () => pizzas,
  getPizzaById: (id) => pizzas.find((p) => p._id === id || p.id === id),
  addPizza: (pizzaData) => {
    const newPizza = {
      ...pizzaData,
      _id: `pizza_${Date.now()}`,
      id: `pizza_${Date.now()}`,
      rating: pizzaData.rating || 4.5,
      ratingCount: 1,
      createdAt: new Date()
    };
    pizzas.unshift(newPizza);
    return newPizza;
  },
  updatePizza: (id, updateData) => {
    const idx = pizzas.findIndex((p) => p._id === id || p.id === id);
    if (idx === -1) return null;
    pizzas[idx] = { ...pizzas[idx], ...updateData };
    return pizzas[idx];
  },
  deletePizza: (id) => {
    const idx = pizzas.findIndex((p) => p._id === id || p.id === id);
    if (idx === -1) return false;
    pizzas.splice(idx, 1);
    return true;
  },

  // Users
  findUserByEmail: (email) => users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  findUserById: (id) => users.find((u) => u._id === id || u.id === id),
  findUserByVerificationToken: (token) => users.find((u) => u.emailVerificationToken === token && (!u.emailVerificationExpires || new Date() < new Date(u.emailVerificationExpires))),
  findUserByResetToken: (token) => users.find((u) => u.resetPasswordToken === token && (!u.resetPasswordExpires || new Date() < new Date(u.resetPasswordExpires))),
  addUser: (userData) => {
    const newUser = {
      ...userData,
      _id: `user_${Date.now()}`,
      id: `user_${Date.now()}`,
      createdAt: new Date()
    };
    users.push(newUser);
    return newUser;
  },
  updateUser: (id, updates) => {
    const user = users.find((u) => u._id === id || u.id === id);
    if (!user) return null;
    Object.assign(user, updates);
    return user;
  },
  updateUserAddress: (userId, address) => {
    const user = users.find((u) => u._id === userId || u.id === userId);
    if (!user) return null;
    if (!user.addresses) user.addresses = [];
    user.addresses.push(address);
    return user;
  },

  // Inventory
  getInventory: () => inventory,
  getInventoryItem: (id) => inventory.find((i) => i._id === id || i.id === id || i.name.toLowerCase() === id.toLowerCase()),
  updateInventoryItem: (id, updates) => {
    const item = inventory.find((i) => i._id === id || i.id === id || i.name.toLowerCase() === id.toLowerCase());
    if (!item) return null;
    if (updates.stock !== undefined) item.stock = Math.max(0, Number(updates.stock));
    if (updates.threshold !== undefined) item.threshold = Math.max(1, Number(updates.threshold));
    if (updates.price !== undefined) item.price = Number(updates.price);
    item.lastRestocked = new Date();
    return item;
  },
  decrementItemStock: (nameOrCategory, qty = 1) => {
    const item = inventory.find(i => i.name.toLowerCase() === nameOrCategory.toLowerCase() || i.id === nameOrCategory);
    if (item && item.stock > 0) {
      item.stock = Math.max(0, item.stock - qty);
      return item;
    }
    return null;
  },
  decrementInventoryForOrder: (order) => {
    const decremented = [];
    if (!order || !order.items) return decremented;

    order.items.forEach(item => {
      const quantity = item.quantity || 1;
      
      // 1. Decrement Pizza Base
      const baseName = item.base || item.crust || 'Thin Crust';
      const baseItem = inventory.find(i => i.category === 'base' && (i.name.toLowerCase().includes(baseName.toLowerCase()) || baseName.toLowerCase().includes(i.name.toLowerCase())));
      if (baseItem) {
        baseItem.stock = Math.max(0, baseItem.stock - quantity);
        decremented.push(baseItem);
      }

      // 2. Decrement Sauce
      const sauceName = item.sauce || 'Classic Marinara';
      const sauceItem = inventory.find(i => i.category === 'sauce' && (i.name.toLowerCase().includes(sauceName.toLowerCase()) || sauceName.toLowerCase().includes(i.name.toLowerCase())));
      if (sauceItem) {
        sauceItem.stock = Math.max(0, sauceItem.stock - quantity);
        decremented.push(sauceItem);
      }

      // 3. Decrement Cheese
      const cheeseName = item.cheese || 'Mozzarella';
      const cheeseItem = inventory.find(i => i.category === 'cheese' && (i.name.toLowerCase().includes(cheeseName.toLowerCase()) || cheeseName.toLowerCase().includes(i.name.toLowerCase())));
      if (cheeseItem) {
        cheeseItem.stock = Math.max(0, cheeseItem.stock - quantity);
        decremented.push(cheeseItem);
      }

      // 4. Decrement Vegetables
      const veggies = item.vegetables || [];
      veggies.forEach(vName => {
        const vegItem = inventory.find(i => i.category === 'vegetable' && (i.name.toLowerCase().includes(vName.toLowerCase()) || vName.toLowerCase().includes(i.name.toLowerCase())));
        if (vegItem) {
          vegItem.stock = Math.max(0, vegItem.stock - quantity);
          decremented.push(vegItem);
        }
      });
    });

    return decremented;
  },

  // Coupons
  getCoupons: () => coupons.filter((c) => c.isActive),
  findCouponByCode: (code) => coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive),

  // Orders
  getOrders: () => [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  getOrderById: (id) => orders.find((o) => o._id === id || o.id === id),
  getOrdersByUser: (userId) => orders.filter((o) => o.user === userId || o.user?._id === userId || (typeof o.user === 'object' && o.user?.id === userId)),
  createOrder: (orderData) => {
    const newOrder = {
      ...orderData,
      _id: `order_${Date.now()}`,
      id: `order_${Date.now()}`,
      createdAt: new Date(),
      statusTimeline: [
        {
          status: 'Order Received',
          time: new Date(),
          note: 'Your delicious order has been received!'
        }
      ]
    };
    orders.unshift(newOrder);

    // Automatically decrement inventory
    mockStore.decrementInventoryForOrder(newOrder);

    return newOrder;
  },
  updateOrderStatus: (id, status, note = '') => {
    const order = orders.find((o) => o._id === id || o.id === id);
    if (!order) return null;
    order.orderStatus = status;
    order.statusTimeline.push({
      status,
      time: new Date(),
      note: note || `Order updated to ${status}`
    });
    return order;
  },
  updateOrderPayment: (id, paymentData) => {
    const order = orders.find((o) => o._id === id || o.id === id);
    if (!order) return null;
    Object.assign(order, paymentData);
    return order;
  }
};

module.exports = mockStore;
