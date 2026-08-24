const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careersyncai';
const User = require('./models/User');
const Prediction = require('./models/Prediction');
const { hashPassword } = require('./utils/hash');

async function run() {
    try {
        console.log("Connecting to:", MONGODB_URI);
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB");

        // Clean up pre-existing test accounts
        await User.deleteMany({ email: { $in: ['journey_science@example.com', 'journey_non_science@example.com'] } });
        console.log("Cleaned up test users");

        const hashedPassword = await hashPassword('password123');

        // 1. Create Science User
        const scienceUser = await User.create({
            name: "Science Student",
            email: "journey_science@example.com",
            password: hashedPassword,
            role: "student",
            education10th: {
                board: "CBSE",
                schoolName: "Secondary School",
                medium: "English",
                overallPercentage: 88
            },
            education12th: {
                stream: "Science",
                board: "CBSE",
                schoolName: "Higher Secondary",
                medium: "English",
                overallPercentage: 85,
                english: 85,
                physics: 80,
                chemistry: 78,
                mathematics: 90,
                computerScience: 88,
                biology: 0,
                regionalLanguage: 80
            },
            skills: ['problem solving', 'programming'],
            areasOfInterest: ['software development', 'artificial intelligence'],
            profileCompletion: 100,
            registrationCompleted: true
        });
        console.log("Created Science User:", scienceUser.email);

        // 2. Create Non-Science User
        const nonScienceUser = await User.create({
            name: "Arts Student",
            email: "journey_non_science@example.com",
            password: hashedPassword,
            role: "student",
            education10th: {
                board: "CBSE",
                schoolName: "Secondary School",
                medium: "English",
                overallPercentage: 75
            },
            education12th: {
                stream: "Arts",
                board: "CBSE",
                schoolName: "Higher Secondary",
                medium: "English",
                overallPercentage: 80,
                english: 80,
                accountancy: 85,
                commerce: 80,
                computerApplications: 0,
                economics: 88,
                regionalLanguage: 75
            },
            skills: ['communication', 'teamwork'],
            areasOfInterest: ['business administration', 'marketing'],
            profileCompletion: 100,
            registrationCompleted: true
        });
        console.log("Created Non-Science User:", nonScienceUser.email);

    } catch (err) {
        console.error("Error creating users:", err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
