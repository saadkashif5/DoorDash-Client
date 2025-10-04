const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: String,
    username: String,
    email: String,
    password: String,
    type: { type: String, enum: ["user", "admin"], default: "user" },
  });
  

module.exports = mongoose.model('User', UserSchema);
