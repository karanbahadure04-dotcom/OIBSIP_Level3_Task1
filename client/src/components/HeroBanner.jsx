import React, { useState } from 'react';
import { Sparkles, Flame, Shield, Clock, Tag, Check, ArrowRight } from 'lucide-react';

export const HeroBanner = ({ onExploreMenu, onOpenBuilder }) => {
  const [copiedCode, setCopiedCode] = useState('');

  const copyCoupon = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  return (
    <div className="relative pt-24 pb-12 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-rose-600/15 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-amber-500/10 rounded-full blur-[110px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold tracking-wide">
              <Flame className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span>48-HR SLOW FERMENTED CRUST & WOOD-FIRED</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.15] tracking-tight">
              PizzaNova <br />
              <span className="bg-gradient-to-r from-rose-500 via-rose-400 to-amber-400 bg-clip-text text-transparent">
                Artisanal Pizzas
              </span>
              <br />
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-300 block mt-2">
                Wood-Fired Perfection Delivered In 30 Mins.
              </span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 font-normal">
              48-hour slow fermented sourdough and premium Italian toppings — crafted by master pizzaiolos, stone-baked at 800°F.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onExploreMenu}
                className="px-6 py-3.5 rounded-2xl glow-btn font-extrabold text-sm sm:text-base flex items-center gap-2 group cursor-pointer"
              >
                <span>Order Pizza Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenBuilder}
                className="px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Build Custom Pizza</span>
              </button>
            </div>

            {/* Coupon Promo Badges */}
            <div className="pt-4">
              <p className="text-xs uppercase font-bold tracking-wider text-slate-500 mb-2 flex items-center justify-center lg:justify-start gap-1.5">
                <Tag className="w-3.5 h-3.5 text-rose-500" />
                Today's Special Coupons (Click to Copy)
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <div 
                  onClick={() => copyCoupon('PIZZA50')}
                  className="cursor-pointer group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-dashed border-rose-500/50 hover:border-rose-400 text-xs transition-all"
                >
                  <span className="font-mono font-bold text-rose-400">PIZZA50</span>
                  <span className="text-slate-400 text-[11px]">| 50% OFF</span>
                  {copiedCode === 'PIZZA50' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-300">Copy</span>
                  )}
                </div>

                <div 
                  onClick={() => copyCoupon('CHEESELOVE')}
                  className="cursor-pointer group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-dashed border-amber-500/50 hover:border-amber-400 text-xs transition-all"
                >
                  <span className="font-mono font-bold text-amber-400">CHEESELOVE</span>
                  <span className="text-slate-400 text-[11px]">| Flat ₹100 OFF</span>
                  {copiedCode === 'CHEESELOVE' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-300">Copy</span>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Right Visual Image / Interactive Showcase */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-square rounded-3xl overflow-hidden p-3 bg-gradient-to-tr from-slate-900 via-rose-950/40 to-slate-900 border border-rose-500/20 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80"
                alt="Wood-Fired Pizza"
                className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
              
              {/* Floating Review Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-sm">
                    4.9★
                  </div>
                  <div>
                    <p className="text-white font-bold text-xs">Voted City's Best Crust</p>
                    <p className="text-[11px] text-slate-400">Over 15,000+ happy slice lovers</p>
                  </div>
                </div>
                <div className="flex -space-x-2">
                  <img className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="avatar" />
                  <img className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" alt="avatar" />
                  <img className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="avatar" />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Feature Highlights Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-800/80">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/40 border border-slate-800/50">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">30 Min Delivery</p>
              <p className="text-[11px] text-slate-400">Guaranteed piping hot</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/40 border border-slate-800/50">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">100% Real Cheese</p>
              <p className="text-[11px] text-slate-400">Pure Italian mozzarella</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/40 border border-slate-800/50">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Razorpay Secure</p>
              <p className="text-[11px] text-slate-400">Cards, UPI & Netbanking</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/40 border border-slate-800/50">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Wood-Fired Taste</p>
              <p className="text-[11px] text-slate-400">Artisan brick ovens</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
