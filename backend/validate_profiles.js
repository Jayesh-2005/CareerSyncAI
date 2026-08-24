const mongoose = require('mongoose');
const User = require('./models/User');
const Assessment = require('./models/Assessment');
const Prediction = require('./models/Prediction');
const { generateQuestions, calculateScore } = require('./services/questionGenerator');
const { predictFromUserProfile } = require('./controllers/mlController');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/careersync';

async function runValidation() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB.");

  // Clean up previous test users and collections if needed, but we will just target 'val_user_...'
  const profiles = [
    {
      name: 'val_user_pcmcs',
      stream: 'PCMCS',
      education12th: {
        board: 'CBSE',
        stream: 'Science',
        english: 85,
        physics: 90,
        chemistry: 88,
        mathematics: 95,
        computer_science: 92
      },
      skills: ['programming', 'logic', 'problem solving']
    },
    {
      name: 'val_user_pcmb',
      stream: 'PCMB',
      education12th: {
        board: 'CBSE',
        stream: 'Science',
        english: 82,
        physics: 85,
        chemistry: 87,
        mathematics: 90,
        biology: 91
      },
      skills: ['critical thinking', 'research']
    },
    {
      name: 'val_user_pcb',
      stream: 'PCB',
      education12th: {
        board: 'CBSE',
        stream: 'Science',
        english: 80,
        physics: 82,
        chemistry: 85,
        biology: 88
      },
      skills: ['biology', 'research']
    },
    {
      name: 'val_user_commerce',
      stream: 'Commerce',
      education12th: {
        board: 'CBSE',
        stream: 'Commerce',
        english: 78,
        accountancy: 88,
        economics: 85,
        business_studies: 90,
        mathematics: 75
      },
      skills: ['accounting', 'finance']
    },
    {
      name: 'val_user_arts',
      stream: 'Arts',
      education12th: {
        board: 'CBSE',
        stream: 'Arts',
        english: 88,
        history: 85,
        political_science: 90,
        geography: 82,
        economics: 80
      },
      skills: ['writing', 'communication']
    },
    {
      name: 'val_user_non_science_safety',
      stream: 'NON_SCIENCE_SAFETY',
      education12th: {
        board: 'CBSE',
        stream: 'Arts',
        english: 75,
        history: 80,
        political_science: 78,
        geography: 72
      },
      skills: ['speaking', 'art']
    }
  ];

  console.log("\n=================== START PROFILE VALIDATION ===================\n");

  for (const prof of profiles) {
    console.log(`\nProcessing Profile: ${prof.name} (Stream: ${prof.stream})`);
    
    // Find or create user
    let user = await User.findOne({ email: `${prof.name}@test.com` });
    if (user) {
      await User.deleteOne({ _id: user._id });
    }
    
    user = await User.create({
      name: prof.name,
      email: `${prof.name}@test.com`,
      password: 'password123',
      role: 'student',
      education12th: prof.education12th,
      skills: prof.skills
    });

    const streamVal = user.education12th?.stream || 'Science';
    const edu = user.education12th || {};
    const subjects = Object.keys(edu).filter(k => 
      !['stream', 'schoolName', 'medium', 'overallPercentage', '_id'].includes(k) &&
      edu[k] !== undefined && edu[k] > 0
    );

    // 1. Generate questions
    const qRaw = generateQuestions(prof.stream, subjects, 15, 12345);
    const qIds = qRaw.map(q => q.question_id);
    const subjectsRepresented = [...new Set(qRaw.map(q => q.subject))];
    
    const easyCount = qRaw.filter(q => q.difficulty === 'easy').length;
    const mediumCount = qRaw.filter(q => q.difficulty === 'medium').length;
    const hardCount = qRaw.filter(q => q.difficulty === 'hard').length;
    const diffDist = `Easy: ${easyCount}, Medium: ${mediumCount}, Hard: ${hardCount}`;

    // Map questions to client format
    const questions = qRaw.map(q => ({
      id: q.question_id,
      question: q.question,
      category: q.subject,
      options: q.options,
      subject: q.subject,
      topic: q.topic,
      difficulty: q.difficulty
    }));

    // Create assessment in DB
    const assessment = await Assessment.create({
      userId: user._id,
      questions,
      totalQuestions: questions.length,
      status: 'in_progress',
    });

    // 2. Score submission (simulate correct answers for all 15)
    // Reload full questions with answers
    const rawBank = JSON.parse(fs.readFileSync(path.join(__dirname, '../ml/question_bank.json'), 'utf8')).questions;
    const answers = qRaw.map(q => {
      const fullQ = rawBank.find(item => item.question_id === q.question_id);
      return {
        questionId: q.question_id,
        selectedAnswer: fullQ.correct_answer
      };
    });

    const scoreData = calculateScore(questions, answers);
    
    assessment.answers = answers.map(a => ({
      questionId: a.questionId,
      selectedAnswer: a.selectedAnswer,
      isCorrect: true
    }));
    assessment.score = scoreData.score;
    assessment.percentage = scoreData.percentage;
    assessment.status = 'completed';
    assessment.completedAt = Date.now();
    await assessment.save();

    // 3. Predict career recommendation
    let apiStatus = 'SUCCESS';
    let safetyStatus = 'ELIGIBLE';
    let predictionCourse = 'N/A';

    try {
      // Mock Express payload mimicking frontend submission
      const subject_availability = {};
      const subjectsList = [
        'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
        'biology', 'tamil_regional_language', 'economics', 'accountancy',
        'business_studies', 'history', 'commerce'
      ];
      for (const s of subjectsList) {
        subject_availability[s] = edu[s] ? 'STUDIED_NONZERO' : 'NOT_STUDIED';
      }

      const eligibility_metadata = {
        biology_original_subject: 'Biology',
        biology_equivalence_status: 'KNOWN',
        subject_availability,
        mode: 'normal',
        final_dataset_status: 'CONFIRMED_TARGET'
      };

      const payload = {
        board: edu.board || 'CBSE',
        stream: prof.stream,
        english: edu.english || 0,
        physics: edu.physics || 0,
        chemistry: edu.chemistry || 0,
        mathematics: edu.mathematics || 0,
        computer_science: edu.computer_science || 0,
        biology: edu.biology || 0,
        tamil_regional_language: edu.tamil_regional_language || 0,
        economics: edu.economics || 0,
        accountancy: edu.accountancy || 0,
        business_studies: edu.business_studies || 0,
        history: edu.history || 0,
        commerce: edu.commerce || 0,
        problem_solving: 5,
        communication: 5,
        q1: 3, q2: 3, q3: 3, q4: 3, q5: 3,
        q6: 3, q7: 3, q8: 3, q9: 3, q10: 3,
        q11: 3, q12: 3, q13: 3, q14: 3, q15: 3,
        eligibility_metadata,
        assessmentId: assessment._id
      };

      // Call controller prediction logic
      const result = await predictFromUserProfile(user);
      
      if (result.safety_filtered || result.status === 'UNSUPPORTED_PROFILE') {
        safetyStatus = result.status || 'UNSUPPORTED_PROFILE';
        predictionCourse = 'Evaluation Bypassed (Safety Gate Enforced)';
      } else {
        predictionCourse = result.prediction;
      }
    } catch (err) {
      apiStatus = 'FAILED';
      console.error(`Prediction call failed for ${prof.name}:`, err.message);
    }

    console.log(`Results:`);
    console.log(`- 15 Question IDs: ${JSON.stringify(qIds)}`);
    console.log(`- Subjects Represented: ${JSON.stringify(subjectsRepresented)}`);
    console.log(`- Difficulty Dist: ${diffDist}`);
    console.log(`- Score: ${scoreData.score}/${scoreData.totalQuestions} (${scoreData.percentage}%)`);
    console.log(`- API Status: ${apiStatus}`);
    console.log(`- Safety Status: ${safetyStatus}`);
    console.log(`- Prediction Course: ${predictionCourse}`);
  }

  console.log("\n=================== END PROFILE VALIDATION ===================");
  
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}

runValidation();
