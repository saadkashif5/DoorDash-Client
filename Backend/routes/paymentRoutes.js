const express = require('express');
const router = express.Router();
require("dotenv").config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');

router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, items, address, firstName, lastName, userId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const cartSummary = items
      .map(item => `${item.name} x${item.quantity}`)
      .join(', ')
      .slice(0, 490);

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        userId,
        name: `${firstName} ${lastName}`,
        address,
        cartSummary
      }
    });

    // Create a new order in the database
    const order = new Order({
      userId,
      items,
      totalAmount: amount,
      deliveryAddress: address,
      customerName: `${firstName} ${lastName}`,
      paymentIntentId: paymentIntent.id
    });

    await order.save();

    res.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id
    });
  } catch (err) {
    console.error('Error creating payment intent:', err);
    res.status(500).json({ 
      error: err.message,
      type: err.type || 'unknown_error'
    });
  }
});

module.exports = router; 