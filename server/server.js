require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { initCronJobs } = require('./utils/cronJobs');

// Route imports
const authRoutes = require('./routes/authRoutes');
const pizzaRoutes = require('./routes/pizzaRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const couponRoutes = require('./routes/couponRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// HTTP & Socket.io server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  }
});

// Expose Socket.io instance globally for controllers to broadcast events
global.io = io;

io.on('connection', (socket) => {
  console.log(`⚡ [WebSocket] Client connected: ${socket.id}`);

  socket.on('join_order_room', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`📦 [WebSocket] Socket ${socket.id} joined room order_${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 [WebSocket] Client disconnected: ${socket.id}`);
  });
});

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logger for easy debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/pizzas', pizzaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/inventory', inventoryRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'PizzaNova Delivery & Inventory Platform',
    mongoConnected: !!global.isMongoConnected,
    cronActive: true,
    socketActive: true,
    timestamp: new Date()
  });
});

// Root welcome route
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: system-ui, sans-serif; text-align: center; padding: 50px;">
      <h1 style="color: #e11d48;">🍕 PizzaNova Delivery API & Real-Time Engine</h1>
      <p>Server & WebSockets running smoothly on port ${PORT}</p>
      <p>Status: <span style="color: green; font-weight: bold;">ACTIVE</span> | WebSockets: <span style="color: green; font-weight: bold;">CONNECTED</span></p>
      <p><a href="/api/health">Check /api/health</a> | <a href="/api/pizzas">View /api/pizzas</a> | <a href="/api/inventory">View /api/inventory</a></p>
    </div>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred',
    error: process.env.NODE_ENV === 'production' ? null : err.message
  });
});

// Start Server
const startServer = async () => {
  await connectDB();

  // Initialize node-cron scheduled stock threshold monitoring
  initCronJobs();

  server.listen(PORT, () => {
    console.log(`
  🍕 ========================================================
     PizzaNova Delivery & Real-Time Backend Ready!
     🌐 Local API URL:   http://localhost:${PORT}
     📡 WebSockets:      Socket.io Enabled
     ⏰ Scheduled Cron:  node-cron Stock Monitor Active (1 min)
     📦 Inventory API:   http://localhost:${PORT}/api/inventory
     💳 Razorpay Mode:   ${process.env.RAZORPAY_KEY_ID ? 'Configured' : 'Simulated Test Mode (Interactive)'}
     🗄️  Database:        ${global.isMongoConnected ? 'Connected to MongoDB' : 'In-Memory Zero-Config Store'}
  🍕 ========================================================
    `);
  });
};

startServer();
