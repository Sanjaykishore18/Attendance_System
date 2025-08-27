const mongoose = require('mongoose');

const SlotSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  subject: String,
  date: String, // YYYY-MM-DD
  startTime: String,
  endTime: String,
  studentRollNumbers: [String],

  location: {
    latitude: Number,    // ✔️ new field
    longitude: Number    // ✔️ new field
  }
});

module.exports = mongoose.model('Slot', SlotSchema);
