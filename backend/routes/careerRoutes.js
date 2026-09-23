const express = require('express');
const {
  getAllCareers,
  createCareer,
  updateCareer,
  deleteCareer,
  getCareersByCategory,
  searchCareers,
  getCareerRoadmap,
  getCareerColleges,
  getAllColleges,
  getCareerSkills,
  getCareerByNameOrId,
} = require('../controllers/careerController');

const router = express.Router();

// Public routes
router.get('/', getAllCareers);
router.get('/search', searchCareers);
router.get('/category/:category', getCareersByCategory);

const { protect } = require('../middleware/auth');

// Specific career and college sub-routes (must come BEFORE /:career)
router.get('/colleges/all', protect, getAllColleges);
router.get('/:career/roadmap', getCareerRoadmap);
router.get('/:career/colleges', protect, getCareerColleges);
router.get('/:career/skills', getCareerSkills);

// Fetch career details by name or by database ID
router.get('/:career', getCareerByNameOrId);

// Admin routes (protected)
router.post('/', createCareer);
router.put('/:id', updateCareer);
router.delete('/:id', deleteCareer);

module.exports = router;
