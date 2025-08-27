const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  email: String,
  role: { type: String, enum: ['teacher'], default: 'teacher' }
});

module.exports = mongoose.model('User', UserSchema);
