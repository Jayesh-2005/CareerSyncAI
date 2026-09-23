const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careersyncai';
const mlController = require('./controllers/mlController');
const Prediction = require('./models/Prediction');
const User = require('./models/User');

async function setup() {
    console.log("Connecting to MongoDB at:", MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB!");
}

async function runTests() {
    try {
        await setup();

        // 1. Get or create a dummy test user
        let testUser = await User.findOne({ email: 'integration_test_user@example.com' });
        if (!testUser) {
            testUser = await User.create({
                name: 'Integration Test User',
                email: 'integration_test_user@example.com',
                password: 'password123',
                role: 'student'
            });
        }
        console.log("Using test user ID:", testUser._id);

        // Define mock response generator
        const makeMockResponse = () => {
            const res = {
                statusCode: 200,
                jsonData: null,
                status: function(code) {
                    this.statusCode = code;
                    return this;
                },
                json: function(data) {
                    this.jsonData = data;
                    return this;
                }
            };
            return res;
        };

        // PROFILE E: NON_SCIENCE
        console.log("\nTesting safety-block (NON_SCIENCE)...");
        const nonScienceReq = {
            user: { id: testUser._id.toString() },
            body: {
                board: 'CBSE',
                stream: 'NON_SCIENCE',
                english: 85,
                physics: 0,
                chemistry: 0,
                mathematics: 0,
                computer_science: 0,
                biology: 0,
                tamil_regional_language: 80,
                economics: 85,
                accountancy: 90,
                business_studies: 88,
                history: 0,
                commerce: 86,
                problem_solving: 3,
                communication: 5,
                q1: 4, q2: 4, q3: 3, q4: 1, q5: 1,
                q6: 1, q7: 1, q8: 5, q9: 5, q10: 4,
                q11: 3, q12: 3, q13: 2, q14: 4, q15: 4
            }
        };

        const nonScienceRes = makeMockResponse();
        await mlController.predict(nonScienceReq, nonScienceRes);

        console.log("NON_SCIENCE response code:", nonScienceRes.statusCode);
        console.log("NON_SCIENCE response body:", JSON.stringify(nonScienceRes.jsonData, null, 2));

        if (nonScienceRes.statusCode !== 200) {
            throw new Error(`NON_SCIENCE failed with status code ${nonScienceRes.statusCode}: ${JSON.stringify(nonScienceRes.jsonData)}`);
        }

        // Verify database entry
        const savedNS = await Prediction.findOne({ userId: testUser._id }).sort({ createdAt: -1 });
        if (!savedNS) {
            throw new Error("No prediction document saved in database for NON_SCIENCE profile");
        }

        console.log("Saved NON_SCIENCE Prediction in DB (topPrediction):", JSON.stringify(savedNS.topPrediction));
        
        // Assertions: NON_SCIENCE student evaluation should proceed and save valid prediction
        if (!savedNS.topPrediction || !savedNS.topPrediction.course || !savedNS.topPrediction.probability) {
            throw new Error(`Expected valid topPrediction for NON_SCIENCE profile, got: ${JSON.stringify(savedNS.topPrediction)}`);
        }
        console.log("✅ NON_SCIENCE stream-aware evaluation test passed!");

        // PROFILE A: PCMCS (Normal Flow)
        console.log("\nTesting normal flow (PCMCS)...");
        const pcmcsReq = {
            user: { id: testUser._id.toString() },
            body: {
                board: 'CBSE',
                stream: 'PCMCS',
                english: 80,
                physics: 85,
                chemistry: 80,
                mathematics: 90,
                computer_science: 92,
                biology: 0,
                tamil_regional_language: 75,
                economics: 0,
                accountancy: 0,
                business_studies: 0,
                history: 0,
                commerce: 0,
                problem_solving: 4,
                communication: 4,
                q1: 3, q2: 3, q3: 4, q4: 5, q5: 5,
                q6: 1, q7: 1, q8: 2, q9: 2, q10: 2,
                q11: 2, q12: 3, q13: 4, q14: 4, q15: 4
            }
        };

        const pcmcsRes = makeMockResponse();
        await mlController.predict(pcmcsReq, pcmcsRes);

        console.log("PCMCS response code:", pcmcsRes.statusCode);
        if (pcmcsRes.statusCode !== 200) {
            throw new Error(`PCMCS failed with status code ${pcmcsRes.statusCode}: ${JSON.stringify(pcmcsRes.jsonData)}`);
        }

        const savedPCM = await Prediction.findOne({ userId: testUser._id }).sort({ createdAt: -1 });
        console.log("Saved PCM Prediction in DB (topPrediction):", JSON.stringify(savedPCM.topPrediction));

        if (!savedPCM.topPrediction || !savedPCM.topPrediction.course || !savedPCM.topPrediction.probability) {
            throw new Error("PCMCS profile did not persist expected topPrediction keys");
        }
        console.log("✅ PCMCS normal flow test passed!");

        // Clean up test user's predictions
        await Prediction.deleteMany({ userId: testUser._id });
        console.log("\nCleaned up database records.");
        console.log("ALL TESTS COMPLETED SUCCESSFULLY!");

    } catch (err) {
        console.error("\nTEST RUN FAILED:", err);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

runTests();
