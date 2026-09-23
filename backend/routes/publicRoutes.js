const express = require('express');
const router = express.Router();
const { getPublicStats, getFeaturedCareers } = require('../controllers/publicController');

// Public routes for home page
router.get('/stats', getPublicStats);
router.get('/featured-careers', getFeaturedCareers);

module.exports = router;
