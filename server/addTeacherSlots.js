const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Slot = require('./models/Slot');
const Attendance = require('./models/Attendance');

dotenv.config();
mongoose.connect(process.env.MONGODB_URI);

async function run() {
  const username = 'teacher1';
  const password = 'pass123';
  const email = '231801152@rajalakshmi.edu.in';

  let teacher = await User.findOne({ username });
  if (!teacher) {
    const hashed = await bcrypt.hash(password, 10);
    teacher = await User.create({ username, password: hashed, email });
    console.log('✔️ Teacher created');
  } else {
    console.log('👍 Teacher already exists');
  }

  const slotsData = [
    {
      date: '2025-08-27',
      subject: 'Math',
      startTime: '15:00',
      endTime: '23:00',
      students: ['t101', 't102', 't103'],
      latitude: 13.0220032,
      longitude: 80.19968
    },
    {
      date: '2025-08-27',
      subject: 'Physics',
      startTime: '15:00',
      endTime: '23:50',
      students: ['t201', 't202', 't203'],
      latitude: 13.0220032,
      longitude: 80.19968
    }
  ];

  for (const s of slotsData) {
    const slot = await Slot.create({
      teacher: teacher._id,
      subject: s.subject,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      studentRollNumbers: s.students,
      location: {
        latitude: s.latitude,
        longitude: s.longitude
      }
    });

    console.log(`🗓️ Slot for ${s.subject} created`);

    // ✅ Use correct field names: slotId, rollNumber
    for (const rn of s.students) {
      try {
        await Attendance.create({
          slotId: slot._id,          // ✅ correct field name
          date: s.date,
          rollNumber: rn,            // ✅ correct field name
          status: 'Absent',
          markedAt: null
        });
        console.log(`  ➖ Created Absent for ${rn}`);
      } catch (err) {
        console.error(`  ✖ Cannot create for ${rn}:`, err.message);
      }
    }
  }

  mongoose.disconnect();
}

run();
