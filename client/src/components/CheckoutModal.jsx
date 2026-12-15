import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { 
  X, 
  CreditCard, 
  Banknote, 
  MapPin, 
  ShieldCheck, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Lock
} from 'lucide-react';

export const CheckoutModal = ({ isOpen, onClose, onOrderSuccess }) => {
  const { user } = useAuth();
  const { cartItems, subtotal, tax, deliveryFee, discount, grandTotal, appliedCoupon, clearCart } = useCart();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '+91 9876543210',
    street: user?.addresses?.[0]?.street || 'Flat 402, Sunshine Residency, Park Street',
    city: user?.addresses?.[0]?.city || 'Bangalore',
    state: user?.addresses?.[0]?.state || 'Karnataka',
    zipCode: user?.addresses?.[0]?.zipCode || '560001',
    landmark: user?.addresses?.[0]?.landmark || 'Opposite City Garden'
  });

  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSimulatedRazorpayModal, setShowSimulatedRazorpayModal] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [pendingRzpOrderId, setPendingRzpOrderId] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
        ...(user.addresses?.[0] ? user.addresses[0] : {})
      }));
    }
  }, [user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name || !formData.phone || !formData.street || !formData.city || !formData.zipCode) {
      setErrorMsg('Please fill in all mandatory delivery address fields.');
      return;
    }

    setLoading(true);

    try {
      // 1. Create order record on server
      const orderPayload = {
        items: cartItems,
        deliveryAddress: {
          name: formData.name,
          phone: formData.phone,
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          landmark: formData.landmark
        },
        guestInfo: !user ? { name: formData.name, email: formData.email, phone: formData.phone } : undefined,
        paymentMethod,
        subtotal,
        tax,
        deliveryFee,
        discount,
        couponCode: appliedCoupon?.code || '',
        totalAmount: grandTotal
      };

      const orderRes = await api.createOrder(orderPayload);
      if (!orderRes.success || !orderRes.order) {
        throw new Error(orderRes.message || 'Failed to create order');
      }

      const createdOrder = orderRes.order;

      // 2. Check payment method
      if (paymentMethod === 'COD') {
        clearCart();
        setLoading(false);
        onClose();
        onOrderSuccess(createdOrder._id || createdOrder.id);
        return;
      }

      // 3. Razorpay payment flow
      const keyData = await api.getRazorpayKey();
      const rzpOrderData = await api.createRazorpayOrder(grandTotal, createdOrder._id || createdOrder.id);

      const rzpOrderId = rzpOrderData.order?.id || `order_rzp_${Date.now()}`;
      const razorpayKey = keyData.key || 'rzp_test_5PizzaNovaKey';

      // If Razorpay SDK is loaded in browser
      if (typeof window.Razorpay !== 'undefined' && !rzpOrderData.mock) {
        const options = {
          key: razorpayKey,
          amount: Math.round(grandTotal * 100),
          currency: 'INR',
          name: 'PizzaNova Artisan Pizza',
          description: `Order #${(createdOrder._id || createdOrder.id).slice(-6)}`,
          image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=200&q=80',
          order_id: rzpOrderId,
          handler: async function (response) {
            try {
              const verifyRes = await api.verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                app_order_id: createdOrder._id || createdOrder.id
              });

              if (verifyRes.success) {
                clearCart();
                setLoading(false);
                onClose();
                onOrderSuccess(createdOrder._id || createdOrder.id);
              } else {
                setErrorMsg('Payment verification failed. Please contact support.');
                setLoading(false);
              }
            } catch (err) {
              setErrorMsg('Error verifying payment: ' + err.message);
              setLoading(false);
            }
          },
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: '#e11d48'
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            }
          }
        };

        const razorpayInstance = new window.Razorpay(options);
        razorpayInstance.on('payment.failed', function (response) {
          setErrorMsg(`Payment Failed: ${response.error.description}`);
          setLoading(false);
        });
        razorpayInstance.open();
      } else {
        // Simulated Razorpay Checkout Modal (Perfect for local development / testing with simulated UPI or Card)
        setPendingOrderId(createdOrder._id || createdOrder.id);
        setPendingRzpOrderId(rzpOrderId);
        setShowSimulatedRazorpayModal(true);
        setLoading(false);
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setErrorMsg(err.message || 'Something went wrong during checkout.');
      setLoading(false);
    }
  };

  const handleSimulatedPaymentComplete = async () => {
    setLoading(true);
    try {
      const mockPaymentId = `pay_rzp_mock_${Date.now()}`;
      const verifyRes = await api.verifyPayment({
        razorpay_order_id: pendingRzpOrderId,
        razorpay_payment_id: mockPaymentId,
        razorpay_signature: 'simulated_rzp_valid_sig',
        app_order_id: pendingOrderId
      });

      if (verifyRes.success) {
        clearCart();
        setShowSimulatedRazorpayModal(false);
        setLoading(false);
        onClose();
        onOrderSuccess(pendingOrderId);
      } else {
        setErrorMsg('Verification failed');
        setLoading(false);
      }
    } catch (err) {
      setErrorMsg('Error: ' + err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
        <div className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
          
          {/* Modal Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Checkout & Delivery</h3>
                <p className="text-xs text-slate-400">Complete your address and payment details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Form Scrollable Body */}
          <form onSubmit={handlePlaceOrder} className="p-6 overflow-y-auto space-y-6 flex-1">
            
            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Address Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>1. Delivery Address</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Karan Patel"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Mobile Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Street Address / Flat / Building *</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Flat 402, Sunshine Residency, Park Street"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Bangalore"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Pincode / Zip Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 560001"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="e.g. Near Metro Station / Opposite Park"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-4 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <span>2. Select Payment Gateway</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Razorpay Option */}
                <div
                  onClick={() => setPaymentMethod('Razorpay')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                    paymentMethod === 'Razorpay'
                      ? 'border-rose-500 bg-rose-500/10 shadow-lg'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                        💳
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white">Razorpay</h4>
                        <span className="text-[10px] text-emerald-400 font-semibold">Recommended</span>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'Razorpay' ? 'border-rose-500 bg-rose-500' : 'border-slate-600'
                      }`}
                    >
                      {paymentMethod === 'Razorpay' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards & Netbanking.
                  </p>
                </div>

                {/* Cash on Delivery Option */}
                <div
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                    paymentMethod === 'COD'
                      ? 'border-amber-500 bg-amber-500/10 shadow-lg'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                        💵
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white">Cash on Delivery</h4>
                        <span className="text-[10px] text-slate-400">Pay at Doorstep</span>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'COD' ? 'border-amber-500 bg-amber-500' : 'border-slate-600'
                      }`}
                    >
                      {paymentMethod === 'COD' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Pay with Cash or QR Code when your pizza arrives.
                  </p>
                </div>
              </div>
            </div>

            {/* Bill & Order Summary Strip */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 pb-1.5 border-b border-slate-800/80">
                3. Order Summary ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
              </div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.cartItemId} className="flex items-start justify-between gap-2 text-[11px]">
                    <div className="text-slate-300">
                      <span className="font-bold text-white">{item.quantity}× {item.name}</span>
                      <span className="text-slate-500 block capitalize">
                        {item.size}{item.crust ? ` • ${item.crust}` : ''}
                        {item.sauce ? ` • ${item.sauce}` : ''}
                        {item.cheese ? ` • ${item.cheese}` : ''}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-200 shrink-0">₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>Items Subtotal ({cartItems.length} items)</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (5%)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : `₹${deliveryFee}`}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-slate-800">
                <span>Total Payable Amount</span>
                <span className="text-rose-400">₹{grandTotal}</span>
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl glow-btn font-black text-sm flex items-center justify-center gap-2 shadow-2xl cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                  <span>
                    {paymentMethod === 'Razorpay'
                      ? `Pay ₹${grandTotal} via Razorpay`
                      : `Confirm Cash on Delivery (₹${grandTotal})`}
                  </span>
                </>
              )}
            </button>

          </form>

        </div>
      </div>

      {/* Simulated Razorpay Modal (Test Mode - clicking "Success" confirms the order) */}
      {showSimulatedRazorpayModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500/50 p-6 shadow-2xl space-y-5 text-center">
            
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-500 mx-auto flex items-center justify-center shadow-lg">
              <span className="text-3xl">💳</span>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Razorpay Checkout (Test Mode)
              </span>
              <h3 className="text-xl font-black text-white mt-2">Pay ₹{grandTotal}</h3>
              <p className="text-xs text-slate-400 mt-1">
                Razorpay Order ID: <span className="font-mono text-amber-300">{pendingRzpOrderId}</span>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-left text-xs">
              <p className="text-slate-300 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Test Mode Payment Simulator:
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Clicking <strong>"Success"</strong> will authenticate payment verification and automatically confirm your pizza order!
              </p>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSimulatedPaymentComplete}
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  <span>Success (Confirm Order)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('Payment cancelled or simulated failure.');
                    setShowSimulatedRazorpayModal(false);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-400 text-xs font-semibold transition"
                >
                  Simulate Failure / Cancel
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
