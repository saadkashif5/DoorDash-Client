const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');

// GET all restaurants
router.get('/restaurants', async (req, res) => {
  try {
    const restaurants = await Restaurant.find({}, 'name location menu picture');

    const formattedRestaurants = restaurants.map(r => ({
      _id: r._id,
      name: r.name,
      location: r.location,
      picture: r.picture || "", // Include restaurant image
      menu: (r.menu || []).map(item => ({
        item: item.item,
        price: item.price,
        picture: item.picture || "" // Include menu item image if needed later
      }))
    }));

    res.status(200).json(formattedRestaurants);
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET single restaurant by ID
router.get('/restaurants/:id', async (req, res) => {
  try {
    if (!req.params.id || req.params.id === 'undefined') {
      return res.status(400).json({
        message: "Invalid restaurant ID",
        receivedId: req.params.id
      });
    }

    const restaurant = await Restaurant.findOne({
      $or: [
        { restaurantId: req.params.id },
        ...(mongoose.Types.ObjectId.isValid(req.params.id) ? [{ _id: req.params.id }] : [])
      ]
    });

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json(restaurant);
  } catch (error) {
    console.error(`Error fetching restaurant with ID ${req.params.id}:`, error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
