const express = require('express');
const router = express.Router();
const Slot = require('../models/Slot');
const auth = require('../Middleware/auth');
const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');

// ✅ Route: GET /api/slots/today
router.get('/today', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    const slots = await Slot.find({ teacher: req.user.id, date: today });
    res.json(slots);
  } catch (err) {
    console.error('Error fetching today slots:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Route: GET /api/slots/:slotId
router.get('/:slotId', auth, async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    if (String(slot.teacher) !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(slot);
  } catch (err) {
    console.error('Error fetching slot by ID:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ Route: GET /api/slots/:slotId/qr
// ✅ Generates QR code with slotId and signed token in URL
router.get('/:slotId/qr', auth, async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    // ✅ Generate JWT token with slotId and date
    const payload = {
      slotId: slot._id,
      date: new Date().toISOString().substring(0, 10),
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '5m', // short validity
    });

    // ✅ Construct full URL with token and slotId
    const qrURL = `${process.env.FRONTEND_URL}/attendance?slotId=${slot._id}&token=${token}`;

    // ✅ Generate QR code as base64 image
    const qrImage = await QRCode.toDataURL(qrURL);

    res.send(qrImage);
  } catch (err) {
    console.error('Error generating QR:', err);
    res.status(500).json({ message: 'QR generation failed' });
  }
});

module.exports = router;
