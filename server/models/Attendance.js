const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot' },
  rollNumber: String,
  status: {
    type: String,
    enum: ['Absent', 'Present'],
    default: 'Absent'
  },
  markedAt: Date
});

// Ensure rollNumber is unique per slot
AttendanceSchema.index({ slotId: 1, rollNumber: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
