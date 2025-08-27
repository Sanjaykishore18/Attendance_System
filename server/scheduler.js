const cron = require('node-cron');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const Slot = require('./models/Slot');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

cron.schedule('* * * * *', async () => {
  const now = new Date();
  const currTime = now.toTimeString().substring(0, 5); // HH:mm
  const today = now.toISOString().substring(0, 10);

  const slots = await Slot.find({ date: today, startTime: currTime }).populate('teacher');

  for (const slot of slots) {
    const token = jwt.sign(
      {
        slotId: slot._id,
        date: today,
        exp: Math.floor(new Date(`${today}T${slot.endTime}:00Z`).getTime() / 1000)
      },
      process.env.JWT_SECRET
    );

    const qrImg = await QRCode.toDataURL(token);
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: slot.teacher.email,
      subject: `QR Code for ${slot.subject} class`,
      html: `<h3>Your QR Code</h3><img src="${qrImg}" />`
    });

    console.log(`✅ QR sent to ${slot.teacher.username} for ${slot.subject}`);
  }
});
