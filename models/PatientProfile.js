const mongoose = require('mongoose');

const patientProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    // age is derived from dateOfBirth — not stored
    insuranceCompany: { type: String, trim: true, default: '' },
    insurancePolicyNumber: { type: String, trim: true, default: '' },
    insuranceFrontImage: { type: String, default: '' }, // base64 or file path
    insuranceBackImage: { type: String, default: '' },
    medicalHistory: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('PatientProfile', patientProfileSchema);
