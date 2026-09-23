const User = require('../models/User');
const Assessment = require('../models/Assessment');

/**
 * @desc    Get student profile
 * @route   GET /api/profile
 * @access  Private (Student)
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get latest assessment if completed
    const latestAssessment = await Assessment.findOne({
      userId: req.user.id,
      status: 'completed'
    }).sort({ completedAt: -1 });

    const Prediction = require('../models/Prediction');
    const latestPrediction = await Prediction.findOne({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    const profileData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      gender: user.gender || 'unspecified',
      education10th: user.education10th,
      education12th: user.education12th,
      skills: user.skills || [],
      areasOfInterest: (user.areasOfInterest && user.areasOfInterest.length > 0) ? user.areasOfInterest : (user.careerInterests || []),
      careerInterests: (user.careerInterests && user.careerInterests.length > 0) ? user.careerInterests : (user.areasOfInterest || []),
      skillRatings: user.skillRatings,
      assessmentProgress: user.assessmentProgress,
      assessmentStatus: user.assessmentStatus,
      assessmentScore: latestPrediction?.topPrediction?.probability || user.assessmentScore || 0,
      profileCompletion: user.profileCompletion,
      preferredLocation: user.preferredLocation || { country: 'India', state: '', city: '' },
      latestPrediction: latestPrediction ? {
        topPrediction: latestPrediction.topPrediction,
        top3Suggestions: latestPrediction.top3Suggestions,
        topRecommendations: latestPrediction.transformerRecommendations,
        confidence: latestPrediction.topPrediction?.probability,
        createdAt: latestPrediction.createdAt,
      } : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.json({
      success: true,
      profile: profileData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create or update student profile
 * @route   POST /api/profile
 * @access  Private (Student)
 */
const createOrUpdateProfile = async (req, res) => {
  try {
    const {
      name,
      gender,
      skills,
      areasOfInterest,
      education10th,
      education12th,
      careerInterests,
      skillRatings
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (gender) user.gender = gender;
    if (skills && Array.isArray(skills)) user.skills = skills;
    if (areasOfInterest && Array.isArray(areasOfInterest)) {
      user.areasOfInterest = areasOfInterest;
      user.careerInterests = areasOfInterest;
    }

    if (careerInterests && Array.isArray(careerInterests)) {
      user.careerInterests = careerInterests;
      if (!user.areasOfInterest || user.areasOfInterest.length === 0) {
        user.areasOfInterest = careerInterests;
      }
    }

    if (education10th) {
      user.education10th = {
        ...user.education10th,
        ...education10th
      };
    }

    if (education12th) {
      user.education12th = {
        ...user.education12th,
        ...education12th
      };
    }

    // Update skill ratings
    if (skillRatings) {
      user.skillRatings = {
        ...user.skillRatings,
        ...skillRatings
      };
    }

    // Calculate profile completion
    const completion = calculateProfileCompletion(user);
    user.profileCompletion = completion;

    await user.save();

    const profileData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      gender: user.gender || 'unspecified',
      skills: user.skills,
      areasOfInterest: user.areasOfInterest,
      education10th: user.education10th,
      education12th: user.education12th,
      careerInterests: user.careerInterests,
      skillRatings: user.skillRatings,
      assessmentStatus: user.assessmentStatus,
      assessmentScore: user.assessmentScore,
      profileCompletion: user.profileCompletion,
      updatedAt: user.updatedAt
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: profileData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update specific profile section
 * @route   PUT /api/profile/:section
 * @access  Private (Student)
 */
const updateProfileSection = async (req, res) => {
  try {
    const { section } = req.params;
    const data = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update specific section
    switch (section) {
      case 'education10th':
        user.education10th = {
          ...user.education10th,
          ...data
        };
        break;
      case 'education12th':
        user.education12th = {
          ...user.education12th,
          ...data
        };
        break;
      case 'careerInterests':
        if (Array.isArray(data.interests)) {
          user.careerInterests = data.interests;
        }
        break;
      case 'skillRatings':
        user.skillRatings = {
          ...user.skillRatings,
          ...data
        };
        break;
      case 'preferredLocation':
        user.preferredLocation = {
          ...user.preferredLocation,
          ...data
        };
        break;
      default:
        return res.status(400).json({ message: 'Invalid section' });
    }

    // Recalculate profile completion
    const completion = calculateProfileCompletion(user);
    user.profileCompletion = completion;

    await user.save();

    res.json({
      success: true,
      message: `${section} updated successfully`,
      profileCompletion: user.profileCompletion
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get profile summary for dashboard
 * @route   GET /api/profile/summary
 * @access  Private (Student)
 */
const getProfileSummary = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get latest assessment
    const latestAssessment = await Assessment.findOne({
      userId: req.user.id,
      status: 'completed'
    }).sort({ completedAt: -1 });

    const summary = {
      name: user.name,
      email: user.email,
      education10th: {
        schoolName: user.education10th?.schoolName,
        overallPercentage: user.education10th?.overallPercentage
      },
      education12th: {
        schoolName: user.education12th?.schoolName,
        stream: user.education12th?.stream,
        overallPercentage: user.education12th?.overallPercentage
      },
      careerInterests: user.careerInterests,
      skillRatings: user.skillRatings,
      assessmentScore: user.assessmentScore,
      assessmentStatus: user.assessmentStatus,
      profileCompletion: user.profileCompletion,
      latestAssessment: latestAssessment ? {
        score: latestAssessment.score,
        percentage: latestAssessment.percentage,
        completedAt: latestAssessment.completedAt
      } : null
    };

    res.json({
      success: true,
      summary
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Helper function to calculate profile completion percentage
 */
const calculateProfileCompletion = (user) => {
  let completedFields = 0;
  let totalFields = 0;

  // Check personal details
  totalFields += 1;
  if (user.gender && user.gender !== 'unspecified') completedFields++;

  // Check 10th grade education
  totalFields += 2;
  if (user.education10th?.schoolName) completedFields++;
  if (user.education10th?.overallPercentage) completedFields++;

  // Check 12th grade education
  totalFields += 3;
  if (user.education12th?.schoolName) completedFields++;
  if (user.education12th?.stream) completedFields++;
  if (user.education12th?.overallPercentage) completedFields++;

  // Check career interests
  totalFields += 1;
  if (user.careerInterests && user.careerInterests.length > 0) completedFields++;

  // Check skill ratings (at least 3 rated)
  totalFields += 1;
  const ratedSkills = Object.values(user.skillRatings || {}).filter(rating => rating > 1).length;
  if (ratedSkills >= 3) completedFields++;

  // Check assessment
  totalFields += 1;
  if (user.assessmentStatus === 'completed') completedFields++;

  return Math.round((completedFields / totalFields) * 100);
};

module.exports = {
  getProfile,
  createOrUpdateProfile,
  updateProfileSection,
  getProfileSummary
};
