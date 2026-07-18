const express = require('express');
const router = express.Router();
const {
  completeRegistration,
  updateRegistrationStep,
} = require('../controllers/registrationController');
const { protect } = require('../middleware/auth');

// Public route for complete registration
router.post('/complete', completeRegistration);

// Protected route for updating individual steps
router.put('/step/:stepNumber', protect, updateRegistrationStep);

module.exports = router;
