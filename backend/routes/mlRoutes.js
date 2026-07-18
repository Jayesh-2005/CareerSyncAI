const express = require('express');
const router = express.Router();
const { predict, getHistory } = require('../controllers/mlController');
const { protect } = require('../middleware/auth');

// All ML routes are protected
router.post('/predict', protect, predict);
router.get('/history', protect, getHistory);

module.exports = router;
