const express = require('express');
const router = express.Router();
const {
  generateAssessment,
  getAssessment,
  saveAnswers,
  submitAssessment,
  getAssessmentHistory,
  getCurrentAssessment,
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/auth');

// All assessment routes are protected
router.post('/generate', protect, generateAssessment);
router.get('/current', protect, getCurrentAssessment);
router.get('/history', protect, getAssessmentHistory);
router.get('/:id', protect, getAssessment);
router.put('/:id/answers', protect, saveAnswers);
router.post('/:id/submit', protect, submitAssessment);

module.exports = router;
