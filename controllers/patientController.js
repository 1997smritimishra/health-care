const PatientProfile = require('../models/PatientProfile');
const FamilyMember = require('../models/FamilyMember');

// ─── Patient Profile ──────────────────────────────────────────────────────────

// @desc  Get patient profile
// @route GET /api/patient/profile
const getProfile = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Create or update patient profile
// @route POST /api/patient/profile
const upsertProfile = async (req, res) => {
  try {
    const {
      firstName, lastName, dateOfBirth, gender,
      insuranceCompany, insurancePolicyNumber,
      insuranceFrontImage, insuranceBackImage,
      medicalHistory
    } = req.body;

    if (!firstName || !lastName || !dateOfBirth || !gender) {
      return res.status(400).json({ message: 'First name, last name, date of birth and gender are required' });
    }

    const profile = await PatientProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        firstName, lastName, dateOfBirth, gender,
        insuranceCompany: insuranceCompany || '',
        insurancePolicyNumber: insurancePolicyNumber || '',
        insuranceFrontImage: insuranceFrontImage || '',
        insuranceBackImage: insuranceBackImage || '',
        medicalHistory: medicalHistory || ''
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ message: 'Profile saved successfully', profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Family Members ───────────────────────────────────────────────────────────

// @desc  Get all family members
// @route GET /api/patient/family
const getFamilyMembers = async (req, res) => {
  try {
    const members = await FamilyMember.find({ patient: req.user._id }).sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Add a family member
// @route POST /api/patient/family
const addFamilyMember = async (req, res) => {
  try {
    const { firstName, lastName, dateOfBirth, gender, relation, insuranceCompany, medicalHistory } = req.body;

    if (!firstName || !lastName || !dateOfBirth || !gender || !relation) {
      return res.status(400).json({ message: 'First name, last name, date of birth, gender and relation are required' });
    }

    const member = await FamilyMember.create({
      patient: req.user._id,
      firstName, lastName, dateOfBirth, gender, relation,
      insuranceCompany: insuranceCompany || '',
      medicalHistory: medicalHistory || ''
    });

    res.status(201).json({ message: 'Family member added', member });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Update a family member
// @route PUT /api/patient/family/:id
const updateFamilyMember = async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!member) return res.status(404).json({ message: 'Family member not found' });
    res.json({ message: 'Family member updated', member });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Delete a family member
// @route DELETE /api/patient/family/:id
const deleteFamilyMember = async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndDelete({ _id: req.params.id, patient: req.user._id });
    if (!member) return res.status(404).json({ message: 'Family member not found' });
    res.json({ message: 'Family member deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile, upsertProfile, getFamilyMembers, addFamilyMember, updateFamilyMember, deleteFamilyMember };
