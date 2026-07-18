const axios = require('axios');
const Prediction = require('../models/Prediction');

const normalizeStream = (stream) => {
  switch (stream) {
    case 'Science':
      return 'PCMCS';
    case 'Commerce':
      return 'NON_SCIENCE';
    case 'Arts':
      return 'NON_SCIENCE';
    default:
      return stream;
  }
};

const buildRegistrationPayload = (user) => {
  const education = user.education12th || {};
  const tenth = user.education10th || {}

  const scoreOrDefault = (value) => {
    const numeric = Number(value)
    return Number.isFinite(numeric) && numeric >= 0 && numeric <= 100 ? numeric : 60
  }

  const scienceElective = scoreOrDefault(education.scienceElective ?? education.computerScience ?? education.biology)
  const biology = scoreOrDefault(education.biology ?? education.scienceElective)
  const computer_science = scoreOrDefault(education.computerScience ?? education.scienceElective)

  const skills = user.skills || []
  const interests = user.areasOfInterest || []

  const communication = skills.includes('Communication') ? 5 : 3
  const problem_solving = skills.includes('Problem Solving') ? 5 : 3

  const skillMapping = {
    q1: skills.includes('Leadership') ? 5 : 3,
    q2: skills.includes('Teamwork') ? 5 : 3,
    q3: skills.includes('Critical Thinking') ? 5 : 3,
    q4: interests.includes('Artificial Intelligence') ? 5 : 3,
    q5: interests.includes('Machine Learning') ? 5 : 3,
    q6: interests.includes('Data Science') ? 5 : 3,
    q7: interests.includes('Software Development') ? 5 : 3,
    q8: interests.includes('Cyber Security') ? 5 : 3,
    q9: interests.includes('Web Development') ? 5 : 3,
    q10: interests.includes('Cloud Computing') ? 5 : 3,
    q11: interests.includes('UI/UX') ? 5 : 3,
    q12: interests.includes('Robotics') ? 5 : 3,
    q13: interests.includes('Embedded Systems') ? 5 : 3,
    q14: 3,
    q15: 3,
  }

  return {
    board: education.board || tenth.board || 'CBSE',
    stream: normalizeStream(education.stream || 'Science'),
    english: scoreOrDefault(education.english || tenth.english),
    physics: scoreOrDefault(education.physics),
    chemistry: scoreOrDefault(education.chemistry),
    mathematics: scoreOrDefault(education.mathematics),
    computer_science,
    biology,
    tamil_regional_language: scoreOrDefault(education.regionalLanguage || tenth.regionalLanguage),
    economics: scoreOrDefault(education.economics),
    accountancy: scoreOrDefault(education.accountancy),
    business_studies: scoreOrDefault(education.businessStudies),
    history: scoreOrDefault(education.history),
    commerce: scoreOrDefault(education.commerce),
    problem_solving,
    communication,
    ...skillMapping,
  }
}

const createPrediction = async (payload, userId) => {
  const FLASK_URL = process.env.FLASK_URL || 'http://localhost:5003/predict';
  const TRANSFORMER_URL = process.env.FLASK_URL?.replace('/predict', '/transformer/recommend') || 'http://localhost:5003/transformer/recommend';

  const rfResponse = await axios.post(FLASK_URL, payload, {
    timeout: 20000,
    headers: { 'Content-Type': 'application/json' }
  });

  const studentProfile = generateStudentProfile(payload);
  let transformerRecommendations = [];

  try {
    const transformerResponse = await axios.post(TRANSFORMER_URL, {
      student_profile: studentProfile,
      top_k: 5
    }, {
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' }
    });

    if (transformerResponse.data.success) {
      transformerRecommendations = transformerResponse.data.recommendations;
    }
  } catch (transformerError) {
    console.warn('Transformer recommendation failed:', transformerError.message);
  }

  const topPrediction = rfResponse.data[0] || null;
  const combinedResponse = {
    prediction: topPrediction ? topPrediction.course : null,
    confidence: topPrediction ? topPrediction.probability : 0,
    topRecommendations: transformerRecommendations.map(rec => ({
      career: rec.career,
      score: rec.score,
      description: rec.description,
      skills: rec.skills
    })),
    allPredictions: rfResponse.data
  };

  const predictionData = {
    userId,
    prediction: rfResponse.data,
    topPrediction,
    transformerRecommendations,
    academicDetails: {
      board: payload.board,
      stream: payload.stream,
      english: payload.english,
      physics: payload.physics,
      chemistry: payload.chemistry,
      mathematics: payload.mathematics,
      computer_science: payload.computer_science,
      biology: payload.biology,
      tamil_regional_language: payload.tamil_regional_language,
      economics: payload.economics,
      accountancy: payload.accountancy,
      business_studies: payload.business_studies,
      history: payload.history,
      commerce: payload.commerce,
      problem_solving: payload.problem_solving,
      communication: payload.communication
    },
    assessmentAnswers: {}
  };

  for (let i = 1; i <= 15; i++) {
    predictionData.assessmentAnswers[`q${i}`] = payload[`q${i}`];
  }

  await Prediction.create(predictionData);
  return combinedResponse;
}

// Helper function to generate student profile from assessment data
const generateStudentProfile = (payload) => {
  const profileParts = [];
  
  // Add academic performance
  const subjects = {
    english: payload.english,
    physics: payload.physics,
    chemistry: payload.chemistry,
    mathematics: payload.mathematics,
    computer_science: payload.computer_science,
    biology: payload.biology,
    tamil_regional_language: payload.tamil_regional_language,
    economics: payload.economics,
    accountancy: payload.accountancy,
    business_studies: payload.business_studies,
    history: payload.history,
    commerce: payload.commerce
  };
  
  // Find top subjects (above 70)
  const topSubjects = Object.entries(subjects)
    .filter(([_, score]) => score >= 70)
    .sort((a, b) => b[1] - a[1])
    .map(([subject, score]) => subject.replace('_', ' '));
  
  if (topSubjects.length > 0) {
    profileParts.push(`I am good at ${topSubjects.slice(0, 5).join(', ')}`);
  }
  
  // Add skills
  const skills = [];
  if (payload.problem_solving >= 4) skills.push('problem solving');
  if (payload.communication >= 4) skills.push('communication');
  if (skills.length > 0) {
    profileParts.push(`I have strong ${skills.join(' and ')} skills`);
  }
  
  // Add stream information
  const streamDescriptions = {
    'PCMCS': 'Physics, Chemistry, Mathematics, Computer Science',
    'PCMBZ': 'Physics, Chemistry, Mathematics, Biology, Zoology',
    'PCBZCS': 'Physics, Chemistry, Biology, Zoology, Computer Science',
    'NON_SCIENCE': 'Commerce, Economics, Accountancy, Business Studies'
  };
  
  if (streamDescriptions[payload.stream]) {
    profileParts.push(`I study ${streamDescriptions[payload.stream]}`);
  }
  
  // Add board information
  profileParts.push(`I am from ${payload.board} board`);
  
  // Add behavioral insights from q1-q15
  const highInterestAnswers = [];
  for (let i = 1; i <= 15; i++) {
    const answer = payload[`q${i}`];
    if (answer >= 4) {
      highInterestAnswers.push('strong interest in learning new technologies');
      break;
    }
  }
  
  if (highInterestAnswers.length > 0) {
    profileParts.push(highInterestAnswers[0]);
  }
  
  return profileParts.join('. ');
};

// @desc    Get ML prediction from Flask API
// @route   POST /api/ml/predict
// @access  Private
const predict = async (req, res) => {
  try {
    const requiredFields = [
      'board', 'stream', 'english', 'physics', 'chemistry', 'mathematics',
      'computer_science', 'biology', 'tamil_regional_language', 'economics',
      'accountancy', 'business_studies', 'history', 'commerce',
      'problem_solving', 'communication'
    ];

    for (let i = 1; i <= 15; i++) {
      requiredFields.push(`q${i}`);
    }

    const missingFields = requiredFields.filter(field => req.body[field] === undefined);
    if (missingFields.length > 0) {
      return res.status(400).json({ message: 'Missing required fields', missingFields });
    }

    const payload = {};

    if (typeof req.body.board !== 'string') {
      return res.status(400).json({ message: 'board must be a string' });
    }
    payload.board = req.body.board;

    if (typeof req.body.stream !== 'string') {
      return res.status(400).json({ message: 'stream must be a string' });
    }
    payload.stream = req.body.stream;

    const numericFields = [
      'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
      'biology', 'tamil_regional_language', 'economics', 'accountancy',
      'business_studies', 'history', 'commerce'
    ];

    for (const field of numericFields) {
      const value = Number(req.body[field]);
      if (isNaN(value) || value < 0 || value > 100) {
        return res.status(400).json({ message: `${field} must be a number between 0 and 100` });
      }
      payload[field] = value;
    }

    const skillFields = ['problem_solving', 'communication'];
    for (const field of skillFields) {
      const value = Number(req.body[field]);
      if (isNaN(value) || value < 1 || value > 5) {
        return res.status(400).json({ message: `${field} must be a number between 1 and 5` });
      }
      payload[field] = value;
    }

    for (let i = 1; i <= 15; i++) {
      const field = `q${i}`;
      const value = Number(req.body[field]);
      if (isNaN(value) || value < 1 || value > 5) {
        return res.status(400).json({ message: `${field} must be a number between 1 and 5` });
      }
      payload[field] = value;
    }

    const combinedResponse = await createPrediction(payload, req.user.id);
    res.json(combinedResponse);
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({ message: 'ML prediction service unavailable', error: 'Unable to connect to Flask API' });
    }

    console.error('ML Prediction Error:', error.message);
    res.status(500).json({ message: 'Prediction failed', error: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const predictions = await Prediction.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      predictions: predictions.map(p => ({
        id: p._id,
        topPrediction: p.topPrediction,
        prediction: p.prediction,
        createdAt: p.createdAt
      }))
    });
  } catch (error) {
    console.error('History Error:', error.message);
    res.status(500).json({ message: 'Failed to fetch prediction history', error: error.message });
  }
};

const predictFromUserProfile = async (user) => {
  const payload = buildRegistrationPayload(user);
  return await createPrediction(payload, user._id);
};

module.exports = {
  predict,
  getHistory,
  predictFromUserProfile,
};
