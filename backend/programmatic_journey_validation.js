const mongoose = require('mongoose');
const axios = require('axios');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careersyncai';
const BACKEND_URL = 'http://localhost:5000';
const User = require('./models/User');
const Prediction = require('./models/Prediction');

async function setup() {
    console.log("Connecting to MongoDB at:", MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB!");
}

async function runValidation() {
    const report = {
        science_journey: { success: false, logs: [] },
        non_science_journey: { success: false, logs: [] },
        dashboard_validation: { success: false, logs: [] }
    };

    try {
        await setup();

        // 1. Get test users
        const scienceUser = await User.findOne({ email: 'journey_science@example.com' });
        const nonScienceUser = await User.findOne({ email: 'journey_non_science@example.com' });

        if (!scienceUser || !nonScienceUser) {
            throw new Error("Pre-registered test users not found. Run register_journey_users.js first.");
        }

        console.log("Found Science user ID:", scienceUser._id);
        console.log("Found Non-Science user ID:", nonScienceUser._id);

        // ==========================================
        // SCIENCE STUDENT JOURNEY
        // ==========================================
        console.log("\n==========================================");
        console.log("1. STARTING SCIENCE USER JOURNEY");
        console.log("==========================================");

        // A. Login through real backend auth endpoint
        report.science_journey.logs.push("POSTing /api/auth/login for journey_science@example.com");
        const sciLoginRes = await axios.post(`${BACKEND_URL}/api/auth/login`, {
            email: 'journey_science@example.com',
            password: 'password123'
        });

        const sciToken = sciLoginRes.data.token;
        if (!sciToken) throw new Error("Science user login failed, no token returned");
        report.science_journey.logs.push("Acquired JWT successfully");

        const headersSci = { Authorization: `Bearer ${sciToken}` };

        // B. Retrieve/verify the authenticated user
        const sciProfileRes = await axios.get(`${BACKEND_URL}/api/auth/profile`, { headers: headersSci });
        report.science_journey.logs.push(`Authenticated user profile verified: ${sciProfileRes.data.email}`);

        // C. Construct payload (matching Assessment.jsx)
        const sciPayload = {
            board: 'CBSE',
            stream: 'PCMCS',
            english: 85,
            physics: 80,
            chemistry: 78,
            mathematics: 90,
            computer_science: 88,
            biology: 0,
            tamil_regional_language: 75,
            economics: 70,
            accountancy: 65,
            business_studies: 68,
            history: 72,
            commerce: 74,
            problem_solving: 5,
            communication: 5,
            q1: 5, q2: 5, q3: 5, q4: 5, q5: 5,
            q6: 5, q7: 5, q8: 5, q9: 5, q10: 5,
            q11: 5, q12: 5, q13: 5, q14: 5, q15: 5
        };

        // D. Send prediction request
        report.science_journey.logs.push("Sending POST /api/ml/predict with Science payload");
        const sciPredictRes = await axios.post(`${BACKEND_URL}/api/ml/predict`, sciPayload, { headers: headersSci });
        
        report.science_journey.logs.push(`Prediction status code: ${sciPredictRes.status}`);
        report.science_journey.logs.push(`Prediction: ${sciPredictRes.data.prediction}`);
        report.science_journey.logs.push(`Confidence: ${sciPredictRes.data.confidence}%`);
        report.science_journey.logs.push(`Top 3 Suggestions count: ${sciPredictRes.data.top3Suggestions.length}`);

        // Assertions on Response
        if (sciPredictRes.status !== 200) throw new Error("Science prediction failed");
        if (sciPredictRes.data.prediction !== "B.Tech / B.E. — Computer Science & IT") {
            throw new Error(`Expected B.Tech but got: ${sciPredictRes.data.prediction}`);
        }
        if (sciPredictRes.data.top3Suggestions.length !== 3) {
            throw new Error("Expected 3 suggestions");
        }

        // E. Verify MongoDB persistence
        report.science_journey.logs.push("Verifying MongoDB prediction document");
        const savedSciPred = await Prediction.findOne({ userId: scienceUser._id }).sort({ createdAt: -1 });
        if (!savedSciPred) throw new Error("Prediction not saved to MongoDB for Science user");
        
        report.science_journey.logs.push(`MongoDB topPrediction: ${JSON.stringify(savedSciPred.topPrediction)}`);
        if (savedSciPred.topPrediction.course !== "B.Tech / B.E. — Computer Science & IT") {
            throw new Error(`Expected persisted course B.Tech, got: ${savedSciPred.topPrediction.course}`);
        }
        if (savedSciPred.topPrediction.probability !== sciPredictRes.data.confidence) {
            throw new Error(`Expected persisted probability to match API response (${sciPredictRes.data.confidence}), got: ${savedSciPred.topPrediction.probability}`);
        }
        report.science_journey.logs.push("MongoDB prediction verified successfully");

        // F. Retrieve prediction history
        report.science_journey.logs.push("GETting /api/ml/history");
        const sciHistoryRes = await axios.get(`${BACKEND_URL}/api/ml/history`, { headers: headersSci });
        report.science_journey.logs.push(`History returned attempts count: ${sciHistoryRes.data.predictions.length}`);
        
        if (sciHistoryRes.data.predictions.length === 0) {
            throw new Error("History endpoint did not return saved prediction");
        }

        report.science_journey.success = true;
        console.log("✅ SCIENCE USER JOURNEY PASSED!");


        // ==========================================
        // NON_SCIENCE STUDENT JOURNEY
        // ==========================================
        console.log("\n==========================================");
        console.log("2. STARTING NON_SCIENCE USER JOURNEY");
        console.log("==========================================");

        // A. Login through real backend auth endpoint
        report.non_science_journey.logs.push("POSTing /api/auth/login for journey_non_science@example.com");
        const nsLoginRes = await axios.post(`${BACKEND_URL}/api/auth/login`, {
            email: 'journey_non_science@example.com',
            password: 'password123'
        });

        const nsToken = nsLoginRes.data.token;
        if (!nsToken) throw new Error("Non-science user login failed, no token returned");
        report.non_science_journey.logs.push("Acquired JWT successfully");

        const headersNS = { Authorization: `Bearer ${nsToken}` };

        // B. Construct payload (NON_SCIENCE / Arts stream)
        const nsPayload = {
            board: 'CBSE',
            stream: 'NON_SCIENCE',
            english: 80,
            physics: 0,
            chemistry: 0,
            mathematics: 0,
            computer_science: 0,
            biology: 0,
            tamil_regional_language: 75,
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
        };

        // C. Send prediction request
        report.non_science_journey.logs.push("Sending POST /api/ml/predict with NON_SCIENCE payload");
        const nsPredictRes = await axios.post(`${BACKEND_URL}/api/ml/predict`, nsPayload, { headers: headersNS });

        report.non_science_journey.logs.push(`Prediction status code: ${nsPredictRes.status}`);
        report.non_science_journey.logs.push(`Prediction: ${nsPredictRes.data.prediction}`);
        report.non_science_journey.logs.push(`Confidence: ${nsPredictRes.data.confidence}`);
        report.non_science_journey.logs.push(`Top 3 Suggestions: ${JSON.stringify(nsPredictRes.data.top3Suggestions)}`);
        report.non_science_journey.logs.push(`Response status: ${nsPredictRes.data.status}`);
        report.non_science_journey.logs.push(`Response eligibility_status: ${nsPredictRes.data.eligibility_status}`);

        // Assertions on Response
        if (nsPredictRes.status !== 200) throw new Error("NON_SCIENCE prediction failed with non-200");
        if (nsPredictRes.data.prediction !== undefined && nsPredictRes.data.prediction !== null) {
            throw new Error(`Expected prediction to be null or undefined (bypassed), got: ${nsPredictRes.data.prediction}`);
        }
        if (nsPredictRes.data.confidence !== undefined && nsPredictRes.data.confidence !== 0 && nsPredictRes.data.confidence !== null) {
            throw new Error(`Expected confidence to be 0, null or undefined, got: ${nsPredictRes.data.confidence}`);
        }
        if (nsPredictRes.data.top3Suggestions.length !== 0) {
            throw new Error("Expected empty top3Suggestions for blocked profile");
        }
        if (nsPredictRes.data.status !== "UNSUPPORTED_PROFILE") {
            throw new Error(`Expected status UNSUPPORTED_PROFILE, got: ${nsPredictRes.data.status}`);
        }

        // D. Verify MongoDB persistence
        report.non_science_journey.logs.push("Verifying MongoDB prediction document for NON_SCIENCE user");
        const savedNSPred = await Prediction.findOne({ userId: nonScienceUser._id }).sort({ createdAt: -1 });
        if (!savedNSPred) throw new Error("Prediction not saved to MongoDB for Non-science user");

        report.non_science_journey.logs.push(`MongoDB topPrediction: ${JSON.stringify(savedNSPred.topPrediction)}`);
        
        // Ensure no fabricated fields in topPrediction
        if (savedNSPred.topPrediction && (savedNSPred.topPrediction.course || savedNSPred.topPrediction.probability)) {
            throw new Error(`Fabricated topPrediction should be omitted, but found: ${JSON.stringify(savedNSPred.topPrediction)}`);
        }
        report.non_science_journey.logs.push("MongoDB prediction verified successfully (safely empty)");

        // E. Retrieve prediction history
        report.non_science_journey.logs.push("GETting /api/ml/history");
        const nsHistoryRes = await axios.get(`${BACKEND_URL}/api/ml/history`, { headers: headersNS });
        report.non_science_journey.logs.push(`History returned attempts count: ${nsHistoryRes.data.predictions.length}`);

        if (nsHistoryRes.data.predictions.length === 0) {
            throw new Error("History endpoint did not return saved prediction");
        }

        report.non_science_journey.success = true;
        console.log("✅ NON_SCIENCE USER JOURNEY PASSED!");


        // ==========================================
        // DASHBOARD COMPATIBILITY VALIDATION
        // ==========================================
        console.log("\n==========================================");
        console.log("3. STARTING DASHBOARD COMPATIBILITY VALIDATION");
        console.log("==========================================");

        // A. Verify Dashboard for Science
        report.dashboard_validation.logs.push("GETting /api/dashboard for Science student");
        const sciDashRes = await axios.get(`${BACKEND_URL}/api/dashboard`, { headers: headersSci });
        
        report.dashboard_validation.logs.push(`Science Dashboard latestPrediction: ${JSON.stringify(sciDashRes.data.latestPrediction?.topPrediction)}`);
        report.dashboard_validation.logs.push(`Science Dashboard history length: ${sciDashRes.data.predictionHistory.length}`);
        
        if (!sciDashRes.data.latestPrediction || sciDashRes.data.latestPrediction.topPrediction?.course !== "B.Tech / B.E. — Computer Science & IT") {
            throw new Error("Science dashboard prediction details mismatch");
        }

        // B. Verify Dashboard for Non-Science
        report.dashboard_validation.logs.push("GETting /api/dashboard for Non-science student");
        const nsDashRes = await axios.get(`${BACKEND_URL}/api/dashboard`, { headers: headersNS });
        
        report.dashboard_validation.logs.push(`Non-science Dashboard latestPrediction: ${JSON.stringify(nsDashRes.data.latestPrediction?.topPrediction)}`);
        report.dashboard_validation.logs.push(`Non-science Dashboard history length: ${nsDashRes.data.predictionHistory.length}`);

        // For safety-blocked user: topPrediction should be undefined/null/empty, and dashboard data should resolve safely
        const latestPredNS = nsDashRes.data.latestPrediction;
        if (latestPredNS && latestPredNS.topPrediction && (latestPredNS.topPrediction.course || latestPredNS.topPrediction.probability)) {
            throw new Error(`Non-science dashboard has fabricated prediction: ${JSON.stringify(latestPredNS.topPrediction)}`);
        }

        // Verify history mapping
        const histNS = nsDashRes.data.predictionHistory[0];
        report.dashboard_validation.logs.push(`Non-science Dashboard history item: ${JSON.stringify(histNS)}`);
        
        if (histNS.topCourse !== "Career Pathway") {
            throw new Error(`Expected history item topCourse fallback 'Career Pathway', got: ${histNS.topCourse}`);
        }
        if (histNS.confidence !== 0) {
            throw new Error(`Expected history item confidence fallback 0, got: ${histNS.confidence}`);
        }

        report.dashboard_validation.success = true;
        console.log("✅ DASHBOARD COMPATIBILITY VALIDATION PASSED!");

        // Clean up test prediction records after successful runs
        await Prediction.deleteMany({ userId: { $in: [scienceUser._id, nonScienceUser._id] } });
        console.log("\nCleaned up prediction documents for test users.");

    } catch (err) {
        console.error("\nVALIDATION RUN FAILED:", err.message);
        if (err.response) {
            console.error("HTTP Response status:", err.response.status);
            console.error("HTTP Response data:", JSON.stringify(err.response.data));
        }
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }

    // Save report to scratch folder
    const outPath = path.join('C:', 'Users', 'jayes', '.gemini', 'antigravity-ide', 'brain', 'f2a85415-0b1b-42cb-8c37-10cb18553c8b', 'scratch', 'programmatic_journey_results.json');
    fs.writeFileSync(outPath, JSON.stringify(report, null, 4));
    console.log(`\nProgrammatic results log written to: ${outPath}`);
}

runValidation();
