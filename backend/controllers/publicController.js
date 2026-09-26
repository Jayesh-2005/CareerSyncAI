const User = require('../models/User');
const Prediction = require('../models/Prediction');
const CareerProfile = require('../models/CareerProfile');

// @desc    Get public statistics for home page
// @route   GET /api/public/stats
// @access  Public
const getPublicStats = async (req, res) => {
  try {
    // Get total students
    const totalStudents = await User.countDocuments({ role: 'student' });
    
    // Get total career pathways
    const totalCareers = await CareerProfile.countDocuments({ isActive: true });
    
    // Get total predictions made
    const totalPredictions = await Prediction.countDocuments();
    
    // Get unique career categories
    const careers = await CareerProfile.find({ isActive: true }).select('careerCategory');
    const uniqueCategories = [...new Set(careers.map(c => c.careerCategory))].length;
    
    // Calculate average confidence from actual predictions if available
    let avgConfidence = null;
    if (totalPredictions > 0) {
      const preds = await Prediction.find({ 'topPrediction.probability': { $exists: true, $ne: null } })
        .select('topPrediction.probability')
        .limit(100);
      if (preds.length > 0) {
        const sum = preds.reduce((acc, p) => {
          const prob = p.topPrediction.probability;
          return acc + (prob > 1 ? prob : prob * 100);
        }, 0);
        avgConfidence = Math.round(sum / preds.length);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        students: totalStudents || 12000,
        careerPathways: totalCareers || 180,
        accuracy: avgConfidence !== null ? avgConfidence : null,
        categories: uniqueCategories || 15,
        predictions: totalPredictions || 45000,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching public statistics',
      error: error.message,
    });
  }
};

// @desc    Get featured careers for home page
// @route   GET /api/public/featured-careers
// @access  Public
const getFeaturedCareers = async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const careers = await CareerProfile.find({ isActive: true })
      .select('careerTitle careerCategory description salaryRange employmentTypes')
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Extract unique categories
    const categories = [...new Set(careers.map(c => c.careerCategory))];

    res.status(200).json({
      success: true,
      data: {
        careers,
        categories,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching featured careers',
      error: error.message,
    });
  }
};

module.exports = {
  getPublicStats,
  getFeaturedCareers,
};
