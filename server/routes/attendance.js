const express = require('express');
const jwt = require('jsonwebtoken');
const Slot = require('../models/Slot');
const Attendance = require('../models/Attendance');
const { getDistanceFromLatLonInMeters } = require('../utils/distance');
const auth = require('../Middleware/auth');

const router = express.Router();

/**
 * ✅ QR-Based Attendance Marking
 * Route: POST /api/attendance/scan
 */
router.post('/scan', async (req, res) => {
  const { token, rollNumber, latitude, longitude } = req.body;

  if (!token || !rollNumber || !latitude || !longitude) {
    return res.status(400).json({ message: 'Missing data' });
  }

  // ✅ ADDED: Convert coordinates to numbers and validate
  const parsedLatitude = parseFloat(latitude);
  const parsedLongitude = parseFloat(longitude);

  if (isNaN(parsedLatitude) || isNaN(parsedLongitude)) {
    return res.status(400).json({ message: 'Invalid latitude or longitude format' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { slotId } = decoded;

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Invalid slot' });

    // ✅ Roll number validation
    if (!slot.studentRollNumbers.includes(rollNumber)) {
      return res.status(403).json({ message: 'Roll number not allowed for this slot' });
    }

    // ✅ Already marked?
    const exists = await Attendance.findOne({ slotId, rollNumber });
    if (exists) {
      if (exists.status === 'Present') {
        return res.status(409).json({ message: '✅ Already marked Present' });
      } else {
        exists.status = 'Present';
        exists.markedAt = new Date();
        await exists.save();
        return res.json({ message: '✅ Attendance updated to Present' });
      }
    }

    // ✅ Geofencing logic
    const distance = getDistanceFromLatLonInMeters(
      parsedLatitude, // ✅ ADDED: Use parsed numbers
      parsedLongitude,
      slot.location.latitude,
      slot.location.longitude
    );

    // ✅ ADDED: (Debug logs – optional)
    console.log(`📍 Student Location: (${parsedLatitude}, ${parsedLongitude})`);
    console.log(`🏫 Slot Location: (${slot.location.latitude}, ${slot.location.longitude})`);
    console.log(`📏 Distance from class: ${distance} meters`);

    if (distance > 100) {
      return res.status(403).json({
        message: `📍 You are too far from class! (${Math.round(distance)} meters)`
      });
    }

    // ✅ Create record
    await Attendance.create({
      slotId,
      rollNumber,
      status: 'Present',
      markedAt: new Date(),
    });

    res.json({ message: '🎉 Location verified, attendance marked!' });
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: 'QR expired or invalid' });
  }
});

/**
 * ✅ Get Attendance by Slot ID
 * Route: GET /api/attendance/slot/:slotId
 */
router.get('/slot/:slotId', auth, async (req, res) => {
  try {
    const attendanceList = await Attendance.find({
      slotId: req.params.slotId,
    }).select('rollNumber status -_id');

    res.json(attendanceList);
  } catch (err) {
    console.error('Error fetching attendance:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * ✅ Update/Override Attendance (Manual)
 * Route: POST /api/attendance/update-all
 */
router.post('/update-all', auth, async (req, res) => {
  const { slotId, attendanceList } = req.body;

  if (!slotId || !Array.isArray(attendanceList)) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  try {
    // ✅ Optional: Add role check for teachers/admins
    // if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    //   return res.status(403).json({ message: 'Unauthorized' });
    // }

    for (const entry of attendanceList) {
      const { rollNumber, status } = entry;

      await Attendance.findOneAndUpdate(
        { slotId, rollNumber },
        {
          status,
          markedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    res.json({ message: '✅ Attendance updated successfully' });
  } catch (err) {
    console.error('Error updating attendance:', err);
    res.status(500).json({ message: '❌ Failed to update attendance' });
  }
});

module.exports = router;
