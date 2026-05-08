const mongoose = require('mongoose');

const branchScheduleSchema = new mongoose.Schema(
  {
    branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    days: [{ type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }],
    startTime: { type: String, default: '' }, // e.g. "09:00"
    endTime: { type: String, default: '' }    // e.g. "17:00"
  },
  { _id: false }
);

const doctorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    yearsOfPractice: { type: Number, required: true, min: 0 },
    biography: { type: String, trim: true, default: '' },
    // Up to 3 branch schedules
    branches: {
      type: [branchScheduleSchema],
      validate: {
        validator: (v) => v.length <= 3,
        message: 'A doctor can be associated with at most 3 branches'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('DoctorProfile', doctorProfileSchema);
