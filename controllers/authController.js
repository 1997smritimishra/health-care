const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res) => {
  const { fullName, userId, password, role } = req.body;

  try {
    // Validate required fields
    if (!fullName || !userId || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Validate role
    if (!['patient', 'doctor'].includes(role)) {
      return res.status(400).json({ message: 'Role must be patient or doctor' });
    }

    // Check if userId already exists
    const existingUser = await User.findOne({ userId: userId.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User ID already taken. Please choose another.' });
    }

    // Create user
    const user = await User.create({ fullName, userId, password, role });

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user._id,
        fullName: user.fullName,
        userId: user.userId,
        role: user.role
      },
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { userId, password } = req.body;

  try {
    // Validate required fields
    if (!userId || !password) {
      return res.status(400).json({ message: 'User ID and password are required' });
    }

    // Find user
    const user = await User.findOne({ userId: userId.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid User ID or password' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid User ID or password' });
    }

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        fullName: user.fullName,
        userId: user.userId,
        role: user.role
      },
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.json({
    id: req.user._id,
    fullName: req.user.fullName,
    userId: req.user.userId,
    role: req.user.role
  });
};

module.exports = { signup, login, getMe };
