const Pizza = require('../models/Pizza');
const mockStore = require('../config/mockStore');

// @desc    Get all pizzas / items with filtering and search
// @route   GET /api/pizzas
exports.getAllPizzas = async (req, res) => {
  try {
    const { category, search, vegOnly, sortBy } = req.query;

    if (global.isMongoConnected) {
      let query = {};

      if (category && category !== 'All') {
        query.category = category;
      }

      if (vegOnly === 'true') {
        query.isVeg = true;
      }

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      let sortOptions = {};
      if (sortBy === 'price-low') sortOptions = { 'prices.regular': 1 };
      else if (sortBy === 'price-high') sortOptions = { 'prices.regular': -1 };
      else if (sortBy === 'rating') sortOptions = { rating: -1 };
      else sortOptions = { createdAt: -1 };

      const pizzas = await Pizza.find(query).sort(sortOptions);
      return res.json({ success: true, count: pizzas.length, pizzas });
    } else {
      let list = mockStore.getPizzas();

      if (category && category !== 'All') {
        list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }

      if (vegOnly === 'true') {
        list = list.filter((p) => p.isVeg === true);
      }

      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        );
      }

      if (sortBy === 'price-low') {
        list.sort((a, b) => a.prices.regular - b.prices.regular);
      } else if (sortBy === 'price-high') {
        list.sort((a, b) => b.prices.regular - a.prices.regular);
      } else if (sortBy === 'rating') {
        list.sort((a, b) => b.rating - a.rating);
      }

      return res.json({ success: true, count: list.length, pizzas: list });
    }
  } catch (error) {
    console.error('Get pizzas error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get pizza by ID
// @route   GET /api/pizzas/:id
exports.getPizzaById = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMongoConnected) {
      const pizza = await Pizza.findById(id);
      if (!pizza) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, pizza });
    } else {
      const pizza = mockStore.getPizzaById(id);
      if (!pizza) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, pizza });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new pizza (Admin)
// @route   POST /api/pizzas
exports.createPizza = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      isVeg,
      image,
      prices,
      crustOptions,
      toppings,
      badge,
      inStock
    } = req.body;

    if (!name || !description || !prices || !prices.regular) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, and base regular price are required'
      });
    }

    const pizzaData = {
      name,
      description,
      category: category || (isVeg ? 'Veg' : 'Non-Veg'),
      isVeg: isVeg !== undefined ? isVeg : true,
      image: image || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
      prices: {
        regular: Number(prices.regular),
        medium: Number(prices.medium || prices.regular * 1.6),
        large: Number(prices.large || prices.regular * 2.3)
      },
      crustOptions: crustOptions || [
        { name: 'New Hand Tossed', additionalPrice: 0 },
        { name: 'Cheese Burst', additionalPrice: 99 }
      ],
      toppings: toppings || [
        { name: 'Extra Mozzarella', price: 60, isVeg: true },
        { name: 'Black Olives', price: 40, isVeg: true }
      ],
      badge: badge || '',
      inStock: inStock !== undefined ? inStock : true
    };

    if (global.isMongoConnected) {
      const newPizza = await Pizza.create(pizzaData);
      return res.status(201).json({ success: true, pizza: newPizza });
    } else {
      const newPizza = mockStore.addPizza(pizzaData);
      return res.status(201).json({ success: true, pizza: newPizza });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update pizza (Admin)
// @route   PUT /api/pizzas/:id
exports.updatePizza = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMongoConnected) {
      const updated = await Pizza.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, pizza: updated });
    } else {
      const updated = mockStore.updatePizza(id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, pizza: updated });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete pizza (Admin)
// @route   DELETE /api/pizzas/:id
exports.deletePizza = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMongoConnected) {
      const deleted = await Pizza.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, message: 'Pizza deleted successfully' });
    } else {
      const ok = mockStore.deletePizza(id);
      if (!ok) {
        return res.status(404).json({ success: false, message: 'Pizza not found' });
      }
      return res.json({ success: true, message: 'Pizza deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
