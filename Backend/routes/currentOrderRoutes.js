const express = require('express');
const router = express.Router();
const { 
  createCurrentOrder, 
  getUserCurrentOrders, 
  updateOrderStatus, 
  getCurrentOrderById 
} = require('../controllers/currentOrderController');

// Create a new current order
router.post('/', createCurrentOrder);

// Get current orders for a user
router.get('/user/:userId', getUserCurrentOrders);

// Get current order by ID
router.get('/:orderId', getCurrentOrderById);

// Update order status
router.put('/:orderId/status', updateOrderStatus);

module.exports = router; 