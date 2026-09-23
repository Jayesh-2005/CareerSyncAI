const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getAllFeedbacks,
  updateFeedbackStatus,
} = require('../controllers/feedbackController');
const { protect, adminProtect } = require('../middleware/auth');

// User route to submit feedback
router.post('/', protect, submitFeedback);

// Admin routes to view and manage feedback
router.get('/', adminProtect, getAllFeedbacks);
router.patch('/:id/status', adminProtect, updateFeedbackStatus);

module.exports = router;
