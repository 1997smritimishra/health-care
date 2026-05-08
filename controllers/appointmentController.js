const Appointment = require('../models/Appointment');
const DoctorProfile = require('../models/DoctorProfile');
const User = require('../models/User');

// @desc  Get all doctors (for patient to book)
// @route GET /api/appointments/doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await DoctorProfile.find()
      .populate('user', 'fullName userId _id')
      .populate('branches.branch')
      .select('firstName lastName specialization degree branches user');

    // Return userId (User._id) explicitly so frontend can use it as doctorId
    const result = doctors.map(d => ({
      _id: d._id,                        // DoctorProfile._id (for display lookup)
      userId: d.user?._id,               // User._id  ← this is what Appointment.doctor needs
      firstName: d.firstName,
      lastName: d.lastName,
      specialization: d.specialization,
      degree: d.degree,
      branches: d.branches,
      fullName: d.user?.fullName
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get booked (pending/confirmed) time slots for a doctor on a specific date
// @route GET /api/appointments/booked-slots?doctorId=&date=
const getBookedSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date are required' });
    }

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    // Only pending and confirmed block the slot; cancelled/completed free it up
    const booked = await Appointment.find({
      doctor: doctorId,
      appointmentDate: { $gte: start, $lte: end },
      status: { $in: ['pending', 'confirmed'] }
    }).select('timeSlot');

    const bookedSlots = booked.map(a => a.timeSlot);
    res.json({ bookedSlots });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, branchId, appointmentDate, timeSlot, reason } = req.body;

    if (!doctorId || !branchId || !appointmentDate || !timeSlot) {
      return res.status(400).json({ message: 'Doctor, branch, date and time slot are required' });
    }

    // Verify the doctor (User) exists
    const doctorUser = await User.findById(doctorId);
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(400).json({ message: 'Invalid doctor selected' });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,   // This is User._id of the doctor
      branch: branchId,
      appointmentDate,
      timeSlot,
      reason: reason || ''
    });

    const populated = await appointment.populate([
      { path: 'doctor', select: 'fullName userId' },
      { path: 'branch', select: 'name address' }
    ]);

    res.status(201).json({ message: 'Appointment booked successfully', appointment: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get patient's appointments
// @route GET /api/appointments/my
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate('doctor', 'fullName userId')
      .populate('branch', 'name address')
      .sort({ appointmentDate: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Cancel an appointment (patient)
// @route PUT /api/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id, status: 'pending' },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found or cannot be cancelled' });
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get patient's reports (uploaded by doctors)
// @route GET /api/appointments/reports
const getPatientReports = async (req, res) => {
  try {
    const Report = require('../models/Report');
    const reports = await Report.find({ patient: req.user._id })
      .populate('uploadedBy', 'fullName')
      .select('-fileData')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get a single patient report with file
// @route GET /api/appointments/reports/:id
const getPatientReportById = async (req, res) => {
  try {
    const Report = require('../models/Report');
    const report = await Report.findOne({ _id: req.params.id, patient: req.user._id })
      .populate('uploadedBy', 'fullName');
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Doctor-side appointment handlers ────────────────────────────────────────

// @desc  Get all appointments for the logged-in doctor
// @route GET /api/appointments/doctor
const getDoctorAppointments = async (req, res) => {
  try {
    const { status, date } = req.query;
    const filter = { doctor: req.user._id };

    if (status && status !== 'all') filter.status = status;

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: start, $lte: end };
    }
    const appointments = await Appointment.find(filter)
      .populate('patient', 'fullName userId')
      .populate('branch', 'name address')
      .sort({ appointmentDate: 1, timeSlot: 1 });

    res.json(appointments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Update appointment status (doctor confirms / completes)
// @route PUT /api/appointments/:id/status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['confirmed', 'completed', 'cancelled'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Allowed: confirmed, completed, cancelled' });
    }

    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user._id },
      { status },
      { new: true }
    )
      .populate('patient', 'fullName userId')
      .populate('branch', 'name address');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({ message: `Appointment marked as ${status}`, appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get appointment stats for the doctor dashboard
// @route GET /api/appointments/doctor/stats
const getDoctorStats = async (req, res) => {
  try {
    const doctorId = req.user._id;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [total, todayCount, completed, pending] = await Promise.all([
      Appointment.countDocuments({ doctor: doctorId }),
      Appointment.countDocuments({ doctor: doctorId, appointmentDate: { $gte: today, $lte: todayEnd } }),
      Appointment.countDocuments({ doctor: doctorId, status: 'completed' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'pending' })
    ]);

    // Unique patients
    const uniquePatients = await Appointment.distinct('patient', { doctor: doctorId });

    res.json({
      totalAppointments: total,
      todayAppointments: todayCount,
      completedVisits: completed,
      pendingReviews: pending,
      totalPatients: uniquePatients.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDoctors, bookAppointment, getMyAppointments, cancelAppointment,
  getPatientReports, getPatientReportById,
  getDoctorAppointments, updateAppointmentStatus, getDoctorStats,
  getBookedSlots
};
