const DoctorProfile = require('../models/DoctorProfile');
const Branch = require('../models/Branch');
const Report = require('../models/Report');

// ─── Doctor Profile ───────────────────────────────────────────────────────────

// @desc  Get doctor profile
// @route GET /api/doctor/profile
const getProfile = async (req, res) => {
  try {
    const profile = await DoctorProfile.findOne({ user: req.user._id }).populate('branches.branch');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Create or update doctor profile
// @route POST /api/doctor/profile
const upsertProfile = async (req, res) => {
  try {
    const { firstName, lastName, degree, specialization, gender, yearsOfPractice, biography, branches } = req.body;

    if (!firstName || !lastName || !degree || !specialization || !gender || yearsOfPractice === undefined) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    if (branches && branches.length > 3) {
      return res.status(400).json({ message: 'Maximum 3 branches allowed' });
    }

    const profile = await DoctorProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        firstName, lastName, degree, specialization, gender,
        yearsOfPractice: Number(yearsOfPractice),
        biography: biography || '',
        branches: branches || []
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('branches.branch');

    res.json({ message: 'Profile saved successfully', profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Branches ─────────────────────────────────────────────────────────────────

// @desc  Get all branches
// @route GET /api/doctor/branches
const getBranches = async (req, res) => {
  try {
    const branches = await Branch.find().sort({ name: 1 });
    res.json(branches);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Reports ──────────────────────────────────────────────────────────────────

// @desc  Upload a report
// @route POST /api/doctor/reports
const uploadReport = async (req, res) => {
  try {
    const { title, description, fileData, fileName, fileType, patientId } = req.body;

    if (!title || !fileData || !fileName || !fileType) {
      return res.status(400).json({ message: 'Title and file are required' });
    }

    const report = await Report.create({
      uploadedBy: req.user._id,
      patient: patientId || null,
      title,
      description: description || '',
      fileData,
      fileName,
      fileType
    });

    res.status(201).json({ message: 'Report uploaded successfully', report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get reports uploaded by this doctor
// @route GET /api/doctor/reports
const getReports = async (req, res) => {
  try {
    const reports = await Report.find({ uploadedBy: req.user._id })
      .select('-fileData')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get a single report with file data
// @route GET /api/doctor/reports/:id
const getReportById = async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, uploadedBy: req.user._id });
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Delete a report
// @route DELETE /api/doctor/reports/:id
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findOneAndDelete({ _id: req.params.id, uploadedBy: req.user._id });
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({ message: 'Report deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile, upsertProfile, getBranches, uploadReport, getReports, getReportById, deleteReport };
