const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    // age derived from dateOfBirth
    relation: {
      type: String,
      enum: ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Other'],
      required: true
    },
    insuranceCompany: { type: String, trim: true, default: '' },
    medicalHistory: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
