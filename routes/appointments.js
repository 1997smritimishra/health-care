const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getDoctors, bookAppointment, getMyAppointments, cancelAppointment,
  getPatientReports, getPatientReportById,
  getDoctorAppointments, updateAppointmentStatus, getDoctorStats,
  getBookedSlots
} = require('../controllers/appointmentController');

router.use(protect);

// ── Patient routes ────────────────────────────────────────────────────────────
router.get('/doctors', getDoctors);
router.get('/booked-slots', getBookedSlots);   // ← new: check available slots
router.post('/', bookAppointment);
router.get('/my', getMyAppointments);
router.put('/:id/cancel', cancelAppointment);
router.get('/reports', getPatientReports);
router.get('/reports/:id', getPatientReportById);

// ── Doctor routes ─────────────────────────────────────────────────────────────
router.get('/doctor', getDoctorAppointments);
router.get('/doctor/stats', getDoctorStats);
router.put('/:id/status', updateAppointmentStatus);

module.exports = router;
