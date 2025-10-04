const CurrentOrder = require('../models/CurrentOrder');
const Order = require('../models/Order');

// Create a new current order
exports.createCurrentOrder = async (req, res) => {
  try {
    const { orderId, userId, items, deliveryAddress, customerName, totalAmount } = req.body;

    // Group items by restaurant
    const restaurantOrders = items.reduce((acc, item) => {
      const restaurantId = item.restaurantId;
      if (!acc[restaurantId]) {
        acc[restaurantId] = {
          restaurantId,
          restaurantName: item.restaurantName,
          items: [],
          totalAmount: 0
        };
      }
      acc[restaurantId].items.push({
        itemId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      });
      acc[restaurantId].totalAmount += item.price * item.quantity;
      return acc;
    }, {});

    const currentOrder = new CurrentOrder({
      userId,
      orderId,
      restaurantOrders: Object.values(restaurantOrders),
      deliveryAddress,
      customerName,
      totalAmount,
      deliveryFee: 100
    });

    await currentOrder.save();

    // Emit new order event
    const io = req.app.get('io');
    io.emit('newOrder', currentOrder);

    res.status(201).json(currentOrder);
  } catch (err) {
    console.error('Error creating current order:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current orders for a user
exports.getUserCurrentOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentOrders = await CurrentOrder.find({ userId })
      .sort({ createdAt: -1 })
      .populate('restaurantOrders.restaurantId')
      .populate('restaurantOrders.items.itemId');
    
    res.json(currentOrders);
  } catch (err) {
    console.error('Error getting user current orders:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, restaurantId } = req.body;

    const currentOrder = await CurrentOrder.findOne({ orderId });
    if (!currentOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (restaurantId) {
      // Update specific restaurant's order status
      const restaurantOrder = currentOrder.restaurantOrders.find(
        order => order.restaurantId.toString() === restaurantId
      );
      if (restaurantOrder) {
        restaurantOrder.status = status;
      }
    } else {
      // Update overall order status
      currentOrder.status = status;
    }

    await currentOrder.save();

    // Emit status update event
    const io = req.app.get('io');
    io.emit('orderStatusUpdate', currentOrder);

    res.json(currentOrder);
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current order by ID
exports.getCurrentOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const currentOrder = await CurrentOrder.findOne({ orderId })
      .populate('restaurantOrders.restaurantId')
      .populate('restaurantOrders.items.itemId');
    
    if (!currentOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(currentOrder);
  } catch (err) {
    console.error('Error getting current order:', err);
    res.status(500).json({ message: 'Server error' });
  }
}; 