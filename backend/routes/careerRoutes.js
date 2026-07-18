const express = require('express');
const {
  getAllCareers,
  getCareerById,
  createCareer,
  updateCareer,
  deleteCareer,
  getCareersByCategory,
  searchCareers,
} = require('../controllers/careerController');

const router = express.Router();

// Public routes
router.get('/', getAllCareers);
router.get('/search', searchCareers);
router.get('/category/:category', getCareersByCategory);
router.get('/:id', getCareerById);

// Admin routes (protected)
router.post('/', createCareer);
router.put('/:id', updateCareer);
router.delete('/:id', deleteCareer);

module.exports = router;
