import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  ShoppingBag, 
  User, 
  MapPin, 
  Compass, 
  Sparkles, 
  ShieldCheck, 
  LogOut, 
  Clock, 
  Menu as MenuIcon, 
  X,
  ChevronDown,
  Lock,
  Layers,
  AlertCircle
} from 'lucide-react';

export const Navbar = ({ 
  activeView, 
  setActiveView, 
  openAuthModal, 
  openAdminModal,
  openTrackerWithId 
}) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItemsCount, grandTotal, setIsCartOpen } = useCart();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Top Banner if customer unverified */}
      {isAuthenticated && !isAdmin && user && user.isVerified === false && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-600 text-stone-950 font-bold text-xs py-1 px-4 text-center flex items-center justify-center gap-2 shadow-md">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Notice: Your email ({user.email}) is currently unverified. Check your mailbox for the verification link!</span>
        </div>
      )}

      <nav className={`glass-nav fixed ${isAuthenticated && !isAdmin && user && user.isVerified === false ? 'top-6' : 'top-0'} left-0 right-0 z-40 transition-all duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div 
              onClick={() => { setActiveView('menu'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
                <span className="text-2xl">🍕</span>
              </div>
              <div>
                <span className="brand-font text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                  Pizza<span className="text-amber-500">Nova</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">Artisan</span>
                </span>
                <p className="text-[11px] text-stone-400 font-medium">Wood-Fired Pizza & Inventory Platform</p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              <button
                onClick={() => setActiveView('menu')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  activeView === 'menu'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                }`}
              >
                <Compass className="w-4 h-4" />
                Menu
              </button>

              <button
                onClick={() => setActiveView('custom-builder')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  activeView === 'custom-builder'
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-sm'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Build Custom Pizza
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full font-bold">4-Step</span>
              </button>

              <button
                onClick={() => setActiveView('tracker')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  activeView === 'tracker'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                }`}
              >
                <Clock className="w-4 h-4" />
                Live Order Tracker
              </button>

              {isAdmin ? (
                <button
                  onClick={() => setActiveView('admin')}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                    activeView === 'admin'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'text-purple-400 hover:bg-purple-950/40'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </button>
              ) : (
                <button
                  onClick={openAdminModal}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 text-purple-400 hover:text-purple-300 hover:bg-purple-950/30 border border-purple-500/20"
                  title="Staff Portal (Separate login)"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Admin Portal
                </button>
              )}
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-3">
              
              {/* Cart Trigger Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-stone-900 border border-stone-800 hover:border-amber-500/50 hover:bg-stone-800 text-white transition-all group shadow-md"
              >
                <div className="relative">
                  <ShoppingBag className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                  {totalItemsCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-black text-xs flex items-center justify-center shadow-lg shadow-amber-500/50 animate-bounce">
                      {totalItemsCount}
                    </span>
                  )}
                </div>
                <div className="hidden sm:block text-left text-xs">
                  <p className="text-stone-400 font-medium leading-none">Your Cart</p>
                  <p className="text-white font-bold mt-0.5">₹{grandTotal}</p>
                </div>
              </button>

              {/* Auth / Profile Button */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-stone-900 border border-stone-800 hover:border-stone-700 text-white transition-all"
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isAdmin ? 'bg-purple-600 text-white' : 'bg-gradient-to-tr from-amber-500 to-orange-500 text-stone-950'
                    }`}>
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline font-semibold text-sm max-w-[100px] truncate">{user.name}</span>
                    <ChevronDown className="w-4 h-4 text-stone-400" />
                  </button>

                  {userDropdownOpen && (
                    <div 
                      className="absolute right-0 mt-2 w-60 rounded-2xl bg-stone-900 border border-stone-800 p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-3 py-2 border-b border-stone-800 mb-1">
                        <p className="font-bold text-sm text-white">{user.name}</p>
                        <p className="text-xs text-stone-400 truncate">{user.email}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isAdmin ? 'bg-purple-500/20 text-purple-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {user.role}
                          </span>
                          {!isAdmin && (
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              user.isVerified ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                            }`}>
                              {user.isVerified ? 'Verified' : 'Unverified'}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => { setActiveView('orders'); setUserDropdownOpen(false); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-stone-300 hover:bg-stone-800 hover:text-white flex items-center gap-2 transition-all"
                      >
                        <Clock className="w-4 h-4 text-amber-400" />
                        My Past Orders
                      </button>

                      {isAdmin && (
                        <button
                          onClick={() => { setActiveView('admin'); setUserDropdownOpen(false); }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-purple-300 hover:bg-purple-950/40 flex items-center gap-2 transition-all"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-400" />
                          Admin Dashboard
                        </button>
                      )}

                      <div className="border-t border-stone-800 my-1 pt-1">
                        <button
                          onClick={() => { logout(); setUserDropdownOpen(false); }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-all"
                        >
                          <LogOut className="w-4 h-4" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </button>
              )}

              {/* Mobile Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pt-2 pb-6 bg-stone-950 border-b border-stone-800 space-y-2">
            <button
              onClick={() => { setActiveView('menu'); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm text-stone-200 bg-stone-900 flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-amber-400" />
              Menu Collection
            </button>
            <button
              onClick={() => { setActiveView('custom-builder'); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm text-amber-300 bg-stone-900 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              Build Your Own Pizza (4-Step)
            </button>
            <button
              onClick={() => { setActiveView('tracker'); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm text-stone-200 bg-stone-900 flex items-center gap-2"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              Live Order Tracker
            </button>
            {isAdmin ? (
              <button
                onClick={() => { setActiveView('admin'); setMobileMenuOpen(false); }}
                className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm text-purple-300 bg-purple-950/40 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                Admin Dashboard
              </button>
            ) : (
              <button
                onClick={() => { openAdminModal(); setMobileMenuOpen(false); }}
                className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm text-purple-400 bg-purple-950/20 border border-purple-500/20 flex items-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Admin Portal
              </button>
            )}
          </div>
        )}
      </nav>
    </>
  );
};
