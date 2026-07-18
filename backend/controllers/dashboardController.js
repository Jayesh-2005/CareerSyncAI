const Prediction = require('../models/Prediction');
const User = require('../models/User');
const { predictFromUserProfile } = require('../controllers/mlController');

const getDashboardData = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    let latestPrediction = await Prediction.findOne({ userId: req.user.id }).sort({ createdAt: -1 });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!latestPrediction && user.registrationCompleted) {
      try {
        await predictFromUserProfile(user);
        latestPrediction = await Prediction.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
      } catch (predictionError) {
        console.warn('Dashboard prediction generation failed:', predictionError.message);
      }
    }

    const response = {
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        profileCompletion: user.profileCompletion,
        assessmentScore: user.assessmentScore,
        assessmentStatus: user.assessmentStatus,
        education10th: user.education10th,
        education12th: user.education12th,
        skills: user.skills || [],
        areasOfInterest: user.areasOfInterest || [],
      },
      latestPrediction: latestPrediction ? {
        topPrediction: latestPrediction.topPrediction,
        prediction: latestPrediction.prediction,
        confidence: latestPrediction.topPrediction?.probability,
        createdAt: latestPrediction.createdAt,
        colleges: latestPrediction.colleges || [],
        certifications: latestPrediction.certifications || [],
      } : null,
      roadmap: {
        status: user.learningRoadmap?.status || 'not_started',
        recommendedPath: user.learningRoadmap?.recommendedPath || 'Foundation → Beginner → Intermediate → Advanced → Job Ready',
      },
      skills: user.skills || [],
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardData };
