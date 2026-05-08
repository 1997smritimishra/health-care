const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patient');
const doctorRoutes = require('./routes/doctor');
const appointmentRoutes = require('./routes/appointments');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
// Increase payload limit for base64 image uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Health Care Portal API is running' });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');

    // Seed default branches if none exist
    const Branch = require('./models/Branch');
    const count = await Branch.countDocuments();
    if (count === 0) {
      await Branch.insertMany([
        { name: 'Main Hospital', address: '123 Health Ave, New York, NY 10001' },
        { name: 'Downtown Clinic', address: '456 Medical Blvd, New York, NY 10002' },
        { name: 'Uptown Branch', address: '789 Wellness St, New York, NY 10003' },
        { name: 'Brooklyn Center', address: '321 Care Lane, Brooklyn, NY 11201' },
        { name: 'Queens Clinic', address: '654 Healing Rd, Queens, NY 11354' }
      ]);
      console.log('Default branches seeded');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
