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



    const allUserPredictions = await Prediction.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('topPrediction top3Suggestions createdAt academicDetails');

    const predictionHistory = allUserPredictions.map((p, idx) => ({
      id: p._id,
      attemptNumber: allUserPredictions.length - idx,
      topCourse: p.topPrediction?.course || 'Career Pathway',
      confidence: p.topPrediction?.probability || 0,
      createdAt: p.createdAt,
      top3Suggestions: p.top3Suggestions || [],
      stream: p.academicDetails?.stream || user.education12th?.stream || 'Not Specified',
    }));

    const response = {
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        profileCompletion: user.profileCompletion ?? 0,
        assessmentScore: user.assessmentStatus === 'completed' ? user.assessmentScore : null,
        assessmentStatus: user.assessmentStatus,
        education10th: user.education10th,
        education12th: user.education12th,
        skills: user.skills || [],
        areasOfInterest: user.areasOfInterest || [],
      },
      latestPrediction: latestPrediction ? {
        topPrediction: latestPrediction.topPrediction,
        top3Suggestions: latestPrediction.top3Suggestions,
        topRecommendations: latestPrediction.transformerRecommendations,
        prediction: latestPrediction.prediction,
        confidence: latestPrediction.topPrediction?.probability,
        createdAt: latestPrediction.createdAt,
        colleges: latestPrediction.colleges || [],
        certifications: latestPrediction.certifications || [],
      } : null,
      predictionHistory,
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
