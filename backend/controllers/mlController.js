const axios = require('axios');
const Prediction = require('../models/Prediction');

const normalizeStream = (stream) => {
  switch (stream) {
    case 'Science':
      return 'PCMCS';
    case 'Biology':
    case 'Pure Science':
      return 'PCMBZ';
    case 'Business Maths':
    case 'Commerce':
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

  const scienceElective = scoreOrDefault(education.scienceElective ?? education.computerScience ?? education.computerApplications ?? education.biology)
  const biology = scoreOrDefault(education.biology ?? education.botany ?? education.zoology ?? education.scienceElective)
  const computer_science = scoreOrDefault(education.computerScience ?? education.computerApplications ?? education.scienceElective)
  const mathematics = scoreOrDefault(education.mathematics ?? education.businessMaths)
  const tamil_regional_language = scoreOrDefault(education.tamilOrElective ?? education.regionalLanguage ?? tenth.regionalLanguage)

  const skills = user.skills || []
  const interests = user.areasOfInterest || []

  const hasSkill = (term) => skills.some(s => s.toLowerCase().includes(term.toLowerCase()))
  const hasInterest = (term) => interests.some(i => i.toLowerCase().includes(term.toLowerCase()))

  const communication = (hasSkill('communication') || hasSkill('speaking')) ? 5 : 3
  const problem_solving = (hasSkill('problem solving') || hasSkill('logic') || hasSkill('mathematics')) ? 5 : 3

  const skillMapping = {
    q1: (hasSkill('leadership') || hasSkill('management')) ? 5 : 3,
    q2: (hasSkill('teamwork') || hasSkill('collaboration')) ? 5 : 3,
    q3: (hasSkill('critical thinking') || hasSkill('research')) ? 5 : 3,
    q4: (hasInterest('software') || hasInterest('coding') || hasInterest('programming')) ? 5 : 3,
    q5: (hasInterest('artificial intelligence') || hasInterest('machine learning') || hasInterest('data science')) ? 5 : 3,
    q6: (hasInterest('medicine') || hasInterest('surgery') || hasInterest('clinical') || hasInterest('healthcare')) ? 5 : 3,
    q7: (hasInterest('biotechnology') || hasInterest('genetics') || hasInterest('life sciences')) ? 5 : 3,
    q8: (hasInterest('business') || hasInterest('entrepreneurship') || hasInterest('marketing')) ? 5 : 3,
    q9: (hasInterest('finance') || hasInterest('accounting') || hasInterest('banking')) ? 5 : 3,
    q10: (hasInterest('economics') || hasInterest('policy') || hasInterest('governance')) ? 5 : 3,
    q11: (hasInterest('law') || hasInterest('legal') || hasInterest('judiciary')) ? 5 : 3,
    q12: (hasInterest('design') || hasInterest('journalism') || hasInterest('media')) ? 5 : 3,
    q13: (hasInterest('math') || hasInterest('quantitative') || hasInterest('statistics')) ? 5 : 3,
    q14: 4,
    q15: 4,
  }

  return {
    board: education.board || tenth.board || 'CBSE',
    stream: normalizeStream(education.stream || 'Science'),
    english: scoreOrDefault(education.english || tenth.english),
    physics: scoreOrDefault(education.physics),
    chemistry: scoreOrDefault(education.chemistry),
    mathematics,
    computer_science,
    biology,
    tamil_regional_language,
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

const generateCareerInsights = (courseName, studentStream, academicDetails = {}) => {
  const course = (courseName || '').toLowerCase();
  const stream = studentStream || 'General';

  const topSubjects = [];
  if (academicDetails.mathematics >= 75) topSubjects.push('Mathematics');
  if (academicDetails.physics >= 75) topSubjects.push('Physics');
  if (academicDetails.chemistry >= 75) topSubjects.push('Chemistry');
  if (academicDetails.computer_science >= 75) topSubjects.push('Computer Science');
  if (academicDetails.biology >= 75) topSubjects.push('Biology');
  if (academicDetails.accountancy >= 75) topSubjects.push('Accountancy');
  if (academicDetails.economics >= 75) topSubjects.push('Economics');
  if (academicDetails.commerce >= 75) topSubjects.push('Commerce');

  const subjectText = topSubjects.length > 0 ? topSubjects.join(', ') : 'academic performance';

  if (course.includes('computer') || course.includes('b.tech') || course.includes('software') || course.includes('information technology')) {
    return {
      whyChoose: 'Computer Science and Software Engineering offer top global demand, high entry-level compensation, and continuous technological innovation.',
      benefits: 'Versatile software skills, global remote work eligibility, fast-track engineering promotions, and high industry compensation.',
      futureScope: 'High expansion in Artificial Intelligence, Cloud Architecture, Cybersecurity, and Software Automation with over 25% annual job growth.',
      whySuggestedToYou: `Suggested because of your ${stream} background, strong analytical mindset, and impressive performance in ${subjectText}.`
    };
  }

  if (course.includes('data science') || course.includes('machine learning') || course.includes('ai') || course.includes('analytics')) {
    return {
      whyChoose: 'Data Science & AI power modern corporate intelligence. You will analyze complex datasets and deploy intelligent algorithms to guide global strategic decisions.',
      benefits: 'High strategic impact within companies, rapid career progression, premium salary benchmarks, and direct interaction with cutting-edge AI tools.',
      futureScope: 'Over 11 million new global openings projected in Data Analytics, ML Engineering, and Intelligent Automation by 2030.',
      whySuggestedToYou: `Recommended based on your strong quantitative score in ${subjectText} and logical problem-solving aptitude.`
    };
  }

  if (course.includes('bba') || course.includes('business') || course.includes('management') || course.includes('commerce')) {
    return {
      whyChoose: 'Business Administration equips you with strategic leadership, managerial acumen, corporate strategy, marketing, and entrepreneurship capabilities.',
      benefits: 'Executive mobility across all market sectors, strong corporate networking, versatile leadership skill set, and optimal preparation for an MBA.',
      futureScope: 'Expanding demand for Business Transformation Leads, Product Managers, Strategy Consultants, and Operations Directors.',
      whySuggestedToYou: `Suggested based on your ${stream} background, strong communication skills, and interest in business management.`
    };
  }

  if (course.includes('account') || course.includes('b.com') || course.includes('finance') || course.includes('business maths')) {
    return {
      whyChoose: 'Finance & Accounting forms the essential backbone of every startup, enterprise, and investment firm, delivering exceptional career stability.',
      benefits: 'Recession-proof career security, clear pathways to prestigious global credentials (CA, CFA, CPA), and lucrative financial consulting opportunities.',
      futureScope: 'High demand for Financial Analysts, Investment Bankers, Risk Managers, and FinTech Specialists amidst expanding global capital markets.',
      whySuggestedToYou: `Tailored for your mathematical proficiency, numerical accuracy, and background in ${stream}.`
    };
  }

  if (course.includes('medicine') || course.includes('mbbs') || course.includes('biology') || course.includes('biotech') || course.includes('zoology') || course.includes('botany')) {
    return {
      whyChoose: 'Healthcare & Biological Sciences offer a deeply fulfilling career directly advancing human health, medical innovation, and clinical research.',
      benefits: 'High societal prestige, lifelong career security across economic cycles, global practice mobility, and diverse clinical specializations.',
      futureScope: 'Booming growth in Genomic Medicine, Bio-Informatics, Medical Therapeutics, and Pharmaceutical Development.',
      whySuggestedToYou: `Suggested because of your Science (Biology / Pure Science) domain focus and strong marks in ${subjectText}.`
    };
  }

  if (course.includes('arts') || course.includes('economics') || course.includes('humanities')) {
    return {
      whyChoose: 'Humanities & Economics foster critical inquiry, economic policy formulation, strategic communication, and social synthesis.',
      benefits: 'Interdisciplinary flexibility, high relevance in policy-making, UX research, digital media strategy, and strategic advisory consultation.',
      futureScope: 'Rising demand for Economic Advisors, Policy Analysts, UX Researchers, and Strategic Communications Directors.',
      whySuggestedToYou: `Recommended based on your interest in economics, social analysis, and strong verbal/communication scores.`
    };
  }

  return {
    whyChoose: 'This pathway aligns with major industry growth and provides foundational domain expertise for long-term career success.',
    benefits: 'Comprehensive skill development, practical project work, versatile career avenues, and strong employer demand upon graduation.',
    futureScope: 'Consistent market demand with opportunities for advancement into senior specialist and managerial roles.',
    whySuggestedToYou: `Suggested based on your academic profile, stream preparation (${stream}), and skill assessment scores.`
  };
};

const isCourseEligibleForStream = (courseName, streamName, probability = 100) => {
  const course = (courseName || '').trim();
  const cLower = course.toLowerCase();
  const rawStream = (streamName || 'PCMCS').trim().toUpperCase();

  const streamMap = {
    'SCIENCE': 'PCMCS',
    'BIOLOGY': 'PCMBZ',
    'PURE SCIENCE': 'PCMBZ',
    'ARTS': 'NON_SCIENCE',
    'COMMERCE': 'NON_SCIENCE',
    'BUSINESS MATHS': 'NON_SCIENCE'
  };
  const stream = streamMap[rawStream] || rawStream;

  // 1. PCMCS
  if (stream === 'PCMCS') {
    const blocked = ['mbbs', 'bds', 'bams', 'bhms', 'nursing', 'pharmacy', 'pharm', 'agriculture', 'veterinary'];
    if (blocked.some(b => cLower.includes(b))) {
      return false;
    }
    return true;
  }

  // 2. PCMBZ
  if (stream === 'PCMBZ') {
    if ((cLower.includes('computer science') || cLower.includes('b.tech') || cLower.includes('b.e.')) && probability < 15) {
      return false;
    }
    return true;
  }

  // 3. PCBZCS
  if (stream === 'PCBZCS') {
    const blocked = ['mbbs', 'bds', 'bams', 'bhms'];
    if (blocked.some(b => cLower.includes(b))) {
      return false;
    }
    return true;
  }

  // 4. NON_SCIENCE
  if (stream === 'NON_SCIENCE') {
    const blocked = [
      'mbbs', 'bds', 'bams', 'bhms', 'nursing', 'pharmacy', 'pharm',
      'engineering', 'b.tech', 'b.e.', 'biotechnology', 'biotech',
      'b.sc. physics', 'b.sc. chemistry', 'b.sc. biology'
    ];
    if (blocked.some(b => cLower.includes(b))) {
      return false;
    }
    return true;
  }

  return true;
};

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

  // Filter raw ML predictions by stream eligibility rules
  const validPredictions = (rfResponse.data || []).filter(item =>
    isCourseEligibleForStream(item.course, payload.stream, item.probability)
  );

  // Fill remaining slots with stream-specific eligible courses if needed
  if (validPredictions.length < 3) {
    const rawStream = (payload.stream || 'PCMCS').trim().toUpperCase();
    const streamMap = {
      'SCIENCE': 'PCMCS',
      'BIOLOGY': 'PCMBZ',
      'PURE SCIENCE': 'PCMBZ',
      'ARTS': 'NON_SCIENCE',
      'COMMERCE': 'NON_SCIENCE',
      'BUSINESS MATHS': 'NON_SCIENCE'
    };
    const stream = streamMap[rawStream] || rawStream;

    let fallbacks = [];
    if (stream === 'NON_SCIENCE') {
      fallbacks = [
        { course: 'BBA — Business Administration', probability: 85 },
        { course: 'B.Com — Accounting & Finance', probability: 80 },
        { course: 'B.A. — Economics & Public Policy', probability: 75 },
        { course: 'BA LLB — Integrated Law', probability: 70 },
      ];
    } else if (stream === 'PCMBZ') {
      fallbacks = [
        { course: 'MBBS — Medicine', probability: 92 },
        { course: 'B.Sc. Nursing', probability: 86 },
        { course: 'B.Tech — Biotechnology', probability: 80 },
        { course: 'B.Pharm — Pharmacy', probability: 76 },
      ];
    } else if (stream === 'PCBZCS') {
      fallbacks = [
        { course: 'B.Tech — Biotechnology', probability: 88 },
        { course: 'B.Sc. — Bioinformatics', probability: 84 },
        { course: 'B.Sc. — Data Science & AI', probability: 80 },
        { course: 'B.Sc. Nursing', probability: 76 },
      ];
    } else {
      fallbacks = [
        { course: 'B.Tech / B.E. — Computer Science & IT', probability: 94 },
        { course: 'B.Sc. — Data Science & Artificial Intelligence', probability: 88 },
        { course: 'BCA — Computer Applications', probability: 82 },
        { course: 'B.Tech — Electronics & Communication', probability: 76 },
      ];
    }

    for (const fb of fallbacks) {
      if (!validPredictions.some(p => p.course.toLowerCase() === fb.course.toLowerCase())) {
        validPredictions.push(fb);
      }
      if (validPredictions.length >= 3) break;
    }
  }

  const rawTop3 = validPredictions.slice(0, 3);
  const topPrediction = rawTop3[0] || null;

  // Build Top 3 Suggestions with complete rich insights
  const top3Suggestions = rawTop3.map((item, idx) => {
    const insights = generateCareerInsights(item.course, payload.stream, payload);
    return {
      rank: idx + 1,
      course: item.course,
      probability: item.probability,
      matchScore: `${item.probability}% Match`,
      whyChoose: insights.whyChoose,
      benefits: insights.benefits,
      futureScope: insights.futureScope,
      whySuggestedToYou: insights.whySuggestedToYou
    };
  });

  const combinedResponse = {
    prediction: topPrediction ? topPrediction.course : null,
    confidence: topPrediction ? topPrediction.probability : 0,
    top3Suggestions,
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
    top3Suggestions,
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

  // Sync User document with latest academic details & assessment status in MongoDB
  try {
    const User = require('../models/User');
    const userToUpdate = await User.findById(userId);
    if (userToUpdate) {
      const marks = [
        Number(payload.english || 0),
        Number(payload.physics || 0),
        Number(payload.chemistry || 0),
        Number(payload.mathematics || 0),
        Number(payload.computer_science || 0),
        Number(payload.biology || 0),
        Number(payload.economics || 0),
        Number(payload.accountancy || 0),
        Number(payload.history || 0),
        Number(payload.commerce || 0),
        Number(payload.tamil_regional_language || 0),
      ].filter(m => m > 0);

      const avgPercent = marks.length > 0 ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : 85;

      userToUpdate.education12th = {
        board: payload.board || userToUpdate.education12th?.board || 'State Board',
        stream: payload.stream || userToUpdate.education12th?.stream || 'Science',
        schoolName: userToUpdate.education12th?.schoolName || 'Higher Secondary School',
        overallPercentage: userToUpdate.education12th?.overallPercentage || avgPercent,
        englishMark: Number(payload.english) || 0,
        physicsMark: Number(payload.physics) || 0,
        chemistryMark: Number(payload.chemistry) || 0,
        mathsMark: Number(payload.mathematics) || 0,
        computerScienceMark: Number(payload.computer_science) || 0,
        biologyMark: Number(payload.biology) || 0,
        economicsMark: Number(payload.economics) || 0,
        accountancyMark: Number(payload.accountancy) || 0,
        commerceMark: Number(payload.commerce) || 0,
        historyMark: Number(payload.history) || 0,
        regionalLanguageMark: Number(payload.tamil_regional_language) || 0,
      };
      userToUpdate.assessmentStatus = 'completed';
      userToUpdate.assessmentScore = topPrediction ? topPrediction.probability : 85;
      await userToUpdate.save();
    }
  } catch (userSaveErr) {
    console.warn('Could not update User document with assessment academic details:', userSaveErr.message);
  }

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
