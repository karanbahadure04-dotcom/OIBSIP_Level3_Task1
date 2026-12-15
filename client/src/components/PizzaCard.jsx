import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Plus, Minus, SlidersHorizontal, Check } from 'lucide-react';

export const PizzaCard = ({ pizza, onCustomize }) => {
  const { addToCart, cartItems, updateQuantity } = useCart();
  const [selectedSize, setSelectedSize] = useState('regular');
  const [selectedCrust, setSelectedCrust] = useState(
    pizza.crustOptions && pizza.crustOptions.length > 0 
      ? pizza.crustOptions[0].name 
      : 'New Hand Tossed'
  );
  const [addedEffect, setAddedEffect] = useState(false);

  // Price computation for current selected size and crust
  const basePrice = pizza.prices ? pizza.prices[selectedSize] || pizza.prices.regular : 199;
  const currentCrustObj = pizza.crustOptions?.find((c) => c.name === selectedCrust);
  const crustAdditional = currentCrustObj ? currentCrustObj.additionalPrice : 0;
  const currentPrice = basePrice + crustAdditional;

  // Check if this item is in cart with default settings
  const cartItem = cartItems.find(
    (item) =>
      item.pizzaId === (pizza._id || pizza.id) &&
      item.size === selectedSize &&
      item.crust === selectedCrust &&
      (!item.extraToppings || item.extraToppings.length === 0)
  );

  const handleAdd = () => {
    addToCart({
      pizza,
      size: selectedSize,
      crust: selectedCrust,
      extraToppings: [],
      quantity: 1,
      isCustom: false
    });
    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 1200);
  };

  return (
    <div className="glass-panel rounded-3xl overflow-hidden hover:border-rose-500/40 transition-all duration-300 flex flex-col group hover:-translate-y-1 shadow-xl">
      
      {/* Pizza Image Header */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
        <img
          src={pizza.image}
          alt={pizza.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>

        {/* Veg / Non-Veg Indicator */}
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md p-1.5 rounded-lg border border-slate-700">
          <span className={`food-type-icon ${pizza.isVeg ? 'food-veg' : 'food-nonveg'}`}></span>
        </div>

        {/* Badge if present */}
        {pizza.badge && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-600/90 text-white font-black text-[10px] uppercase tracking-wider backdrop-blur-md shadow-lg">
            {pizza.badge}
          </div>
        )}

        {/* Rating & 4K Floating Tag */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <div className="px-2 py-0.5 rounded-md bg-slate-900/90 backdrop-blur-md border border-slate-700/60 text-amber-400 font-bold text-xs flex items-center gap-1">
            <span>★</span>
            <span className="text-white font-extrabold">{pizza.rating || 4.7}</span>
            <span className="text-slate-400 text-[10px]">({pizza.ratingCount || 150})</span>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[9px] font-black text-emerald-400 tracking-wider">
            4K UHD
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
              {pizza.name}
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
              {pizza.category}
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {pizza.description}
          </p>
        </div>

        {/* Market Pricing Breakdown for Sizes */}
        {pizza.prices && pizza.prices.medium > 0 && (
          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
              <span>Market Pricing</span>
              <span className="text-emerald-400">Best Rate</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono font-medium text-slate-300">
              <span>Reg: <strong className="text-white font-bold">₹{pizza.prices.regular}</strong></span>
              <span className="text-slate-600">|</span>
              <span>Med: <strong className="text-white font-bold">₹{pizza.prices.medium}</strong></span>
              <span className="text-slate-600">|</span>
              <span>Lrg: <strong className="text-white font-bold">₹{pizza.prices.large}</strong></span>
            </div>
          </div>
        )}

        {/* Size Selection Toggle (if pizza has sizes) */}
        {pizza.prices && pizza.prices.medium > 0 && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Select Size</span>
              <span className="text-amber-400 font-bold capitalize">{selectedSize} (₹{pizza.prices[selectedSize]})</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
              {['regular', 'medium', 'large'].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                    selectedSize === sz
                      ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Crust Selection (if pizza has crust options) */}
        {pizza.crustOptions && pizza.crustOptions.length > 1 && (
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Crust Choice
            </label>
            <select
              value={selectedCrust}
              onChange={(e) => setSelectedCrust(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              {pizza.crustOptions.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} {c.additionalPrice > 0 ? `(+₹${c.additionalPrice})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Price & Action Row */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Market Price</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-amber-400">₹{currentPrice}</span>
              {pizza.prices && pizza.prices.medium > 0 && selectedSize === 'regular' && (
                <span className="text-[10px] text-stone-500 line-through">₹{currentPrice + 50}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Customize Button */}
            {pizza.toppings && pizza.toppings.length > 0 && (
              <button
                onClick={() => onCustomize(pizza, selectedSize, selectedCrust)}
                title="Add Extra Cheese & Gourmet Toppings"
                className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}

            {/* Add to Cart or Quantity Controller */}
            {cartItem ? (
              <div className="flex items-center gap-2 px-2 py-1 rounded-xl bg-rose-950/60 border border-rose-500/50">
                <button
                  onClick={() => updateQuantity(cartItem.cartItemId, -1)}
                  className="w-6 h-6 rounded-lg bg-rose-600/30 hover:bg-rose-600 text-white flex items-center justify-center font-bold text-xs transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-extrabold text-sm text-white px-1">
                  {cartItem.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(cartItem.cartItemId, 1)}
                  className="w-6 h-6 rounded-lg bg-rose-600/30 hover:bg-rose-600 text-white flex items-center justify-center font-bold text-xs transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleAdd}
                className="px-4 py-2.5 rounded-xl glow-btn font-extrabold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-transform cursor-pointer"
              >
                {addedEffect ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
