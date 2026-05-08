const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getProfile, upsertProfile,
  getFamilyMembers, addFamilyMember, updateFamilyMember, deleteFamilyMember
} = require('../controllers/patientController');

// All routes require authentication
router.use(protect);

// Profile
router.get('/profile', getProfile);
router.post('/profile', upsertProfile);

// Family members
router.get('/family', getFamilyMembers);
router.post('/family', addFamilyMember);
router.put('/family/:id', updateFamilyMember);
router.delete('/family/:id', deleteFamilyMember);

module.exports = router;
