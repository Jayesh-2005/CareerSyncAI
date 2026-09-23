const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careersyncai';
const mlController = require('./controllers/mlController');
const Prediction = require('./models/Prediction');
const User = require('./models/User');

const makeMockResponse = () => {
  const res = {
    statusCode: 200,
    jsonData: null,
    status: function (code) {
      this.statusCode = code;
      return this;
    },
    json: function (data) {
      this.jsonData = data;
      return this;
    },
  };
  return res;
};

async function run() {
  console.log('Connecting to MongoDB at:', MONGODB_URI);
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB!');

  try {
    let testUser = await User.findOne({ email: 'stream_test_user@example.com' });
    if (!testUser) {
      testUser = await User.create({
        name: 'Stream Test User',
        email: 'stream_test_user@example.com',
        password: 'password123',
        role: 'student',
      });
    }

    console.log('\n--- 1. Testing Arts student evaluation ---');
    const artsReq = {
      user: { id: testUser._id.toString() },
      body: {
        board: 'CBSE',
        stream: 'Arts',
        english: 88,
        physics: 0,
        chemistry: 0,
        mathematics: 0,
        computer_science: 0,
        biology: 0,
        tamil_regional_language: 80,
        economics: 85,
        accountancy: 0,
        business_studies: 0,
        history: 90,
        commerce: 0,
        problem_solving: 4,
        communication: 5,
        q1: 4, q2: 4, q3: 4, q4: 1, q5: 1,
        q6: 1, q7: 1, q8: 5, q9: 4, q10: 4,
        q11: 3, q12: 4, q13: 2, q14: 4, q15: 4,
      },
    };

    const artsRes = makeMockResponse();
    await mlController.predict(artsReq, artsRes);

    console.log('Arts Response status:', artsRes.statusCode);
    console.log('Arts Prediction:', artsRes.jsonData?.prediction);
    console.log('Arts Status:', artsRes.jsonData?.status);
    console.log('Arts Safety Filtered:', artsRes.jsonData?.safety_filtered);
    console.log('Arts Top 3 count:', artsRes.jsonData?.top3Suggestions?.length);

    if (artsRes.statusCode !== 200) {
      throw new Error(`Arts prediction failed: ${JSON.stringify(artsRes.jsonData)}`);
    }
    if (artsRes.jsonData.status !== 'ELIGIBLE') {
      throw new Error(`Expected ELIGIBLE status for Arts student, got: ${artsRes.jsonData.status}`);
    }
    if (artsRes.jsonData.safety_filtered) {
      throw new Error('Expected safety_filtered to be false for Arts student');
    }
    if (!artsRes.jsonData.prediction) {
      throw new Error('Expected valid prediction course for Arts student');
    }
    if (!artsRes.jsonData.top3Suggestions || artsRes.jsonData.top3Suggestions.length === 0) {
      throw new Error('Expected top3Suggestions to be populated for Arts student');
    }
    console.log('✅ Arts student evaluation PASSED without bypass!');

    console.log('\n--- 2. Testing Commerce student evaluation ---');
    const commReq = {
      user: { id: testUser._id.toString() },
      body: {
        board: 'CBSE',
        stream: 'Commerce',
        english: 85,
        physics: 0,
        chemistry: 0,
        mathematics: 0,
        computer_science: 0,
        biology: 0,
        tamil_regional_language: 75,
        economics: 88,
        accountancy: 92,
        business_studies: 90,
        history: 0,
        commerce: 88,
        problem_solving: 4,
        communication: 4,
        q1: 4, q2: 4, q3: 4, q4: 2, q5: 2,
        q6: 1, q7: 1, q8: 5, q9: 5, q10: 4,
        q11: 3, q12: 3, q13: 3, q14: 4, q15: 4,
      },
    };

    const commRes = makeMockResponse();
    await mlController.predict(commReq, commRes);

    console.log('Commerce Response status:', commRes.statusCode);
    console.log('Commerce Prediction:', commRes.jsonData?.prediction);
    console.log('Commerce Status:', commRes.jsonData?.status);
    console.log('Commerce Safety Filtered:', commRes.jsonData?.safety_filtered);
    console.log('Commerce Top 3 count:', commRes.jsonData?.top3Suggestions?.length);

    if (commRes.statusCode !== 200) {
      throw new Error(`Commerce prediction failed: ${JSON.stringify(commRes.jsonData)}`);
    }
    if (commRes.jsonData.status !== 'ELIGIBLE') {
      throw new Error(`Expected ELIGIBLE status for Commerce student, got: ${commRes.jsonData.status}`);
    }
    if (commRes.jsonData.safety_filtered) {
      throw new Error('Expected safety_filtered to be false for Commerce student');
    }
    if (!commRes.jsonData.prediction) {
      throw new Error('Expected valid prediction course for Commerce student');
    }
    console.log('✅ Commerce student evaluation PASSED without bypass!');

    console.log('\n--- 3. Testing Science student (PCMCS) normal evaluation ---');
    const sciReq = {
      user: { id: testUser._id.toString() },
      body: {
        board: 'CBSE',
        stream: 'PCMCS',
        english: 85,
        physics: 90,
        chemistry: 85,
        mathematics: 95,
        computer_science: 92,
        biology: 0,
        tamil_regional_language: 75,
        economics: 0,
        accountancy: 0,
        business_studies: 0,
        history: 0,
        commerce: 0,
        problem_solving: 5,
        communication: 4,
        q1: 3, q2: 3, q3: 4, q4: 5, q5: 5,
        q6: 1, q7: 1, q8: 2, q9: 2, q10: 2,
        q11: 2, q12: 3, q13: 4, q14: 4, q15: 4,
      },
    };

    const sciRes = makeMockResponse();
    await mlController.predict(sciReq, sciRes);

    console.log('Science Response status:', sciRes.statusCode);
    console.log('Science Prediction:', sciRes.jsonData?.prediction);
    console.log('Science Status:', sciRes.jsonData?.status);
    console.log('Science Safety Filtered:', sciRes.jsonData?.safety_filtered);

    if (sciRes.statusCode !== 200) {
      throw new Error(`Science prediction failed: ${JSON.stringify(sciRes.jsonData)}`);
    }
    if (sciRes.jsonData.status !== 'ELIGIBLE') {
      throw new Error(`Expected ELIGIBLE status for Science student, got: ${sciRes.jsonData.status}`);
    }
    if (!sciRes.jsonData.prediction) {
      throw new Error('Expected valid prediction course for Science student');
    }
    console.log('✅ Science student normal evaluation PASSED!');

    console.log('\n--- 4. Testing Science student with 0 in science marks (Safety block enforced) ---');
    const sciZeroReq = {
      user: { id: testUser._id.toString() },
      body: {
        board: 'State Board',
        stream: 'Science',
        english: 85,
        physics: 0,
        chemistry: 0,
        mathematics: 0,
        computer_science: 0,
        biology: 0,
        tamil_regional_language: 95,
        economics: 0,
        accountancy: 0,
        business_studies: 0,
        history: 0,
        commerce: 0,
        problem_solving: 3,
        communication: 3,
        q1: 3, q2: 3, q3: 3, q4: 3, q5: 3,
        q6: 3, q7: 3, q8: 3, q9: 3, q10: 3,
        q11: 3, q12: 3, q13: 3, q14: 3, q15: 3,
      },
    };

    const sciZeroRes = makeMockResponse();
    await mlController.predict(sciZeroReq, sciZeroRes);

    console.log('Science Zero Marks Response status:', sciZeroRes.statusCode);
    console.log('Science Zero Marks Status:', sciZeroRes.jsonData?.status);
    console.log('Science Zero Marks Safety Filtered:', sciZeroRes.jsonData?.safety_filtered);

    if (!sciZeroRes.jsonData.safety_filtered) {
      throw new Error('Expected safety_filtered to be true for Science student with zero science marks');
    }
    console.log('✅ Science zero-marks safety block PASSED!');

    // Clean up test predictions
    await Prediction.deleteMany({ userId: testUser._id });
    console.log('\nALL STREAM-AWARE BACKEND EVALUATION TESTS PASSED SUCCESSFULLY!');
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
