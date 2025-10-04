const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema({
  restaurantId: { type: String, unique: true },
  name: String,
  location: String,
  manager: String,
  status: { type: String, enum: ["open", "closed"], default: "open" },
  picture: { type: String, default: "" },
  menu: [
    {
      item: String,
      price: Number,
      picture: { type: String, default: "" } 
    }
  ],
});


module.exports = mongoose.model('Restaurant', RestaurantSchema);



