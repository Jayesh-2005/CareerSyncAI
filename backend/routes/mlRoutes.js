const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { predict, getHistory } = require('../controllers/mlController');
const { protect } = require('../middleware/auth');

// Conservative rate limiter for ML prediction endpoint (20 requests per minute per IP)
const mlPredictionLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many prediction requests. Please wait a moment before trying again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// All ML routes are protected
router.post('/predict', mlPredictionLimiter, protect, predict);
router.get('/history', protect, getHistory);

module.exports = router;
