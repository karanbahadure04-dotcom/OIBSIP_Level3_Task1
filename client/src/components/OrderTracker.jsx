import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { getSocket } from '../services/socket';
import { 
  Clock, 
  CheckCircle, 
  Bike, 
  UtensilsCrossed, 
  MapPin, 
  Phone, 
  Search, 
  RefreshCw,
  PackageCheck,
  Radio,
  Sparkles
} from 'lucide-react';

const TRACKING_STAGES = [
  { id: 'Order Received', title: 'Order Received', icon: Clock, desc: 'Your order was received and confirmed by kitchen' },
  { id: 'In Kitchen', title: 'In Kitchen', icon: UtensilsCrossed, desc: 'Fresh dough hand-tossed with selected sauce & toppings' },
  { id: 'Sent to Delivery', title: 'Sent to Delivery', icon: Bike, desc: 'Rider is on the way with your piping-hot pizza' },
  { id: 'Delivered', title: 'Delivered', icon: PackageCheck, desc: 'Delivered to your doorstep! Buon Appetito!' }
];

export const OrderTracker = ({ orderId: initialOrderId, onBackToMenu }) => {
  const [searchId, setSearchId] = useState(initialOrderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);

  const fetchOrder = async (id) => {
    if (!id) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getOrderById(id);
      if (res.success && res.order) {
        setOrder(res.order);
      } else {
        setErrorMsg('Order not found. Please verify the Order ID.');
      }
    } catch (err) {
      setErrorMsg('Failed to fetch order status. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setSearchId(initialOrderId);
      fetchOrder(initialOrderId);
    } else {
      fetchOrder('order_demo_101');
    }

    // Connect to Socket.io for live updates
    const socket = getSocket();
    setSocketConnected(socket.connected);

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    const handleStatusUpdate = ({ orderId, status, order: updatedOrder }) => {
      console.log('⚡ [Live Tracker] Order status update received:', orderId, status);
      if (order && (order._id === orderId || order.id === orderId)) {
        setOrder(updatedOrder);
      }
    };

    socket.on('order_status_updated', handleStatusUpdate);

    // Polling fallback every 4 seconds
    const interval = setInterval(() => {
      if (searchId) {
        api.getOrderById(searchId).then(res => {
          if (res.success && res.order) {
            setOrder(res.order);
          }
        }).catch(() => {});
      }
    }, 4000);

    return () => {
      socket.off('order_status_updated', handleStatusUpdate);
      clearInterval(interval);
    };
  }, [initialOrderId, searchId]);

  const getStageIndex = (status) => {
    const idx = TRACKING_STAGES.findIndex((s) => s.id === status);
    return idx === -1 ? 0 : idx;
  };

  const currentStageIndex = order ? getStageIndex(order.orderStatus) : 0;

  return (
    <div className="pt-24 pb-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-stone-100">
      
      {/* Search Bar Strip */}
      <div className="mb-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(searchId.trim());
          }}
          className="flex gap-2 max-w-lg mx-auto"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Order ID (e.g. order_demo_101)"
              className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 shadow-lg transition"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'Track'}
          </button>
        </form>

        {errorMsg && (
          <p className="text-center text-xs text-red-400 mt-2 font-medium">{errorMsg}</p>
        )}
      </div>

      {order && (
        <div className="space-y-6">
          
          {/* Header Card */}
          <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                  Order #{order._id?.slice(-8) || order.id?.slice(-8)}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Radio className="w-3 h-3 animate-pulse text-emerald-400" /> Real-Time Live Sync
                </span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                Estimated Delivery: 25 - 35 mins
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchOrder(order._id || order.id)}
                className="p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
                title="Refresh Status"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              {onBackToMenu && (
                <button
                  onClick={onBackToMenu}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs transition shadow-lg shadow-amber-500/20"
                >
                  Order More
                </button>
              )}
            </div>
          </div>

          {/* Real-time Visual Status Timeline */}
          <div className="p-6 md:p-8 rounded-3xl bg-stone-900 border border-stone-800 shadow-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-6 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Live Kitchen & Delivery Progress
            </h3>

            {/* Stages Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
              {TRACKING_STAGES.map((stage, idx) => {
                const IconComponent = stage.icon;
                const isCompleted = idx < currentStageIndex;
                const isCurrent = idx === currentStageIndex;

                return (
                  <div
                    key={stage.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isCurrent
                        ? 'bg-amber-500/15 border-amber-500 shadow-lg shadow-amber-500/10'
                        : isCompleted
                        ? 'bg-stone-800/80 border-stone-700 text-stone-300'
                        : 'bg-stone-950/40 border-stone-800/80 text-stone-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isCurrent
                          ? 'bg-amber-500 text-stone-950 shadow-md animate-bounce'
                          : isCompleted
                          ? 'bg-emerald-500 text-white'
                          : 'bg-stone-800 text-stone-500'
                      }`}>
                        {isCompleted ? <CheckCircle className="w-5 h-5" /> : <IconComponent className="w-5 h-5" />}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                        Step {idx + 1}
                      </span>
                    </div>

                    <div className="font-bold text-sm text-white">{stage.title}</div>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed">{stage.desc}</p>

                    {isCurrent && (
                      <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" /> Current Stage
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Details & Summary Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Items Breakdown */}
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h4 className="font-bold text-white text-base">Ordered Pizzas & Specifications</h4>
              <div className="space-y-3">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-stone-950 border border-stone-800">
                    <div className="flex justify-between font-bold text-white text-sm">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="text-amber-400">₹{item.totalPrice}</span>
                    </div>
                    <div className="text-xs text-stone-400 mt-1">
                      Base: <span className="text-stone-200">{item.base || item.crust || 'Thin Crust'}</span> • Sauce: <span className="text-stone-200">{item.sauce || 'Classic Marinara'}</span> • Cheese: <span className="text-stone-200">{item.cheese || 'Mozzarella'}</span>
                    </div>
                    {item.vegetables?.length > 0 && (
                      <div className="text-xs text-stone-500 mt-0.5">
                        Topped with: {item.vegetables.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Price summary */}
              <div className="pt-4 border-t border-stone-800 space-y-1.5 text-xs text-stone-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span>₹{order.tax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Discount ({order.couponCode})</span>
                    <span>-₹{order.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-white pt-2 border-t border-stone-800">
                  <span>Total Amount Paid</span>
                  <span className="text-amber-400">₹{order.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Delivery & Rider Info */}
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h4 className="font-bold text-white text-base">Delivery Details</h4>
              
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-stone-300 font-semibold">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{order.deliveryAddress?.street}</span>
                </div>
                <p className="pl-6 text-stone-400">
                  {order.deliveryAddress?.city}, {order.deliveryAddress?.zipCode}
                </p>
                <div className="flex items-center gap-2 text-stone-400 pt-2 border-t border-stone-800">
                  <Phone className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Phone: {order.deliveryAddress?.phone}</span>
                </div>
              </div>

              {/* Delivery Rider Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-stone-950 to-stone-900 border border-stone-800 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl font-bold">
                  🛵
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Delivery Rider: Rajesh Sharma</div>
                  <div className="text-xs text-stone-400">Assigned Delivery Partner • Verified & Vaccinated</div>
                  <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">● Active on GPS Navigation</div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
