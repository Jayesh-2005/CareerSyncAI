const express = require('express');
const router = express.Router();
const { saveAcademicDetails, getStudentProfile } = require('../controllers/studentController');
const { protect } = require('../middleware/auth');

router.post('/academic', protect, saveAcademicDetails);
router.get('/profile', protect, getStudentProfile);

module.exports = router;
