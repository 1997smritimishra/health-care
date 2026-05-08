const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getProfile, upsertProfile,
  getBranches,
  uploadReport, getReports, getReportById, deleteReport
} = require('../controllers/doctorController');

// All routes require authentication
router.use(protect);

// Profile
router.get('/profile', getProfile);
router.post('/profile', upsertProfile);

// Branches (read-only list for dropdown)
router.get('/branches', getBranches);

// Reports
router.get('/reports', getReports);
router.post('/reports', uploadReport);
router.get('/reports/:id', getReportById);
router.delete('/reports/:id', deleteReport);

module.exports = router;
