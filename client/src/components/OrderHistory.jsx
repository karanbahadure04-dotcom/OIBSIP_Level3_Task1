import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Clock, ShoppingBag, ArrowRight, RefreshCw, CheckCircle } from 'lucide-react';

export const OrderHistory = ({ onTrackOrder }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getMyOrders();
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error('Fetch my orders error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="pt-24 pb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">My Past Orders</h2>
          <p className="text-xs text-slate-400 mt-1">
            Track live deliveries or check receipts of past delicious meals
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-3xl mx-auto">
            🍕
          </div>
          <h3 className="text-base font-bold text-white">No orders yet</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Explore our artisanal menu and taste our 48-hour fermented crust!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id || order.id}
              className="glass-panel p-5 rounded-3xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-rose-400">
                    #{order._id?.slice(-8) || order.id?.slice(-8)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleDateString()} at{' '}
                    {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                    {order.orderStatus}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {order.items?.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-slate-300"
                    >
                      {item.quantity}x {item.name} ({item.size})
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-400">
                  Paid via <span className="text-white font-semibold">{order.paymentMethod}</span> • Status:{' '}
                  <span className="text-emerald-400 font-bold">{order.paymentStatus}</span>
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800 gap-3">
                <p className="text-xl font-black text-white">₹{order.totalAmount}</p>
                <button
                  onClick={() => onTrackOrder(order._id || order.id)}
                  className="px-4 py-2 rounded-xl glow-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Track Live</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
