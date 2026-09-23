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

  const subjects = [
    'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
    'biology', 'tamil_regional_language', 'economics', 'accountancy',
    'business_studies', 'history', 'commerce'
  ];
  const subject_availability = {};
  for (const subj of subjects) {
    let hasSubj = false;
    if (subj === 'mathematics') {
      hasSubj = education.mathematics !== undefined || education.businessMaths !== undefined;
    } else if (subj === 'computer_science') {
      hasSubj = education.computerScience !== undefined || education.computerApplications !== undefined;
    } else if (subj === 'biology') {
      hasSubj = education.biology !== undefined || education.botany !== undefined || education.zoology !== undefined;
    } else if (subj === 'tamil_regional_language') {
      hasSubj = education.regionalLanguage !== undefined || education.tamilOrElective !== undefined || tenth.regionalLanguage !== undefined;
    } else if (subj === 'english') {
      hasSubj = education.english !== undefined || tenth.english !== undefined;
    } else if (subj === 'business_studies') {
      hasSubj = education.businessStudies !== undefined;
    } else {
      hasSubj = education[subj] !== undefined;
    }
    subject_availability[subj] = hasSubj ? 'STUDIED_NONZERO' : 'NOT_STUDIED';
  }

  let biology_original_subject = 'Biology';
  if ((education.botany > 0 || education.zoology > 0) && !education.biology) {
    if (education.botany > 0) {
      biology_original_subject = 'Botany';
    } else {
      biology_original_subject = 'Zoology';
    }
  }

  const eligibility_metadata = {
    biology_original_subject,
    biology_equivalence_status: (education.botany > 0 || education.zoology > 0) ? 'UNKNOWN' : 'KNOWN',
    subject_availability,
    mode: 'normal',
    final_dataset_status: 'CONFIRMED_TARGET'
  };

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
    programming_knowledge: computer_science,
    mathematics_knowledge: mathematics,
    physics_knowledge: physics,
    chemistry_knowledge: chemistry,
    biology_knowledge: biology,
    accountancy_knowledge: scoreOrDefault(education.accountancy),
    economics_knowledge: scoreOrDefault(education.economics),
    business_studies_knowledge: scoreOrDefault(education.businessStudies),
    history_knowledge: scoreOrDefault(education.history),
    political_science_knowledge: scoreOrDefault(education.history),
    geography_knowledge: scoreOrDefault(education.history),
    reasoning_knowledge: 75,
    eligibility_metadata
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

const createPrediction = async (payload, userId, assessmentId = null, modelType = 'production') => {
  const FLASK_URL = modelType === 'candidate'
    ? (process.env.FLASK_URL?.replace('/predict', '/predict_candidate') || 'http://localhost:5003/predict_candidate')
    : (process.env.FLASK_URL || 'http://localhost:5003/predict');
  const TRANSFORMER_URL = process.env.FLASK_URL?.replace('/predict', '/transformer/recommend') || 'http://localhost:5003/transformer/recommend';

  const studentProfile = generateStudentProfile(payload);
  payload.student_profile = studentProfile;

  const rfResponse = await axios.post(FLASK_URL, payload, {
    timeout: 120000,
    headers: { 'Content-Type': 'application/json' }
  });

  let transformerRecommendations = [];

  try {
    const transformerResponse = await axios.post(TRANSFORMER_URL, {
      student_profile: studentProfile,
      top_k: 5
    }, {
      timeout: 120000,
      headers: { 'Content-Type': 'application/json' }
    });

    if (transformerResponse.data.success) {
      transformerRecommendations = transformerResponse.data.recommendations;
    }
  } catch (transformerError) {
    console.warn('Transformer recommendation failed:', transformerError.message);
  }

  // Check if safety filter flagged the request in ML service
  // A true safety block occurs when the ML service returns an empty list, or an error status with no valid course prediction.
  const firstItem = rfResponse.data && rfResponse.data[0];
  const isSafetyErrorStatus = firstItem && ['INELIGIBLE', 'UNSUPPORTED_PROFILE', 'INSUFFICIENT_PROFILE', 'ELIGIBILITY_UNRESOLVED'].includes(firstItem.status);
  const hasSafetyFlag = Boolean(!firstItem || !firstItem.course || (isSafetyErrorStatus && !firstItem.course));

  let validPredictions = rfResponse.data || [];
  if (!hasSafetyFlag) {
    const eligibleList = validPredictions.filter(item =>
      item.course && isCourseEligibleForStream(item.course, payload.stream, item.probability)
    );
    if (eligibleList.length > 0) {
      validPredictions = eligibleList;
    }
  }

  const rawTop3 = hasSafetyFlag ? [] : validPredictions.slice(0, 3);
  const topPrediction = rawTop3[0] || null;

  // Build Top 3 Suggestions with complete rich insights and transparent hybrid scoring
  const top3Suggestions = rawTop3.map((item, idx) => {
    const insights = generateCareerInsights(item.course, payload.stream, payload);
    return {
      rank: idx + 1,
      course: item.course,
      career: item.career || item.course,
      probability: item.probability,
      matchScore: `${item.probability}% Match`,
      rf_probability: item.rf_probability !== undefined ? item.rf_probability : null,
      calibrated_rf: item.calibrated_rf !== undefined ? item.calibrated_rf : null,
      semantic_similarity: item.semantic_similarity !== undefined ? item.semantic_similarity : null,
      domain_accuracy: item.domain_accuracy !== undefined ? item.domain_accuracy : null,
      domain_delta: item.domain_delta !== undefined ? item.domain_delta : null,
      hybrid_score: item.hybrid_score !== undefined ? item.hybrid_score : null,
      eligible: item.eligible !== undefined ? item.eligible : true,
      whyChoose: insights.whyChoose,
      benefits: insights.benefits,
      futureScope: insights.futureScope,
      whySuggestedToYou: insights.whySuggestedToYou
    };
  });

  const combinedResponse = {
    prediction: (topPrediction && !hasSafetyFlag) ? topPrediction.course : null,
    confidence: (topPrediction && !hasSafetyFlag) ? topPrediction.probability : 0,
    top3Suggestions,
    topRecommendations: transformerRecommendations.map(rec => ({
      career: rec.career,
      score: rec.score,
      description: rec.description,
      skills: rec.skills
    })),
    allPredictions: rfResponse.data,
    status: hasSafetyFlag ? (firstItem?.status || 'UNSUPPORTED_PROFILE') : 'ELIGIBLE',
    eligibility_status: hasSafetyFlag ? (firstItem?.eligibility_status || 'INELIGIBLE') : 'ELIGIBLE',
    safety_filtered: hasSafetyFlag,
    safety_reason: hasSafetyFlag ? (firstItem?.safety_reason || 'Academic alignment restriction.') : null
  };

  const predictionData = {
    userId,
    prediction: rfResponse.data,
    topPrediction: (topPrediction && topPrediction.course && !hasSafetyFlag) ? {
      course: topPrediction.course,
      probability: topPrediction.probability
    } : undefined,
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
    assessmentAnswers: {
      knowledgeScores: {
        programming_knowledge: payload.programming_knowledge,
        mathematics_knowledge: payload.mathematics_knowledge,
        physics_knowledge: payload.physics_knowledge,
        chemistry_knowledge: payload.chemistry_knowledge,
        biology_knowledge: payload.biology_knowledge,
        accountancy_knowledge: payload.accountancy_knowledge,
        economics_knowledge: payload.economics_knowledge,
        business_studies_knowledge: payload.business_studies_knowledge,
        history_knowledge: payload.history_knowledge,
        political_science_knowledge: payload.political_science_knowledge,
        geography_knowledge: payload.geography_knowledge,
        reasoning_knowledge: payload.reasoning_knowledge
      }
    }
  };

  if (payload.q1 !== undefined) {
    for (let i = 1; i <= 15; i++) {
      predictionData.assessmentAnswers[`q${i}`] = payload[`q${i}`];
    }
  }

  if (assessmentId) {
    try {
      const Assessment = require('../models/Assessment');
      const assessment = await Assessment.findById(assessmentId);
      if (assessment) {
        const { calculateScore } = require('../services/questionGenerator');
        const scoreData = calculateScore(assessment.questions, assessment.answers);
        predictionData.assessmentAnswers = {
          ...predictionData.assessmentAnswers,
          assessmentId,
          score: scoreData.score,
          percentage: scoreData.percentage,
          subjectScores: scoreData.subjectScores
        };
      }
    } catch (err) {
      console.error("Failed to load/score assessment for prediction:", err);
    }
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

      const existing12th = userToUpdate.education12th || {};
      userToUpdate.education12th = {
        board: payload.board || existing12th.board || 'Not Specified',
        stream: payload.stream || existing12th.stream || 'Not Specified',
        schoolName: existing12th.schoolName || 'Not Specified',
        overallPercentage: existing12th.overallPercentage || avgPercent,
        english: Number(payload.english) || existing12th.english || 0,
        englishMark: Number(payload.english) || existing12th.englishMark || 0,
        physics: Number(payload.physics) || existing12th.physics || 0,
        physicsMark: Number(payload.physics) || existing12th.physicsMark || 0,
        chemistry: Number(payload.chemistry) || existing12th.chemistry || 0,
        chemistryMark: Number(payload.chemistry) || existing12th.chemistryMark || 0,
        mathematics: Number(payload.mathematics) || existing12th.mathematics || 0,
        mathsMark: Number(payload.mathematics) || existing12th.mathsMark || 0,
        computerScience: Number(payload.computer_science) || existing12th.computerScience || 0,
        computerScienceMark: Number(payload.computer_science) || existing12th.computerScienceMark || 0,
        biology: Number(payload.biology) || existing12th.biology || 0,
        biologyMark: Number(payload.biology) || existing12th.biologyMark || 0,
        economics: Number(payload.economics) || existing12th.economics || 0,
        economicsMark: Number(payload.economics) || existing12th.economicsMark || 0,
        accountancy: Number(payload.accountancy) || existing12th.accountancy || 0,
        accountancyMark: Number(payload.accountancy) || existing12th.accountancyMark || 0,
        commerce: Number(payload.commerce) || existing12th.commerce || 0,
        commerceMark: Number(payload.commerce) || existing12th.commerceMark || 0,
        history: Number(payload.history) || existing12th.history || 0,
        historyMark: Number(payload.history) || existing12th.historyMark || 0,
        regionalLanguage: Number(payload.tamil_regional_language) || existing12th.regionalLanguage || 0,
        regionalLanguageMark: Number(payload.tamil_regional_language) || existing12th.regionalLanguageMark || 0,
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
  
  // 1. Add academic performance (12th Marks)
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
  
  // 2. Add skills
  const skills = [];
  if (payload.problem_solving >= 4) skills.push('problem solving');
  if (payload.communication >= 4) skills.push('communication');
  if (skills.length > 0) {
    profileParts.push(`I have strong ${skills.join(' and ')} skills`);
  }
  
  // 3. Add stream information
  const streamDescriptions = {
    'PCMCS': 'Physics, Chemistry, Mathematics, Computer Science',
    'PCMBZ': 'Physics, Chemistry, Mathematics, Biology, Zoology',
    'PCBZCS': 'Physics, Chemistry, Biology, Zoology, Computer Science',
    'NON_SCIENCE': 'Commerce, Economics, Accountancy, Business Studies'
  };
  
  if (streamDescriptions[payload.stream]) {
    profileParts.push(`I study ${streamDescriptions[payload.stream]}`);
  }
  
  // 4. Add board information
  if (payload.board) {
    profileParts.push(`I am from ${payload.board} board`);
  }

  // 5. Add assessment performance level
  let pct = payload.scorePercentage !== undefined ? Number(payload.scorePercentage) : undefined;
  if (pct === undefined && payload.assessmentScore !== undefined) {
    pct = Math.round((Number(payload.assessmentScore) / 15) * 100);
  }

  if (pct !== undefined && !isNaN(pct)) {
    if (pct >= 80) {
      profileParts.push(`I achieved a high score of ${pct}% on my career aptitude assessment demonstrating advanced readiness`);
    } else if (pct >= 50) {
      profileParts.push(`I scored ${pct}% on my career aptitude assessment showing intermediate readiness`);
    } else {
      profileParts.push(`I scored ${pct}% on my career aptitude assessment indicating foundational readiness`);
    }
  }

  // 6. Add demonstrated domain knowledge competencies (from assessment answers)
  const domainCompetencies = [
    { key: 'programming_knowledge', name: 'computer programming and computational logic' },
    { key: 'mathematics_knowledge', name: 'mathematical problem solving and quantitative reasoning' },
    { key: 'reasoning_knowledge', name: 'logical reasoning and analytical problem solving' },
    { key: 'physics_knowledge', name: 'physics and physical science concepts' },
    { key: 'chemistry_knowledge', name: 'chemical sciences and laboratory analysis' },
    { key: 'biology_knowledge', name: 'biological sciences and life science diagnostics' },
    { key: 'accountancy_knowledge', name: 'financial accounting and numerical auditing' },
    { key: 'economics_knowledge', name: 'economic analysis and market dynamics' },
    { key: 'business_studies_knowledge', name: 'business management and organizational strategy' },
    { key: 'history_knowledge', name: 'historical analysis and social sciences' },
    { key: 'political_science_knowledge', name: 'political science and public policy' },
    { key: 'geography_knowledge', name: 'geography and environmental systems' }
  ];

  const demonstratedStrengths = domainCompetencies
    .filter(d => payload[d.key] !== undefined && Number(payload[d.key]) >= 70)
    .map(d => d.name);

  if (demonstratedStrengths.length > 0) {
    profileParts.push(`My assessment demonstrated strong aptitude in ${demonstratedStrengths.join(', ')}`);
  } else if (pct !== undefined && pct < 40) {
    const developingAreas = domainCompetencies
      .filter(d => payload[d.key] !== undefined && Number(payload[d.key]) <= 30 && Number(payload[d.key]) >= 0)
      .map(d => d.name);
    if (developingAreas.length > 0) {
      profileParts.push(`My assessment showed developing proficiency in ${developingAreas.slice(0, 3).join(', ')}`);
    }
  }

  // 7. Add behavioral question insights (q1-q15) if available
  const questionInterests = {
    q1: 'leadership and team project coordination',
    q2: 'collaborative teamwork',
    q3: 'independent algorithmic puzzle solving',
    q4: 'software development and building applications',
    q5: 'mathematical proofs and quantitative modeling',
    q6: 'biological systems and clinical healthcare',
    q7: 'experimental laboratory research',
    q8: 'financial analysis and investments',
    q9: 'entrepreneurship and commercial enterprise',
    q10: 'public policy and economics',
    q11: 'legal reasoning and justice',
    q12: 'creative digital media and design',
    q13: 'handling open-ended research problems',
    q14: 'academic specialization and research',
    q15: 'structured corporate strategy'
  };

  const activeInterests = [];
  for (let i = 1; i <= 15; i++) {
    const ans = payload[`q${i}`];
    if (ans !== undefined && Number(ans) >= 4 && questionInterests[`q${i}`]) {
      activeInterests.push(questionInterests[`q${i}`]);
    }
  }

  if (activeInterests.length > 0) {
    profileParts.push(`I have strong interests in ${activeInterests.slice(0, 4).join(', ')}`);
  }

  return profileParts.join('. ');
};

// @desc    Get ML prediction from Flask API
// @route   POST /api/ml/predict
// @access  Private
const predict = async (req, res) => {
  try {
    const isCandidate = (req.query && req.query.modelType === 'candidate') || (req.body && req.body.modelType === 'candidate');

    const requiredFields = [
      'board', 'stream', 'english', 'physics', 'chemistry', 'mathematics',
      'computer_science', 'biology', 'tamil_regional_language', 'economics',
      'accountancy', 'business_studies', 'history', 'commerce',
      'problem_solving', 'communication'
    ];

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

    let subjectScores = req.body.subjectScores && typeof req.body.subjectScores === 'object' ? { ...req.body.subjectScores } : {};
    let assessmentScoreVal = req.body.assessmentScore !== undefined ? Number(req.body.assessmentScore) : undefined;
    let scorePercentageVal = req.body.scorePercentage !== undefined ? Number(req.body.scorePercentage) : undefined;

    if (req.body.assessmentId) {
      const Assessment = require('../models/Assessment');
      const assessment = await Assessment.findById(req.body.assessmentId);
      if (assessment) {
        const { calculateScore } = require('../services/questionGenerator');
        const scoreData = calculateScore(assessment.questions, assessment.answers);
        subjectScores = { ...(scoreData.subjectScores || {}), ...subjectScores };
        if (assessmentScoreVal === undefined && scoreData.score !== undefined) {
          assessmentScoreVal = scoreData.score;
        }
        if (scorePercentageVal === undefined && scoreData.percentage !== undefined) {
          scorePercentageVal = scoreData.percentage;
        }
      }
    }

    payload.assessmentScore = assessmentScoreVal;
    payload.scorePercentage = scorePercentageVal;

    const mapScore = (subjKey, defaultVal = 0) => {
      const score = subjectScores[subjKey];
      if (score !== undefined) {
        return Math.round(score * 100);
      }
      let actualField = subjKey.toLowerCase().replace(/ /g, '_') + '_knowledge';
      if (subjKey === 'Computer Science') actualField = 'programming_knowledge';
      if (subjKey === 'Logical Reasoning') actualField = 'reasoning_knowledge';
      if (subjKey === 'Business Studies') actualField = 'business_studies_knowledge';
      if (subjKey === 'Political Science') actualField = 'political_science_knowledge';
      
      const val = req.body[actualField];
      if (val !== undefined) return Number(val);
      
      if (subjKey === 'Computer Science') return payload.computer_science;
      if (subjKey === 'Mathematics') return payload.mathematics;
      if (subjKey === 'Physics') return payload.physics;
      if (subjKey === 'Chemistry') return payload.chemistry;
      if (subjKey === 'Biology') return payload.biology;
      if (subjKey === 'Accountancy') return payload.accountancy;
      if (subjKey === 'Economics') return payload.economics;
      if (subjKey === 'Business Studies') return payload.business_studies;
      if (subjKey === 'History') return payload.history;
      if (subjKey === 'Political Science') return payload.history;
      if (subjKey === 'Geography') return payload.history;
      if (subjKey === 'Logical Reasoning') return 75;
      
      return defaultVal;
    };

    payload.programming_knowledge = mapScore('Computer Science', 0);
    payload.mathematics_knowledge = mapScore('Mathematics', 0);
    payload.physics_knowledge = mapScore('Physics', 0);
    payload.chemistry_knowledge = mapScore('Chemistry', 0);
    payload.biology_knowledge = mapScore('Biology', 0);
    payload.accountancy_knowledge = mapScore('Accountancy', 0);
    payload.economics_knowledge = mapScore('Economics', 0);
    payload.business_studies_knowledge = mapScore('Business Studies', 0);
    payload.history_knowledge = mapScore('History', 0);
    payload.political_science_knowledge = mapScore('Political Science', 0);
    payload.geography_knowledge = mapScore('Geography', 0);
    payload.reasoning_knowledge = mapScore('Logical Reasoning', 75);

    for (let i = 1; i <= 15; i++) {
      if (req.body[`q${i}`] !== undefined) {
        payload[`q${i}`] = Number(req.body[`q${i}`]);
      }
    }

    if (req.body.eligibility_metadata) {
      payload.eligibility_metadata = req.body.eligibility_metadata;
    }

    if (subjectScores && Object.keys(subjectScores).length > 0) {
      payload.subjectScores = subjectScores;
    }

    const combinedResponse = await createPrediction(
      payload, 
      req.user.id, 
      req.body.assessmentId, 
      isCandidate ? 'candidate' : 'production'
    );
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
