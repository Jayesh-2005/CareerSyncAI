const Assessment = require('../models/Assessment');
const User = require('../models/User');
const { generateQuestions, calculateScore } = require('../services/questionGenerator');

// @desc    Generate assessment questions
// @route   POST /api/assessment/generate
// @access  Private
const generateAssessment = async (req, res) => {
  try {
    const { careerInterests } = req.body;
    const userId = req.user.id;

    // Get user's career interests if not provided
    let interests = careerInterests;
    if (!interests || interests.length === 0) {
      const user = await User.findById(userId);
      interests = user.careerInterests || [];
    }

    // Generate 10 questions based on interests
    const questions = generateQuestions(interests, 10);

    // Create new assessment
    const assessment = await Assessment.create({
      userId,
      careerInterests: interests,
      questions,
      totalQuestions: questions.length,
      status: 'in_progress',
    });

    res.json({
      success: true,
      assessment: {
        id: assessment._id,
        questions: assessment.questions,
        totalQuestions: assessment.totalQuestions,
        careerInterests: assessment.careerInterests,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assessment by ID
// @route   GET /api/assessment/:id
// @access  Private
const getAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);

    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    // Check if user owns this assessment
    if (assessment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this assessment' });
    }

    res.json({
      success: true,
      assessment: {
        id: assessment._id,
        questions: assessment.questions,
        answers: assessment.answers,
        score: assessment.score,
        totalQuestions: assessment.totalQuestions,
        percentage: assessment.percentage,
        status: assessment.status,
        careerInterests: assessment.careerInterests,
        startedAt: assessment.startedAt,
        completedAt: assessment.completedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Save assessment answers
// @route   PUT /api/assessment/:id/answers
// @access  Private
const saveAnswers = async (req, res) => {
  try {
    const { answers } = req.body;
    const assessment = await Assessment.findById(req.params.id);

    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    // Check if user owns this assessment
    if (assessment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this assessment' });
    }

    // Check if assessment is already completed
    if (assessment.status === 'completed') {
      return res.status(400).json({ message: 'Assessment already completed' });
    }

    // Validate answers
    const validatedAnswers = answers.map(answer => {
      const question = assessment.questions.find(q => q.id === answer.questionId);
      if (!question) {
        throw new Error(`Question ${answer.questionId} not found`);
      }
      return {
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        isCorrect: question.correctAnswer === answer.selectedOption,
      };
    });

    // Update assessment with answers
    assessment.answers = validatedAnswers;

    await assessment.save();

    res.json({
      success: true,
      message: 'Answers saved successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit assessment
// @route   POST /api/assessment/:id/submit
// @access  Private
const submitAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);

    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    // Check if user owns this assessment
    if (assessment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this assessment' });
    }

    // Check if assessment is already completed
    if (assessment.status === 'completed') {
      return res.status(400).json({ message: 'Assessment already completed' });
    }

    // Check if all questions are answered
    if (assessment.answers.length < assessment.questions.length) {
      return res.status(400).json({ message: 'Please answer all questions before submitting' });
    }

    // Calculate score
    const scoreData = calculateScore(assessment.questions, assessment.answers);

    // Update assessment
    assessment.score = scoreData.score;
    assessment.percentage = scoreData.percentage;
    assessment.status = 'completed';
    assessment.completedAt = Date.now();

    await assessment.save();

    // Update user's assessment progress
    await User.findByIdAndUpdate(req.user.id, {
      assessmentProgress: 100,
      assessmentStatus: 'completed',
      assessmentScore: scoreData.percentage,
    });

    res.json({
      success: true,
      message: 'Assessment submitted successfully',
      result: {
        score: scoreData.score,
        totalQuestions: scoreData.totalQuestions,
        percentage: scoreData.percentage,
        answers: assessment.answers,
        completedAt: assessment.completedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's assessment history
// @route   GET /api/assessment/history
// @access  Private
const getAssessmentHistory = async (req, res) => {
  try {
    const assessments = await Assessment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      assessments: assessments.map(a => ({
        id: a._id,
        score: a.score,
        totalQuestions: a.totalQuestions,
        percentage: a.percentage,
        status: a.status,
        careerInterests: a.careerInterests,
        startedAt: a.startedAt,
        completedAt: a.completedAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get latest in-progress assessment
// @route   GET /api/assessment/current
// @access  Private
const getCurrentAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findOne({
      userId: req.user.id,
      status: 'in_progress',
    }).sort({ createdAt: -1 });

    if (!assessment) {
      return res.json({
        success: true,
        assessment: null,
      });
    }

    res.json({
      success: true,
      assessment: {
        id: assessment._id,
        questions: assessment.questions,
        answers: assessment.answers,
        totalQuestions: assessment.totalQuestions,
        careerInterests: assessment.careerInterests,
        startedAt: assessment.startedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateAssessment,
  getAssessment,
  saveAnswers,
  submitAssessment,
  getAssessmentHistory,
  getCurrentAssessment,
};
