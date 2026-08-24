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
  getCareerSkills,
  getCareerByNameOrId,
} = require('../controllers/careerController');

const router = express.Router();

// Public routes
router.get('/', getAllCareers);
router.get('/search', searchCareers);
router.get('/category/:category', getCareersByCategory);

const { protect } = require('../middleware/auth');

// Specific career sub-routes (must come BEFORE /:career)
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
