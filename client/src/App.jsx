import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { PizzaCard } from './components/PizzaCard';
import { CustomizationModal } from './components/CustomizationModal';
import { CustomPizzaBuilder } from './components/CustomPizzaBuilder';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTracker } from './components/OrderTracker';
import { AdminDashboard } from './components/AdminDashboard';
import { OrderHistory } from './components/OrderHistory';
import { AuthModal } from './components/AuthModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { api } from './services/api';
import { Search, SlidersHorizontal, Sparkles, Filter, Leaf } from 'lucide-react';

const CATEGORIES = ['All', 'Veg', 'Non-Veg', 'Beverages', 'Desserts'];

function MainContent() {
  const { user, isAdmin, verifyEmail } = useAuth();
  const [activeView, setActiveView] = useState('menu'); // 'menu' | 'custom-builder' | 'tracker' | 'admin' | 'orders'
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & search
  const [activeCategory, setActiveCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');

  // Modals state
  const [customizingPizza, setCustomizingPizza] = useState(null);
  const [customizingInitialSize, setCustomizingInitialSize] = useState('regular');
  const [customizingInitialCrust, setCustomizingInitialCrust] = useState('Thin Crust');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialView, setAuthModalInitialView] = useState('login');
  const [authResetToken, setAuthResetToken] = useState('');
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState('order_demo_101');

  // Check URL pathname for email verification or password reset links
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/verify-email/')) {
      const token = path.replace('/verify-email/', '');
      if (token) {
        verifyEmail(token).then((res) => {
          if (res.success) {
            alert('🎉 ' + res.message);
            window.history.pushState({}, '', '/');
          } else {
            alert('⚠️ ' + (res.message || 'Verification link expired or invalid'));
          }
        });
      }
    } else if (path.startsWith('/reset-password/')) {
      const token = path.replace('/reset-password/', '');
      if (token) {
        setAuthResetToken(token);
        setAuthModalInitialView('reset');
        setIsAuthModalOpen(true);
        window.history.pushState({}, '', '/');
      }
    } else if (path.startsWith('/admin')) {
      if (isAdmin) {
        setActiveView('admin');
      } else {
        setIsAdminModalOpen(true);
      }
    }
  }, [isAdmin]);

  // Fetch Pizzas
  const loadPizzas = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory !== 'All') params.category = activeCategory;
      if (vegOnly) params.vegOnly = 'true';
      if (searchQuery) params.search = searchQuery;
      if (sortBy !== 'popular') params.sortBy = sortBy;

      const res = await api.getPizzas(params);
      if (res.success) {
        setPizzas(res.pizzas || []);
      }
    } catch (err) {
      console.error('Failed to fetch pizzas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPizzas();
  }, [activeCategory, vegOnly, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadPizzas();
  };

  const handleOpenCustomize = (pizza, size, crust) => {
    setCustomizingPizza(pizza);
    setCustomizingInitialSize(size);
    setCustomizingInitialCrust(crust);
  };

  const handleOrderSuccess = (newOrderId) => {
    setTrackingOrderId(newOrderId);
    setActiveView('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-stone-100 flex flex-col selection:bg-amber-500 selection:text-stone-950">
      
      {/* Top Fixed Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        openAuthModal={() => setIsAuthModalOpen(true)}
        openAdminModal={() => setIsAdminModalOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === 'menu' && (
          <div>
            {/* Hero Banner Section */}
            <HeroBanner
              onExploreMenu={() => {
                const el = document.getElementById('menu-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenBuilder={() => setActiveView('custom-builder')}
            />

            {/* Menu Section */}
            <div id="menu-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              
              {/* Featured Menu Categories Spotlight with Market Rates */}
              <div className="mb-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div 
                  onClick={() => { setActiveCategory('Veg'); setVegOnly(true); }}
                  className="cursor-pointer group p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-stone-900 to-stone-900 border border-emerald-500/30 hover:border-emerald-500/60 transition-all shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🍕</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">From ₹249</span>
                  </div>
                  <h4 className="text-xs font-black text-white group-hover:text-emerald-400 transition-colors">Artisanal Veg Pizzas</h4>
                  <p className="text-[11px] text-stone-400 mt-1 line-clamp-1">New York-Style, Spinach, Artichoke, Peppers</p>
                  <div className="mt-2 text-[10px] font-semibold text-emerald-400/90 flex items-center gap-1">
                    <span>Explore 4K Menu</span> →
                  </div>
                </div>

                <div 
                  onClick={() => { setActiveCategory('Non-Veg'); setVegOnly(false); }}
                  className="cursor-pointer group p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 via-stone-900 to-stone-900 border border-rose-500/30 hover:border-rose-500/60 transition-all shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🍗</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">From ₹339</span>
                  </div>
                  <h4 className="text-xs font-black text-white group-hover:text-rose-400 transition-colors">Non-Veg Chicken Special</h4>
                  <p className="text-[11px] text-stone-400 mt-1 line-clamp-1">Tikka, Pepperoni, BBQ, Supreme, Peri-Peri</p>
                  <div className="mt-2 text-[10px] font-semibold text-rose-400/90 flex items-center gap-1">
                    <span>Explore 4K Menu</span> →
                  </div>
                </div>

                <div 
                  onClick={() => { setActiveCategory('Beverages'); setVegOnly(false); }}
                  className="cursor-pointer group p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-stone-900 to-stone-900 border border-cyan-500/30 hover:border-cyan-500/60 transition-all shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🥤</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">From ₹79</span>
                  </div>
                  <h4 className="text-xs font-black text-white group-hover:text-cyan-400 transition-colors">Chilled Beverages</h4>
                  <p className="text-[11px] text-stone-400 mt-1 line-clamp-1">Cold Coffee, Oreo, Shakes & Iced Tea</p>
                  <div className="mt-2 text-[10px] font-semibold text-cyan-400/90 flex items-center gap-1">
                    <span>Explore 4K Menu</span> →
                  </div>
                </div>

                <div 
                  onClick={() => { setActiveCategory('Desserts'); setVegOnly(false); }}
                  className="cursor-pointer group p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 via-stone-900 to-stone-900 border border-amber-500/30 hover:border-amber-500/60 transition-all shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🍰</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">From ₹149</span>
                  </div>
                  <h4 className="text-xs font-black text-white group-hover:text-amber-400 transition-colors">Gourmet Desserts</h4>
                  <p className="text-[11px] text-stone-400 mt-1 line-clamp-1">Kunafa Cheesecake, Lava Cake, Tiramisu</p>
                  <div className="mt-2 text-[10px] font-semibold text-amber-400/90 flex items-center gap-1">
                    <span>Explore 4K Menu</span> →
                  </div>
                </div>
              </div>

              {/* Category Pills & Filters Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                
                {/* Category Selector */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20'
                          : 'bg-stone-900 border border-stone-800 text-stone-400 hover:text-white hover:border-stone-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Right Search & Veg Toggle */}
                <div className="flex items-center gap-3">
                  
                  {/* Veg Only Toggle */}
                  <button
                    onClick={() => setVegOnly(!vegOnly)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      vegOnly
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 shadow-sm'
                        : 'border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Veg Only</span>
                  </button>

                  {/* Search Bar Form */}
                  <form onSubmit={handleSearchSubmit} className="relative min-w-[200px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pizza varieties..."
                      className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-8 pr-3 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
                    />
                  </form>

                  {/* Sort By */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-stone-900 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-amber-500 cursor-pointer hidden sm:block"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="rating">Top Rated</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>

                </div>

              </div>

              {/* Pizza Grid */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-96 rounded-3xl bg-stone-900/60 animate-pulse border border-stone-800/80" />
                  ))}
                </div>
              ) : pizzas.length === 0 ? (
                <div className="bg-stone-900/90 p-16 rounded-3xl text-center space-y-3 border border-stone-800">
                  <span className="text-4xl">🍕</span>
                  <h3 className="text-lg font-bold text-white">No Pizzas Found</h3>
                  <p className="text-xs text-stone-400">
                    Try adjusting your filters, category, or search term.
                  </p>
                  <button
                    onClick={() => {
                      setActiveCategory('All');
                      setVegOnly(false);
                      setSearchQuery('');
                    }}
                    className="mt-2 px-4 py-2 rounded-xl bg-stone-800 text-xs font-bold text-white hover:bg-stone-700"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pizzas.map((pizza) => (
                    <PizzaCard
                      key={pizza._id || pizza.id}
                      pizza={pizza}
                      onCustomize={handleOpenCustomize}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

        {/* Custom Pizza Workshop (4-Step Flow) */}
        {activeView === 'custom-builder' && (
          <div className="pt-20">
            <CustomPizzaBuilder
              onFinish={() => {
                // Custom pizza added to cart
              }}
            />
          </div>
        )}

        {/* Live Order Tracker (Order Received -> In Kitchen -> Sent to Delivery) */}
        {activeView === 'tracker' && (
          <OrderTracker
            orderId={trackingOrderId}
            onBackToMenu={() => setActiveView('menu')}
          />
        )}

        {/* Admin Dashboard (Inventory + Orders + Low Stock Cron Alerts) */}
        {activeView === 'admin' && <AdminDashboard />}

        {/* Customer Order History */}
        {activeView === 'orders' && (
          <OrderHistory
            onTrackOrder={(id) => {
              setTrackingOrderId(id);
              setActiveView('tracker');
            }}
          />
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer onCheckout={() => setIsCheckoutModalOpen(true)} />

      {/* Customization Modal */}
      {customizingPizza && (
        <CustomizationModal
          pizza={customizingPizza}
          initialSize={customizingInitialSize}
          initialCrust={customizingInitialCrust}
          onClose={() => setCustomizingPizza(null)}
        />
      )}

      {/* Checkout & Razorpay Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Customer Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialView={authModalInitialView}
        initialResetToken={authResetToken}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthModalInitialView('login');
          setAuthResetToken('');
        }}
      />

      {/* Dedicated Separate Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSuccess={() => setActiveView('admin')}
      />

      {/* Footer */}
      <footer className="border-t border-stone-800/80 bg-stone-950 py-12 mt-16 text-stone-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍕</span>
              <span className="brand-font text-xl font-black text-white">
                Pizza<span className="text-amber-500">Nova</span>
              </span>
            </div>
            <p className="text-stone-400 leading-relaxed">
              Crafting authentic artisan pizzas with 48-hour slow fermented sourdough and stone-baked to crisp perfection.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">Tech Stack</h4>
            <ul className="space-y-1.5 text-stone-400">
              <li>• Frontend: React 18 & Vite</li>
              <li>• Backend: Node.js & Express</li>
              <li>• Database: MongoDB & Mongoose</li>
              <li>• Payments: Razorpay (Test Mode)</li>
              <li>• Real-Time: WebSockets (Socket.io)</li>
              <li>• Cron: node-cron Automated Stock Alerts</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">Quick Links</h4>
            <ul className="space-y-1.5 text-stone-400">
              <li>
                <button onClick={() => setActiveView('menu')} className="hover:text-white">
                  Specialty Pizza Menu
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('custom-builder')} className="hover:text-white">
                  4-Step Pizza Builder
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('tracker')} className="hover:text-white">
                  Live Order Tracker
                </button>
              </li>
              <li>
                <button onClick={() => {
                  if (isAdmin) setActiveView('admin');
                  else setIsAdminModalOpen(true);
                }} className="hover:text-purple-400">
                  Admin Inventory & Orders Portal
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">Express Delivery</h4>
            <p className="text-stone-400 leading-relaxed">
              Fresh hot pizza delivery in 30 minutes. Real-time updates via WebSockets.
            </p>
            <p className="text-emerald-400 font-bold mt-2">Open Daily: 11:00 AM – 3:00 AM</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-stone-900 text-center text-stone-600">
          © 2026 PizzaNova Inc. Production-Grade Pizza Ordering & Inventory Platform.
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainContent />
      </CartProvider>
    </AuthProvider>
  );
}
