const express = require('express');
const router = express.Router();
const {
  getAllPizzas,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza
} = require('../controllers/pizzaController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.get('/', getAllPizzas);
router.get('/:id', getPizzaById);
router.post('/', verifyToken, requireAdmin, createPizza);
router.put('/:id', verifyToken, requireAdmin, updatePizza);
router.delete('/:id', verifyToken, requireAdmin, deletePizza);

module.exports = router;
