import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Sparkles, Check, ArrowRight, ArrowLeft, RotateCcw, AlertTriangle, Layers, Flame, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export const BASE_OPTIONS = [
  { id: 'thin', name: 'Thin Crust', price: 220, desc: 'Ultra-crispy Roman stone-baked crust', badge: 'Crispy' },
  { id: 'pan', name: 'Fresh Pan Crust', price: 260, desc: 'Golden crust with a soft, pillowy center', badge: 'Fluffy' },
  { id: 'burst', name: 'Cheese Burst', price: 320, desc: 'Crust overflowing with molten liquid cheese', badge: 'Chef Favorite' },
  { id: 'wheat', name: 'Whole Wheat Crust', price: 240, desc: '100% wholesome organic multi-grain dough', badge: 'Healthy' },
  { id: 'glutenfree', name: 'Gluten-Free Base', price: 280, desc: 'Allergen-free cauliflower & rice dough base', badge: 'Gluten Free' }
];

export const SAUCE_OPTIONS = [
  { id: 'marinara', name: 'Classic Marinara', price: 0, spice: 'Mild', color: '#be123c', desc: 'San Marzano tomatoes infused with wild Italian oregano' },
  { id: 'periperi', name: 'Spicy Peri-Peri', price: 30, spice: 'Spicy 🔥', color: '#b91c1c', desc: 'African bird’s eye chili with roasted red peppers' },
  { id: 'alfredo', name: 'Creamy Garlic Alfredo', price: 40, spice: 'Creamy', color: '#fef3c7', desc: 'Rich roasted garlic parmesan white cream sauce' },
  { id: 'bbq', name: 'Smoky BBQ Sauce', price: 30, spice: 'Smoky & Tangy', color: '#7c2d12', desc: 'Hickory wood smoked molasses barbecue reduction' },
  { id: 'pesto', name: 'Basil Pesto', price: 50, spice: 'Herbal & Zesty', color: '#15803d', desc: 'Crushed Genovese basil leaves, pine nuts & olive oil' }
];

export const CHEESE_OPTIONS = [
  { id: 'mozzarella', name: 'Mozzarella', price: 0, desc: 'Classic gooey melt with milky stretch', icon: '🧀' },
  { id: 'cheddar', name: 'Cheddar Cheese', price: 40, desc: 'Sharp, aged cheddar for robust flavor', icon: '🧀' },
  { id: 'ricotta', name: 'Ricotta Cheese', price: 50, desc: 'Light, fluffy artisan dollops', icon: '🍶' },
  { id: 'parmesan', name: 'Parmesan Blend', price: 60, desc: 'Aged 24 months, savory & nutty umami', icon: '🧀' },
  { id: 'vegan', name: 'Vegan Cheese', price: 50, desc: '100% plant-based coconut milk melt', icon: '🌱' }
];

export const VEGGIE_OPTIONS = [
  { name: 'Bell Peppers', price: 30, icon: '🫑', desc: 'Crisp green & yellow bell peppers' },
  { name: 'Button Mushrooms', price: 35, icon: '🍄', desc: 'Freshly sliced white button mushrooms' },
  { name: 'Black Olives', price: 35, icon: '🫒', desc: 'Spanish pitted black olives' },
  { name: 'Jalapenos', price: 30, icon: '🌶️', desc: 'Zesty pickled Mexican jalapenos' },
  { name: 'Caramelized Onions', price: 25, icon: '🧅', desc: 'Slow-cooked sweet brown onions' },
  { name: 'Golden Sweet Corn', price: 30, icon: '🌽', desc: 'Juicy tender golden sweet kernels' },
  { name: 'Fresh Basil', price: 25, icon: '🌿', desc: 'Hand-picked aromatic organic sweet basil' }
];

export const CustomPizzaBuilder = ({ onFinish }) => {
  const { addToCart } = useCart();
  const [activeStep, setActiveStep] = useState(1);
  const [selectedBase, setSelectedBase] = useState(BASE_OPTIONS[0]);
  const [selectedSauce, setSelectedSauce] = useState(SAUCE_OPTIONS[0]);
  const [selectedCheese, setSelectedCheese] = useState(CHEESE_OPTIONS[0]);
  const [selectedVeggies, setSelectedVeggies] = useState(['Bell Peppers', 'Black Olives']);
  const [inventoryMap, setInventoryMap] = useState({});
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Fetch current inventory to reflect stock availability
  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await api.getInventory();
        if (res.success && res.inventory) {
          const map = {};
          res.inventory.forEach(item => {
            map[item.name.toLowerCase()] = item;
          });
          setInventoryMap(map);
        }
      } catch (e) {
        // Fallback gracefully
      }
    };
    fetchStock();
  }, []);

  // Compute total price
  const veggiesTotal = selectedVeggies.reduce((sum, name) => {
    const v = VEGGIE_OPTIONS.find((opt) => opt.name === name);
    return sum + (v ? v.price : 0);
  }, 0);

  const totalPrice = selectedBase.price + selectedSauce.price + selectedCheese.price + veggiesTotal;

  const toggleVeggie = (name) => {
    if (selectedVeggies.includes(name)) {
      setSelectedVeggies(selectedVeggies.filter((v) => v !== name));
    } else {
      setSelectedVeggies([...selectedVeggies, name]);
    }
  };

  const resetAll = () => {
    setSelectedBase(BASE_OPTIONS[0]);
    setSelectedSauce(SAUCE_OPTIONS[0]);
    setSelectedCheese(CHEESE_OPTIONS[0]);
    setSelectedVeggies(['Bell Peppers', 'Black Olives']);
    setActiveStep(1);
  };

  const handleAddCustomPizza = () => {
    const customPizza = {
      _id: `custom_pizza_${Date.now()}`,
      name: `Custom Masterpiece (${selectedBase.name})`,
      description: `Crafted with ${selectedSauce.name}, ${selectedCheese.name}, topped with ${selectedVeggies.length > 0 ? selectedVeggies.join(', ') : 'Plain Cheese'}`,
      category: 'Custom',
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
      prices: { regular: totalPrice },
      base: selectedBase.name,
      crust: selectedBase.name,
      sauce: selectedSauce.name,
      cheese: selectedCheese.name,
      vegetables: selectedVeggies
    };

    addToCart({
      pizza: customPizza,
      size: 'regular',
      crust: selectedBase.name,
      extraToppings: [],
      quantity: 1,
      isCustom: true
    });
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
      if (onFinish) onFinish();
    }, 800);
  };

  const getStockStatus = (name) => {
    const item = inventoryMap[name.toLowerCase()];
    if (!item) return null;
    if (item.stock === 0) return { label: 'Out of Stock', color: 'text-red-500 bg-red-950/40 border-red-800' };
    if (item.stock <= item.threshold) return { label: `Low Stock (${item.stock})`, color: 'text-amber-400 bg-amber-950/40 border-amber-800' };
    return null;
  };

  return (
    <div className="bg-gradient-to-b from-stone-900 to-stone-950 rounded-3xl p-6 md:p-8 border border-stone-800 shadow-2xl text-stone-100 max-w-5xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-semibold tracking-wider uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" /> 4-Step Interactive Pizza Studio
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Build Your Own Artisanal Pizza
          </h2>
          <p className="text-stone-400 text-sm mt-1">
            Choose your base, gourmet sauce, cheese blend, and farm-fresh vegetable toppings
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={resetAll}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-400 hover:text-white bg-stone-800/60 hover:bg-stone-800 rounded-xl transition border border-stone-700/50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <div className="px-5 py-2.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl text-right">
            <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Total Price</div>
            <div className="text-2xl font-black text-amber-400">₹{totalPrice}</div>
          </div>
        </div>
      </div>

      {/* 4 Step Progress Pills */}
      <div className="grid grid-cols-4 gap-2 md:gap-4 my-6">
        {[
          { num: 1, title: 'Pizza Base', sub: '5 Options' },
          { num: 2, title: 'Sauce', sub: '5 Options' },
          { num: 3, title: 'Cheese Type', sub: '5 Options' },
          { num: 4, title: 'Vegetables', sub: 'Multi-Select' }
        ].map((step) => {
          const isActive = activeStep === step.num;
          const isDone = activeStep > step.num;
          return (
            <button
              key={step.num}
              onClick={() => setActiveStep(step.num)}
              className={`p-3 md:p-4 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                isActive
                  ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                  : isDone
                  ? 'bg-stone-800/80 border-stone-700 text-stone-200'
                  : 'bg-stone-900/50 border-stone-800/80 text-stone-500 hover:border-stone-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                  isActive ? 'bg-amber-500 text-stone-950' : isDone ? 'bg-emerald-500 text-white' : 'bg-stone-800 text-stone-400'
                }`}>
                  {isDone ? <Check className="w-3.5 h-3.5" /> : step.num}
                </span>
                <span className="text-[10px] hidden md:inline uppercase tracking-wider font-semibold opacity-70">
                  {step.sub}
                </span>
              </div>
              <div className="text-xs md:text-sm font-bold truncate">{step.title}</div>
            </button>
          );
        })}
      </div>

      {/* Main Studio Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Step Content */}
        <div className="lg:col-span-8 bg-stone-900/90 rounded-2xl p-5 md:p-6 border border-stone-800">
          {/* STEP 1: PIZZA BASE (5 OPTIONS) */}
          {activeStep === 1 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-500 text-stone-950 rounded text-xs font-black">STEP 1</span>
                    Choose a Pizza Base (5 Options)
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">Select the artisanal dough foundation for your pizza</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {BASE_OPTIONS.map((base) => {
                  const isSelected = selectedBase.id === base.id;
                  const stockBadge = getStockStatus(base.name);
                  return (
                    <div
                      key={base.id}
                      onClick={() => setSelectedBase(base)}
                      className={`p-4 rounded-xl cursor-pointer transition border relative ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-md shadow-amber-500/10'
                          : 'bg-stone-800/60 border-stone-700/60 hover:border-stone-600 hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="font-bold text-white text-base flex items-center gap-2">
                          {base.name}
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-stone-700 text-stone-300">
                            {base.badge}
                          </span>
                        </div>
                        <div className="text-amber-400 font-extrabold text-sm">₹{base.price}</div>
                      </div>
                      <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">{base.desc}</p>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-700/40">
                        {stockBadge ? (
                          <span className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${stockBadge.color}`}>
                            {stockBadge.label}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-400">● In Stock</span>
                        )}
                        <span className={`text-xs font-semibold ${isSelected ? 'text-amber-400' : 'text-stone-500'}`}>
                          {isSelected ? '✓ Selected' : 'Select'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: SAUCE (5 OPTIONS) */}
          {activeStep === 2 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-500 text-stone-950 rounded text-xs font-black">STEP 2</span>
                    Choose a Gourmet Sauce (5 Options)
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">Spread the heart of flavor with our signature sauce recipes</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SAUCE_OPTIONS.map((sauce) => {
                  const isSelected = selectedSauce.id === sauce.id;
                  const stockBadge = getStockStatus(sauce.name);
                  return (
                    <div
                      key={sauce.id}
                      onClick={() => setSelectedSauce(sauce)}
                      className={`p-4 rounded-xl cursor-pointer transition border relative ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-md shadow-amber-500/10'
                          : 'bg-stone-800/60 border-stone-700/60 hover:border-stone-600 hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="font-bold text-white text-base flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded-full inline-block border border-white/20" style={{ backgroundColor: sauce.color }} />
                          {sauce.name}
                        </div>
                        <div className="text-amber-400 font-extrabold text-sm">
                          {sauce.price === 0 ? 'FREE' : `+₹${sauce.price}`}
                        </div>
                      </div>
                      <div className="text-[11px] font-medium text-amber-300/80 mt-0.5">{sauce.spice}</div>
                      <p className="text-xs text-stone-400 mt-1 leading-relaxed">{sauce.desc}</p>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-700/40">
                        {stockBadge ? (
                          <span className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${stockBadge.color}`}>
                            {stockBadge.label}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-400">● In Stock</span>
                        )}
                        <span className={`text-xs font-semibold ${isSelected ? 'text-amber-400' : 'text-stone-500'}`}>
                          {isSelected ? '✓ Selected' : 'Select'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CHEESE TYPE (5 OPTIONS) */}
          {activeStep === 3 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-500 text-stone-950 rounded text-xs font-black">STEP 3</span>
                    Choose a Cheese Type (5 Options)
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">Pick the premium cheese layer for maximum melt and stretch</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CHEESE_OPTIONS.map((cheese) => {
                  const isSelected = selectedCheese.id === cheese.id;
                  const stockBadge = getStockStatus(cheese.name);
                  return (
                    <div
                      key={cheese.id}
                      onClick={() => setSelectedCheese(cheese)}
                      className={`p-4 rounded-xl cursor-pointer transition border relative ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-md shadow-amber-500/10'
                          : 'bg-stone-800/60 border-stone-700/60 hover:border-stone-600 hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="font-bold text-white text-base flex items-center gap-2">
                          <span>{cheese.icon}</span>
                          {cheese.name}
                        </div>
                        <div className="text-amber-400 font-extrabold text-sm">
                          {cheese.price === 0 ? 'Included' : `+₹${cheese.price}`}
                        </div>
                      </div>
                      <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">{cheese.desc}</p>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-700/40">
                        {stockBadge ? (
                          <span className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${stockBadge.color}`}>
                            {stockBadge.label}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-400">● In Stock</span>
                        )}
                        <span className={`text-xs font-semibold ${isSelected ? 'text-amber-400' : 'text-stone-500'}`}>
                          {isSelected ? '✓ Selected' : 'Select'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: VEGETABLES (MULTIPLE SELECT) */}
          {activeStep === 4 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-500 text-stone-950 rounded text-xs font-black">STEP 4</span>
                    Choose Vegetables (Multiple Select)
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">Select as many farm-fresh veggies as you desire</p>
                </div>
                <div className="text-xs font-medium text-stone-400 bg-stone-800 px-3 py-1 rounded-full border border-stone-700">
                  {selectedVeggies.length} selected
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {VEGGIE_OPTIONS.map((veg) => {
                  const isChecked = selectedVeggies.includes(veg.name);
                  const stockBadge = getStockStatus(veg.name);
                  return (
                    <div
                      key={veg.name}
                      onClick={() => toggleVeggie(veg.name)}
                      className={`p-3.5 rounded-xl cursor-pointer transition border relative flex flex-col justify-between ${
                        isChecked
                          ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10'
                          : 'bg-stone-800/60 border-stone-700/60 hover:border-stone-600 hover:bg-stone-800 text-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{veg.icon}</span>
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                          isChecked ? 'bg-amber-500 border-amber-500 text-stone-950' : 'border-stone-600 bg-stone-900'
                        }`}>
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>

                      <div className="mt-2">
                        <div className="font-bold text-sm text-white">{veg.name}</div>
                        <div className="text-[11px] text-stone-400">{veg.desc}</div>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-700/30">
                        <span className="text-amber-400 font-bold text-xs">+₹{veg.price}</span>
                        {stockBadge && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border ${stockBadge.color}`}>
                            {stockBadge.label}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-5 border-t border-stone-800">
            {activeStep > 1 ? (
              <button
                onClick={() => setActiveStep(activeStep - 1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm font-semibold transition"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            ) : <div />}

            {activeStep < 4 ? (
              <button
                onClick={() => setActiveStep(activeStep + 1)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-bold transition shadow-lg shadow-amber-500/20"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleAddCustomPizza}
                className={`flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 text-sm font-black transition shadow-xl shadow-amber-500/25 ${
                  addedAnimation ? 'scale-95 bg-emerald-500 text-white' : ''
                }`}
              >
                {addedAnimation ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Add Custom Pizza to Cart (₹{totalPrice})
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Right: Live Interactive Pizza Stack Preview */}
        <div className="lg:col-span-4 bg-stone-900/90 rounded-2xl p-5 border border-stone-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
              <Layers className="w-4 h-4" /> Live Visual Pizza Stack
            </div>

            {/* Stylized Visual Representation */}
            <div className="relative w-48 h-48 mx-auto my-4 rounded-full border-4 border-amber-600/40 bg-stone-950 flex items-center justify-center p-3 shadow-inner shadow-black overflow-hidden">
              {/* Dough Base Layer */}
              <div className="absolute inset-2 rounded-full border-2 border-amber-700/60 bg-gradient-to-br from-amber-200 to-amber-300 opacity-90 shadow-md flex items-center justify-center">
                {/* Sauce Layer */}
                <div
                  className="w-36 h-36 rounded-full transition-colors duration-500 flex items-center justify-center shadow-inner"
                  style={{ backgroundColor: selectedSauce.color, opacity: 0.85 }}
                >
                  {/* Cheese Melt Layer */}
                  <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-amber-100 via-amber-200 to-yellow-100 opacity-90 shadow-sm relative flex items-center justify-center">
                    {/* Scattered Veggies Icons */}
                    <div className="grid grid-cols-3 gap-1 p-2 text-center select-none">
                      {selectedVeggies.slice(0, 9).map((vName, idx) => {
                        const v = VEGGIE_OPTIONS.find((opt) => opt.name === vName);
                        return (
                          <span key={idx} className="text-base animate-pulse">
                            {v ? v.icon : '🫒'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Components Breakdown */}
            <div className="space-y-2 mt-4 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-stone-800/60 border border-stone-700/40">
                <span className="text-stone-400">Base:</span>
                <span className="font-semibold text-white">{selectedBase.name} (₹{selectedBase.price})</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-stone-800/60 border border-stone-700/40">
                <span className="text-stone-400">Sauce:</span>
                <span className="font-semibold text-white">{selectedSauce.name} ({selectedSauce.price === 0 ? 'Free' : `₹${selectedSauce.price}`})</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-stone-800/60 border border-stone-700/40">
                <span className="text-stone-400">Cheese:</span>
                <span className="font-semibold text-white">{selectedCheese.name} ({selectedCheese.price === 0 ? 'Free' : `₹${selectedCheese.price}`})</span>
              </div>
              <div className="p-2 rounded-lg bg-stone-800/60 border border-stone-700/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-stone-400">Vegetables ({selectedVeggies.length}):</span>
                  <span className="font-semibold text-amber-400">₹{veggiesTotal}</span>
                </div>
                <div className="text-[11px] text-stone-300">
                  {selectedVeggies.length > 0 ? selectedVeggies.join(', ') : 'None selected'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-stone-800">
            <button
              onClick={handleAddCustomPizza}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              Add to Cart • ₹{totalPrice}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
