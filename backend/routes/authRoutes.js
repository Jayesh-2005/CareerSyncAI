const express = require('express');
const router = express.Router();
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

// Public routes
router.post('/register', register);
router.post('/signup', register);
router.post('/login', login);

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
