import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { getSocket } from '../services/socket';
import { 
  ShieldCheck, 
  TrendingUp, 
  ShoppingBag, 
  Clock, 
  CheckCircle, 
  Plus, 
  Minus, 
  RefreshCw, 
  AlertTriangle, 
  Mail, 
  Layers, 
  CheckCircle2, 
  Flame, 
  Search, 
  ExternalLink,
  Edit2,
  Save,
  BellRing
} from 'lucide-react';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'orders' | 'alerts'
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, activeOrders: 0, deliveredOrders: 0 });
  const [inventory, setInventory] = useState([]);
  const [inventorySummary, setInventorySummary] = useState({ bases: [], sauces: [], cheeses: [], vegetables: [] });
  const [emailLogs, setEmailLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [cronRunning, setCronRunning] = useState(false);
  const [cronAlertNotice, setCronAlertNotice] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [editingItem, setEditingItem] = useState(null); // { id, stock, threshold }

  const loadData = async () => {
    setLoading(true);
    try {
      const [orderRes, invRes, logsRes] = await Promise.all([
        api.getAllOrders(),
        api.getInventory(),
        api.getNotificationLogs()
      ]);

      if (orderRes.success) {
        setOrders(orderRes.orders || []);
        if (orderRes.stats) setStats(orderRes.stats);
      }
      if (invRes.success) {
        setInventory(invRes.inventory || []);
        if (invRes.summary) setInventorySummary(invRes.summary);
      }
      if (logsRes.success) {
        setEmailLogs(logsRes.logs || []);
      }
    } catch (err) {
      console.error('Admin data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen to real-time events via Socket.io
    const socket = getSocket();

    socket.on('new_order', (newOrder) => {
      setOrders(prev => [newOrder, ...prev.filter(o => (o._id || o.id) !== (newOrder._id || newOrder.id))]);
      // Reload inventory as it automatically decrements
      api.getInventory().then(res => {
        if (res.success) {
          setInventory(res.inventory || []);
          if (res.summary) setInventorySummary(res.summary);
        }
      });
    });

    socket.on('order_status_updated', ({ orderId, status, order }) => {
      setOrders(prev => prev.map(o => (o._id === orderId || o.id === orderId ? order : o)));
    });

    socket.on('inventory_updated', () => {
      api.getInventory().then(res => {
        if (res.success) {
          setInventory(res.inventory || []);
          if (res.summary) setInventorySummary(res.summary);
        }
      });
    });

    // Auto-polling fallback every 5s
    const pollInterval = setInterval(() => {
      api.getAllOrders().then(res => {
        if (res.success && res.orders) setOrders(res.orders);
      });
      api.getInventory().then(res => {
        if (res.success && res.inventory) {
          setInventory(res.inventory);
          if (res.summary) setInventorySummary(res.summary);
        }
      });
    }, 5000);

    return () => clearInterval(pollInterval);
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId || o.id === orderId ? res.order : o))
        );
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateStockManual = async (item, delta) => {
    const newStock = Math.max(0, item.stock + delta);
    try {
      const res = await api.updateInventoryItem(item._id || item.id, { stock: newStock });
      if (res.success) {
        setInventory(prev => prev.map(i => (i._id === item._id || i.id === item.id ? res.item : i)));
        // Refresh logs in case threshold alert was triggered
        const logsRes = await api.getNotificationLogs();
        if (logsRes.success) setEmailLogs(logsRes.logs);
      }
    } catch (err) {
      console.error('Error updating stock:', err);
    }
  };

  const handleSaveItemEdit = async (item) => {
    try {
      const res = await api.updateInventoryItem(item._id || item.id, {
        stock: Number(editingItem.stock),
        threshold: Number(editingItem.threshold)
      });
      if (res.success) {
        setInventory(prev => prev.map(i => (i._id === item._id || i.id === item.id ? res.item : i)));
        setEditingItem(null);
        const logsRes = await api.getNotificationLogs();
        if (logsRes.success) setEmailLogs(logsRes.logs);
      }
    } catch (err) {
      console.error('Error saving item edit:', err);
    }
  };

  const handleRestock = async (item, quantity = 50) => {
    try {
      const res = await api.restockItem(item._id || item.id, quantity);
      if (res.success) {
        setInventory(prev => prev.map(i => (i._id === item._id || i.id === item.id ? res.item : i)));
      }
    } catch (err) {
      console.error('Error restocking:', err);
    }
  };

  const handleTriggerCronCheck = async () => {
    setCronRunning(true);
    setCronAlertNotice('');
    try {
      const res = await api.checkStockThresholds();
      setCronAlertNotice(res.message);
      const logsRes = await api.getNotificationLogs();
      if (logsRes.success) setEmailLogs(logsRes.logs);
    } catch (err) {
      setCronAlertNotice('Failed to execute threshold check: ' + err.message);
    } finally {
      setCronRunning(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (orderFilter === 'all') return true;
    return o.orderStatus === orderFilter;
  });

  const lowStockCount = inventory.filter(i => i.stock <= i.threshold).length;

  return (
    <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-stone-100">
      
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-xs font-semibold tracking-wider uppercase mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Administrator Control Center
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Kitchen & Inventory Management
          </h1>
          <p className="text-stone-400 text-sm mt-1">
            Real-time stock monitoring, automated node-cron alerts, and live order status controller
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-700 rounded-xl text-xs font-bold text-stone-200 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
          </button>
          <button
            onClick={handleTriggerCronCheck}
            disabled={cronRunning}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            <BellRing className={`w-3.5 h-3.5 ${cronRunning ? 'animate-spin' : ''}`} />
            {cronRunning ? 'Checking...' : 'Run Stock Check Now'}
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {cronAlertNotice && (
        <div className="mt-4 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{cronAlertNotice}</span>
          </div>
          <button onClick={() => setCronAlertNotice('')} className="text-amber-400 font-bold hover:underline">Dismiss</button>
        </div>
      )}

      {/* Top Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium">
            <span>Total Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">₹{stats.totalRevenue}</div>
          <div className="text-[11px] text-emerald-400 mt-1">Paid orders verified</div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{orders.length}</div>
          <div className="text-[11px] text-stone-400 mt-1">Lifetime customer orders</div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium">
            <span>Active Orders</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {orders.filter(o => !['Delivered', 'Cancelled'].includes(o.orderStatus)).length}
          </div>
          <div className="text-[11px] text-blue-400 mt-1">In kitchen & transit</div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
          <div className="flex items-center justify-between text-stone-400 text-xs font-medium">
            <span>Low Stock Items</span>
            <AlertTriangle className={`w-4 h-4 ${lowStockCount > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`} />
          </div>
          <div className={`text-2xl font-black mt-2 ${lowStockCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
            {lowStockCount}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            {lowStockCount > 0 ? 'Below threshold (<20)' : 'All stocks healthy'}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 rounded-2xl bg-stone-900 border border-stone-800 mb-6 max-w-lg">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'inventory' ? 'bg-amber-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          Inventory Dashboard
          {lowStockCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black">
              {lowStockCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'orders' ? 'bg-amber-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Incoming Orders ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('alerts')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'alerts' ? 'bg-amber-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'
          }`}
        >
          <Mail className="w-4 h-4" />
          Email Alert Logs ({emailLogs.length})
        </button>
      </div>

      {/* TAB 1: INVENTORY MANAGEMENT DASHBOARD */}
      {activeTab === 'inventory' && (
        <div className="space-y-8">
          
          {/* Scheduled Cron Info Strip */}
          <div className="p-4 rounded-2xl bg-stone-900/90 border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Automated Scheduled Monitor (node-cron)</h4>
                <p className="text-xs text-stone-400">
                  Runs every 60 seconds. Dispatches automated low-stock email alerts to <code className="text-amber-300">admin@pizzanova.com</code> whenever stock &le; threshold.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Cron Active
              </span>
              <button
                onClick={handleTriggerCronCheck}
                disabled={cronRunning}
                className="px-3.5 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold rounded-xl border border-stone-700 transition"
              >
                Trigger Check Now
              </button>
            </div>
          </div>

          {/* Categories: Bases, Sauces, Cheeses, Vegetables */}
          {[
            { key: 'base', title: 'Pizza Bases (5 Options)', count: 5, items: inventory.filter(i => i.category === 'base') },
            { key: 'sauce', title: 'Gourmet Sauces (5 Options)', count: 5, items: inventory.filter(i => i.category === 'sauce') },
            { key: 'cheese', title: 'Cheeses & Melts (5 Options)', count: 5, items: inventory.filter(i => i.category === 'cheese') },
            { key: 'vegetable', title: 'Fresh Vegetables (7 Options)', count: 7, items: inventory.filter(i => i.category === 'vegetable') }
          ].map((cat) => (
            <div key={cat.key} className="bg-stone-900/90 rounded-2xl p-5 border border-stone-800">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-800">
                <div>
                  <h3 className="text-lg font-black text-white">{cat.title}</h3>
                  <p className="text-xs text-stone-400">Stock automatically decremented on order placement</p>
                </div>
                <span className="text-xs font-semibold text-stone-400 bg-stone-800 px-3 py-1 rounded-full">
                  {cat.items.length} Ingredients
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.items.map((item) => {
                  const isLow = item.stock <= item.threshold;
                  const isOut = item.stock === 0;
                  const isEditing = editingItem && editingItem.id === (item._id || item.id);

                  return (
                    <div
                      key={item._id || item.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isOut
                          ? 'bg-red-950/20 border-red-800/80'
                          : isLow
                          ? 'bg-amber-950/20 border-amber-800/80'
                          : 'bg-stone-800/50 border-stone-700/60'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-white text-base">{item.name}</div>
                          <div className="text-[11px] text-stone-400 uppercase tracking-wider mt-0.5">
                            Unit: {item.unit || 'units'}
                          </div>
                        </div>

                        {/* Status Badge */}
                        {isOut ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
                            OUT OF STOCK
                          </span>
                        ) : isLow ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
                            LOW STOCK
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                            IN STOCK
                          </span>
                        )}
                      </div>

                      {/* Stock Level Bar */}
                      <div className="my-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-stone-400">Current Stock:</span>
                          <span className={`font-black ${isLow ? 'text-amber-400' : 'text-white'}`}>
                            {item.stock} {item.unit || 'units'}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-900 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOut ? 'bg-red-600' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, (item.stock / 60) * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-stone-500 mt-1">
                          <span>Threshold Alert: &le; {item.threshold} units</span>
                          <span>Max Scale: 60</span>
                        </div>
                      </div>

                      {/* Editing View */}
                      {isEditing ? (
                        <div className="p-3 bg-stone-950 rounded-xl border border-stone-700 space-y-2 mt-3">
                          <div className="text-[11px] font-bold text-amber-400">Edit Stock & Configurable Threshold</div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="text-[10px] text-stone-400 block">Stock:</label>
                              <input
                                type="number"
                                min={0}
                                value={editingItem.stock}
                                onChange={(e) => setEditingItem({ ...editingItem, stock: e.target.value })}
                                className="w-full px-2 py-1 bg-stone-900 border border-stone-700 rounded text-white font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-stone-400 block">Threshold:</label>
                              <input
                                type="number"
                                min={1}
                                value={editingItem.threshold}
                                onChange={(e) => setEditingItem({ ...editingItem, threshold: e.target.value })}
                                className="w-full px-2 py-1 bg-stone-900 border border-stone-700 rounded text-white font-mono"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => handleSaveItemEdit(item)}
                              className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center justify-center gap-1"
                            >
                              <Save className="w-3 h-3" /> Save
                            </button>
                            <button
                              onClick={() => setEditingItem(null)}
                              className="px-3 py-1 bg-stone-800 text-stone-400 rounded text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Manual Controls Strip */
                        <div className="flex items-center justify-between pt-2 border-t border-stone-700/40 mt-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleUpdateStockManual(item, -1)}
                              className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center transition"
                              title="Decrease by 1"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-bold text-white">{item.stock}</span>
                            <button
                              onClick={() => handleUpdateStockManual(item, 1)}
                              className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center transition"
                              title="Increase by 1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleRestock(item, 50)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30 transition"
                            >
                              +50 Restock
                            </button>
                            <button
                              onClick={() => setEditingItem({ id: item._id || item.id, stock: item.stock, threshold: item.threshold })}
                              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition"
                              title="Edit Threshold / Stock"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

        </div>
      )}

      {/* TAB 2: ORDER MANAGEMENT PANEL */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          
          {/* Order Status Filters */}
          <div className="flex flex-wrap gap-2 items-center justify-between bg-stone-900 p-4 rounded-2xl border border-stone-800">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Orders' },
                { id: 'Order Received', label: 'Order Received' },
                { id: 'In Kitchen', label: 'In Kitchen' },
                { id: 'Sent to Delivery', label: 'Sent to Delivery' },
                { id: 'Delivered', label: 'Delivered' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setOrderFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    orderFilter === f.id
                      ? 'bg-amber-500 text-stone-950'
                      : 'bg-stone-800/80 text-stone-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-stone-400">
              Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
            </div>
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 bg-stone-900 rounded-2xl border border-stone-800 text-stone-500">
                No orders matching filter "{orderFilter}".
              </div>
            ) : (
              filteredOrders.map((order) => {
                const orderId = order._id || order.id;
                const isUpdating = updatingId === orderId;

                return (
                  <div
                    key={orderId}
                    className="p-5 rounded-2xl bg-stone-900 border border-stone-800 hover:border-stone-700 transition space-y-4"
                  >
                    {/* Top Row */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                            #{orderId.slice(-8)}
                          </span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            order.paymentStatus === 'Paid'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}>
                            {order.paymentMethod} • {order.paymentStatus}
                          </span>
                        </div>
                        <div className="text-xs text-stone-400 mt-1">
                          Placed: {new Date(order.createdAt).toLocaleString()} | Customer: <strong className="text-white">{order.deliveryAddress?.name || 'Customer'}</strong> ({order.deliveryAddress?.phone})
                        </div>
                      </div>

                      {/* Current Status Badge & Action Controls */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-[10px] uppercase font-bold text-stone-400">Current Status</div>
                          <div className="text-sm font-black text-amber-400">{order.orderStatus}</div>
                        </div>

                        {/* Status Transition Buttons */}
                        <div className="flex gap-1.5">
                          {['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'].map((statusOption) => (
                            <button
                              key={statusOption}
                              disabled={isUpdating || order.orderStatus === statusOption}
                              onClick={() => handleStatusChange(orderId, statusOption)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                order.orderStatus === statusOption
                                  ? 'bg-amber-500 text-stone-950 cursor-default'
                                  : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                              } disabled:opacity-40`}
                            >
                              {statusOption}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Middle Row: Items & Ingredients Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <span className="font-bold text-stone-400 uppercase tracking-wider text-[11px]">Ordered Items:</span>
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-stone-950 border border-stone-800">
                            <div className="flex justify-between font-bold text-white">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="text-amber-400">₹{item.totalPrice}</span>
                            </div>
                            <div className="text-[11px] text-stone-400 mt-0.5">
                              Base: {item.base || item.crust || 'Thin Crust'} | Sauce: {item.sauce || 'Classic Marinara'} | Cheese: {item.cheese || 'Mozzarella'}
                            </div>
                            {item.vegetables?.length > 0 && (
                              <div className="text-[11px] text-stone-500 mt-0.5">
                                Veggies: {item.vegetables.join(', ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1.5">
                        <span className="font-bold text-stone-400 uppercase tracking-wider text-[11px]">Delivery Location:</span>
                        <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                          <p className="text-white font-medium">{order.deliveryAddress?.street}</p>
                          <p className="text-stone-400">{order.deliveryAddress?.city}, {order.deliveryAddress?.zipCode}</p>
                          <p className="text-stone-500">Phone: {order.deliveryAddress?.phone}</p>
                          <div className="pt-2 border-t border-stone-800 flex justify-between font-bold text-sm">
                            <span>Total Bill:</span>
                            <span className="text-amber-400 font-black">₹{order.totalAmount}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AUTOMATED EMAIL ALERT LOGS */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
            <h3 className="font-bold text-white text-base">Automated Notification Dispatch Logs</h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Live inspection stream of system-generated nodemailer emails for low stock thresholds and authentication tokens.
            </p>
          </div>

          <div className="space-y-3">
            {emailLogs.length === 0 ? (
              <div className="text-center py-12 bg-stone-900 rounded-2xl border border-stone-800 text-stone-500">
                No notification emails recorded in current runtime session.
              </div>
            ) : (
              emailLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                        log.type === 'LOW_STOCK_ALERT'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : 'bg-blue-950 text-blue-400 border border-blue-800'
                      }`}>
                        {log.type}
                      </span>
                      <span className="font-bold text-sm text-white">{log.subject}</span>
                    </div>
                    <p className="text-xs text-stone-400">
                      Dispatched to: <strong className="text-stone-200">{log.to}</strong> at {new Date(log.timestamp).toLocaleTimeString()}
                    </p>
                    {log.items && (
                      <p className="text-xs text-amber-400">
                        Breached Items: {log.items.map(i => `${i.name} (${i.stock} left)`).join(', ')}
                      </p>
                    )}
                  </div>

                  {log.previewUrl && (
                    <a
                      href={log.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold rounded-xl border border-stone-700 flex items-center gap-1.5 shrink-0 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                      View Mailbox Preview
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};
