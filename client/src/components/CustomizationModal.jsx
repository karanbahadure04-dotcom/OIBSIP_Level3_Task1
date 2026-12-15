import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { X, Check, Plus, Minus, Sparkles } from 'lucide-react';

export const CustomizationModal = ({ pizza, initialSize, initialCrust, onClose }) => {
  const { addToCart } = useCart();
  const [size, setSize] = useState(initialSize || 'regular');
  const [crust, setCrust] = useState(initialCrust || pizza.crustOptions?.[0]?.name || 'New Hand Tossed');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  if (!pizza) return null;

  const toggleTopping = (topping) => {
    if (selectedToppings.some((t) => t.name === topping.name)) {
      setSelectedToppings(selectedToppings.filter((t) => t.name !== topping.name));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  const basePrice = pizza.prices ? pizza.prices[size] || pizza.prices.regular : 199;
  const crustObj = pizza.crustOptions?.find((c) => c.name === crust);
  const crustPrice = crustObj ? crustObj.additionalPrice : 0;
  const toppingsPrice = selectedToppings.reduce((sum, t) => sum + (t.price || 0), 0);
  const unitPrice = basePrice + crustPrice + toppingsPrice;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart({
      pizza,
      size,
      crust,
      extraToppings: selectedToppings,
      quantity,
      isCustom: true
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="relative p-6 border-b border-slate-800 flex items-start justify-between bg-gradient-to-b from-slate-850 to-slate-900">
          <div className="flex items-center gap-3">
            <img
              src={pizza.image}
              alt={pizza.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-700"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className={`food-type-icon ${pizza.isVeg ? 'food-veg' : 'food-nonveg'}`}></span>
                <h3 className="text-lg font-bold text-white">{pizza.name}</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Customize crust & extra toppings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Size Selection */}
          {pizza.prices && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                1. Select Size
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {['regular', 'medium', 'large'].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSize(sz)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      size === sz
                        ? 'border-rose-500 bg-rose-500/10 text-white font-bold shadow-md'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <p className="capitalize text-sm font-semibold">{sz}</p>
                    <p className="text-xs text-rose-400 font-bold mt-1">
                      ₹{pizza.prices[sz] || pizza.prices.regular}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Crust Selection */}
          {pizza.crustOptions && pizza.crustOptions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                2. Choose Crust Base
              </h4>
              <div className="space-y-2">
                {pizza.crustOptions.map((c) => (
                  <div
                    key={c.name}
                    onClick={() => setCrust(c.name)}
                    className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      crust === c.name
                        ? 'border-rose-500 bg-rose-500/10 text-white shadow-md'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          crust === c.name ? 'border-rose-500 bg-rose-500' : 'border-slate-600'
                        }`}
                      >
                        {crust === c.name && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="text-sm font-medium">{c.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-rose-400">
                      {c.additionalPrice > 0 ? `+₹${c.additionalPrice}` : 'Free'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extra Toppings */}
          {pizza.toppings && pizza.toppings.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  3. Extra Gourmet Toppings
                </h4>
                <span className="text-[11px] text-slate-400">Optional</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pizza.toppings.map((t) => {
                  const isSelected = selectedToppings.some((st) => st.name === t.name);
                  return (
                    <div
                      key={t.name}
                      onClick={() => toggleTopping(t)}
                      className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'border-amber-500 bg-amber-500/10 text-white shadow-md'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                            isSelected ? 'border-amber-500 bg-amber-500 text-black' : 'border-slate-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs font-medium">{t.name}</span>
                      </div>
                      <span className="text-xs font-bold text-amber-400">+₹{t.price}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4">
          
          {/* Quantity selector */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-7 h-7 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center font-extrabold text-sm text-white">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-7 h-7 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Add Button */}
          <button
            onClick={handleAddToCart}
            className="flex-1 py-3 px-5 rounded-2xl glow-btn font-extrabold text-sm flex items-center justify-between shadow-xl cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Add Customized Pizza
            </span>
            <span className="text-white font-black text-base">₹{totalPrice}</span>
          </button>

        </div>

      </div>
    </div>
  );
};
