import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('pizzanova_cart') || localStorage.getItem('slicecraft_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('pizzanova_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = ({
    pizza,
    size = 'regular',
    crust = 'New Hand Tossed',
    extraToppings = [],
    quantity = 1,
    isCustom = false
  }) => {
    // Calculate single item price
    let basePrice = 0;
    if (isCustom) {
      basePrice = pizza.prices ? pizza.prices[size] || 250 : 250;
    } else {
      basePrice = pizza.prices[size] || pizza.prices.regular || 199;
    }

    // Crust additional cost
    let crustPrice = 0;
    if (pizza.crustOptions) {
      const cObj = pizza.crustOptions.find((c) => c.name === crust);
      if (cObj) crustPrice = cObj.additionalPrice || 0;
    }

    // Toppings price
    const toppingsPrice = extraToppings.reduce((sum, t) => sum + (t.price || 0), 0);
    const unitPrice = basePrice + crustPrice + toppingsPrice;

    // Unique key for matching identical customized items
    const toppingsKey = extraToppings
      .map((t) => t.name)
      .sort()
      .join(',');
    const customIngredientsKey = isCustom
      ? `_${pizza.sauce || ''}_${pizza.cheese || ''}_${(pizza.vegetables || []).slice().sort().join(',')}`
      : '';
    const cartItemId = `${pizza._id || pizza.id}_${size}_${crust}_${toppingsKey}_${isCustom ? 'custom' : ''}${customIngredientsKey}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: updated[existingIndex].unitPrice * newQty
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            cartItemId,
            pizzaId: pizza._id || pizza.id,
            name: pizza.name,
            image: pizza.image,
            size,
            crust,
            base: pizza.base || crust,
            sauce: pizza.sauce,
            cheese: pizza.cheese,
            vegetables: pizza.vegetables,
            extraToppings,
            unitPrice,
            quantity,
            totalPrice: unitPrice * quantity,
            isCustom
          }
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (cartItemId, delta) => {
    setCartItems((prev) => {
      return prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: item.unitPrice * newQty
            };
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (cartItemId) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  // Pricing computations
  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST on food
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40; // Free delivery above 499

  let discount = 0;
  if (appliedCoupon && subtotal > 0) {
    discount = appliedCoupon.discount || 0;
  }

  const grandTotal = Math.max(0, subtotal + tax + deliveryFee - discount);
  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const applyCouponCode = async (code) => {
    setCouponError('');
    setCouponSuccess('');
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return false;
    }
    try {
      const res = await api.applyCoupon(code, subtotal);
      if (res.success) {
        setAppliedCoupon(res.coupon);
        setCouponSuccess(res.message);
        return true;
      } else {
        setCouponError(res.message);
        return false;
      }
    } catch (err) {
      setCouponError('Failed to apply coupon. Try again.');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
    setCouponError('');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        tax,
        deliveryFee,
        discount,
        grandTotal,
        totalItemsCount,
        appliedCoupon,
        couponError,
        couponSuccess,
        applyCouponCode,
        removeCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
