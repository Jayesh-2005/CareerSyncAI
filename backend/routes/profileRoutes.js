const express = require('express');
const router = express.Router();
const {
  getProfile,
  createOrUpdateProfile,
  updateProfileSection,
  getProfileSummary
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

// All profile routes are protected
router.get('/', protect, getProfile);
router.get('/summary', protect, getProfileSummary);
router.post('/', protect, createOrUpdateProfile);
router.put('/:section', protect, updateProfileSection);

module.exports = router;
