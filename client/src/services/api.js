const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const api = {
  // Customer Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async register(data) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Separate Admin Login
  async adminLogin(email, password) {
    const res = await fetch(`${API_BASE}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  // Email Verification
  async verifyEmail(token) {
    const res = await fetch(`${API_BASE}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    return res.json();
  },

  // Forgot Password Flow
  async forgotPassword(email) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.json();
  },

  async resetPassword(token, password) {
    const res = await fetch(`${API_BASE}/auth/reset-password/${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async addAddress(address) {
    const res = await fetch(`${API_BASE}/auth/address`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(address)
    });
    return res.json();
  },

  // Pizzas
  async getPizzas(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/pizzas?${query}`);
    return res.json();
  },

  async getPizzaById(id) {
    const res = await fetch(`${API_BASE}/pizzas/${id}`);
    return res.json();
  },

  async createPizza(pizzaData) {
    const res = await fetch(`${API_BASE}/pizzas`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(pizzaData)
    });
    return res.json();
  },

  async updatePizza(id, pizzaData) {
    const res = await fetch(`${API_BASE}/pizzas/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(pizzaData)
    });
    return res.json();
  },

  async deletePizza(id) {
    const res = await fetch(`${API_BASE}/pizzas/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Orders
  async createOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(orderData)
    });
    return res.json();
  },

  async getOrderById(id) {
    const res = await fetch(`${API_BASE}/orders/${id}`);
    return res.json();
  },

  async getMyOrders() {
    const res = await fetch(`${API_BASE}/orders/my-orders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getAllOrders() {
    const res = await fetch(`${API_BASE}/orders`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async updateOrderStatus(id, status, note = '') {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, note })
    });
    return res.json();
  },

  // Inventory Management
  async getInventory() {
    const res = await fetch(`${API_BASE}/inventory`);
    return res.json();
  },

  async updateInventoryItem(id, updates) {
    const res = await fetch(`${API_BASE}/inventory/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  async restockItem(id, quantity) {
    const res = await fetch(`${API_BASE}/inventory/${id}/restock`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ quantity })
    });
    return res.json();
  },

  async checkStockThresholds() {
    const res = await fetch(`${API_BASE}/inventory/check-thresholds`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  async getNotificationLogs() {
    const res = await fetch(`${API_BASE}/inventory/logs`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Payment (Razorpay)
  async getRazorpayKey() {
    const res = await fetch(`${API_BASE}/payment/get-key`);
    return res.json();
  },

  async createRazorpayOrder(amount, receipt) {
    const res = await fetch(`${API_BASE}/payment/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, receipt })
    });
    return res.json();
  },

  async verifyPayment(paymentDetails) {
    const res = await fetch(`${API_BASE}/payment/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentDetails)
    });
    return res.json();
  },

  // Coupons
  async getCoupons() {
    const res = await fetch(`${API_BASE}/coupons`);
    return res.json();
  },

  async applyCoupon(code, cartTotal) {
    const res = await fetch(`${API_BASE}/coupons/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, cartTotal })
    });
    return res.json();
  }
};
