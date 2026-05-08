const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    // doctor uploads for a patient
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    fileData: { type: String, required: true }, // base64 encoded file
    fileName: { type: String, required: true },
    fileType: { type: String, required: true }  // mime type
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
