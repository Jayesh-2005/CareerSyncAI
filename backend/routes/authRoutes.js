const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  register,
  login,
  getProfile,
  updateProfile,
  getStudents,
  logout,
  changePassword,
  deleteAccount,
} = require('../controllers/authController');
const { protect, adminProtect } = require('../middleware/auth');

// Conservative rate limiter for authentication endpoints (30 requests per 15 min per IP)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes
router.post('/register', authLimiter, register);
router.post('/signup', authLimiter, register);
router.post('/login', authLimiter, login);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.delete('/delete-account', protect, deleteAccount);
router.delete('/account', protect, deleteAccount);
router.post('/logout', protect, logout);

// Admin only routes
router.get('/students', adminProtect, getStudents);

module.exports = router;
