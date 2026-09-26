const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hash');

// Generate JWT Token
const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      gender,
      role,
      education10th,
      education12th,
      skills,
      areasOfInterest,
    } = req.body;

    const normalizedEmail = email?.trim().toLowerCase();

    console.log('Registration attempt for email:', normalizedEmail);

    if (!name || !normalizedEmail || !password) {
      console.log('Registration failed: Missing required fields');
      return res.status(400).json({ message: 'Please provide your name, email, and password.' });
    }

    if (password !== confirmPassword) {
      console.log('Registration failed: Passwords do not match');
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      console.log('Registration failed: Password too short');
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      console.log('Registration failed: User already exists for', normalizedEmail);
      return res.status(400).json({ message: 'User already exists. Please log in or use a different email.' });
    }

    const normalizedSkills = Array.isArray(skills) ? skills.filter(Boolean) : [];
    const normalizedInterests = Array.isArray(areasOfInterest) ? areasOfInterest.filter(Boolean) : [];

    const hashedPassword = await hashPassword(password);

    let profileCompletion = 0;
    const completionFields = [
      name,
      email,
      password,
      gender && gender !== 'unspecified',
      education10th?.board,
      education10th?.schoolName,
      education10th?.medium,
      education10th?.overallPercentage,
      education12th?.stream,
      education12th?.schoolName,
      education12th?.medium,
      education12th?.overallPercentage,
      normalizedSkills.length > 0,
      normalizedInterests.length > 0,
    ];

    const completedCount = completionFields.filter(Boolean).length;
    profileCompletion = Math.round((completedCount / completionFields.length) * 100);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      gender: (gender || 'unspecified').toLowerCase().trim(),
      role: role || 'student',
      education10th,
      education12th,
      skills: normalizedSkills,
      areasOfInterest: normalizedInterests,
      careerInterests: normalizedInterests,
      registrationCompleted: true,
      profileCompletion,
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        gender: user.gender,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    console.log('Login request received:', { email: req.body.email, role: req.body.role });
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = email?.trim().toLowerCase();
    console.log('Searching for user with email:', normalizedEmail);
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      console.log('User not found');
      return res.status(404).json({ message: 'User does not exist' });
    }

    if (role && user.role !== role) {
      console.log(`Role mismatch: Expected ${role}, got ${user.role}`);
      if (role === 'admin') {
        return res.status(403).json({ message: 'Access denied: This portal is for Admin accounts only.' });
      } else {
        return res.status(403).json({ message: 'Access denied: Please use the Admin Login portal for admin accounts.' });
      }
    }

    if (!user.isActive) {
      console.log('User account inactive');
      return res.status(401).json({ message: 'Account is inactive' });
    }

    console.log('Comparing password');
    const isPasswordMatch = await comparePassword(password, user.password);
    if (!isPasswordMatch) {
      console.log('Password mismatch');
      return res.status(401).json({ message: 'Incorrect password' });
    }

    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id, user.role);
    console.log('Login successful for user:', user.email);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        gender: user.gender,
        role: user.role,
        education10th: user.education10th,
        education12th: user.education12th,
        skills: user.skills,
        areasOfInterest: user.areasOfInterest,
        careerInterests: user.careerInterests,
        skillRatings: user.skillRatings,
        profileCompletion: user.profileCompletion,
        assessmentProgress: user.assessmentProgress,
        assessmentStatus: user.assessmentStatus,
        assessmentScore: user.assessmentScore,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, school, grade, academicProfile } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update fields
    if (name) user.name = name;
    if (school) user.school = school;
    if (grade) user.grade = grade;
    if (academicProfile) user.academicProfile = academicProfile;

    // Calculate profile completion
    let completedFields = 0;
    const totalFields = 4; // name, email, school, grade

    if (user.name) completedFields++;
    if (user.email) completedFields++;
    if (user.school) completedFields++;
    if (user.grade) completedFields++;

    user.profileCompletion = Math.round((completedFields / totalFields) * 100);

    await user.save();

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all students (admin only)
// @route   GET /api/auth/students
// @access  Admin
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // In a JWT-based auth system, logout is handled client-side by removing the token
    // This endpoint can be used for server-side cleanup if needed
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Change user password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide both current password and new password.' });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = await hashPassword(newPassword);
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Password has been updated successfully.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: error.message || 'Failed to change password' });
  }
};

// @desc    Delete user account and associated data
// @route   DELETE /api/auth/delete-account
// @access  Private
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const Prediction = require('../models/Prediction');
    const Assessment = require('../models/Assessment');
    const Feedback = require('../models/Feedback');

    await Promise.all([
      User.findByIdAndDelete(userId),
      Prediction.deleteMany({ userId }),
      Assessment.deleteMany({ userId }),
      Feedback.deleteMany({ user: userId }),
    ]);

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete account' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getStudents,
  logout,
  changePassword,
  deleteAccount,
};
