const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careersyncai';
const User = require('./models/User');

// Replicated mapping logic from Assessment.jsx
function mapUserToPayload(user, answers) {
    const questionsCount = 15;
    const answerToScore = (answer, questionIndex) => {
        if (!answer) return 3;
        // Mock simple index mapping for score conversion (e.g. index 0 -> 5, index 1 -> 4, etc.)
        return 5 - answer;
    };

    const edu = user.education12th || {};
    const tenth = user.education10th || {};
    const scoreOrDefault = (val) => {
      const num = Number(val);
      return Number.isFinite(num) && num >= 0 && num <= 100 ? num : 0;
    };

    // Subject marks
    const english = scoreOrDefault(edu.english || tenth.english);
    const tamil_regional_language = scoreOrDefault(edu.tamilOrElective || edu.regionalLanguage || tenth.regionalLanguage);
    const physics = scoreOrDefault(edu.physics);
    const chemistry = scoreOrDefault(edu.chemistry);
    const mathematics = scoreOrDefault(edu.mathematics || edu.businessMaths);
    const computer_science = scoreOrDefault(edu.computerScience || edu.computerApplications);
    const biology = scoreOrDefault(edu.biology || edu.botany || edu.zoology);
    const economics = scoreOrDefault(edu.economics);
    const accountancy = scoreOrDefault(edu.accountancy);
    const business_studies = scoreOrDefault(edu.businessStudies);
    const history = scoreOrDefault(edu.history);
    const commerce = scoreOrDefault(edu.commerce);

    // Skills
    const skillsList = user.skills || [];
    const hasSkill = (term) => skillsList.some(s => s.toLowerCase().includes(term.toLowerCase()));
    const communication = (hasSkill('communication') || hasSkill('speaking')) ? 5 : 3;
    const problem_solving = (hasSkill('problem solving') || hasSkill('logic') || hasSkill('mathematics')) ? 5 : 3;

    // Metadata
    const subjectsList = [
      'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
      'biology', 'tamil_regional_language', 'economics', 'accountancy',
      'business_studies', 'history', 'commerce'
    ];
    const subject_availability = {};
    for (const subj of subjectsList) {
      let hasSubj = false;
      if (subj === 'mathematics') {
        hasSubj = edu.mathematics !== undefined || edu.businessMaths !== undefined;
      } else if (subj === 'computer_science') {
        hasSubj = edu.computerScience !== undefined || edu.computerApplications !== undefined;
      } else if (subj === 'biology') {
        hasSubj = edu.biology !== undefined || edu.botany !== undefined || edu.zoology !== undefined;
      } else if (subj === 'tamil_regional_language') {
        hasSubj = edu.regionalLanguage !== undefined || edu.tamilOrElective !== undefined || tenth.regionalLanguage !== undefined;
      } else if (subj === 'english') {
        hasSubj = edu.english !== undefined || tenth.english !== undefined;
      } else if (subj === 'business_studies') {
        hasSubj = edu.businessStudies !== undefined;
      } else {
        hasSubj = edu[subj] !== undefined;
      }
      subject_availability[subj] = hasSubj ? 'STUDIED_NONZERO' : 'NOT_STUDIED';
    }

    let biology_original_subject = 'Biology';
    if ((edu.botany > 0 || edu.zoology > 0) && !edu.biology) {
      if (edu.botany > 0) {
        biology_original_subject = 'Botany';
      } else {
        biology_original_subject = 'Zoology';
      }
    }

    const eligibility_metadata = {
      biology_original_subject,
      biology_equivalence_status: (edu.botany > 0 || edu.zoology > 0) ? 'UNKNOWN' : 'KNOWN',
      subject_availability,
      mode: 'normal',
      final_dataset_status: 'CONFIRMED_TARGET'
    };

    const payload = {
      board: edu.board || tenth.board || 'CBSE',
      stream: edu.stream || 'Science',
      english,
      physics,
      chemistry,
      mathematics,
      computer_science,
      biology,
      tamil_regional_language,
      economics,
      accountancy,
      business_studies,
      history,
      commerce,
      problem_solving,
      communication,
      eligibility_metadata
    };

    for (let i = 1; i <= questionsCount; i++) {
        payload[`q${i}`] = answerToScore(answers[i - 1], i);
    }

    return payload;
}

async function run() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB for payload verification");

        const scienceUser = await User.findOne({ email: 'journey_science@example.com' });
        const nonScienceUser = await User.findOne({ email: 'journey_non_science@example.com' });

        console.log("Raw science user document:", JSON.stringify(scienceUser, null, 2));

        if (!scienceUser || !nonScienceUser) {
            throw new Error("Validation users not found. Run register_journey_users.js first.");
        }

        const mockAnswers = Array(15).fill(0); // 0 corresponds to first option -> score 5

        // Map payloads
        const sciPayload = mapUserToPayload(scienceUser, mockAnswers);
        const nsPayload = mapUserToPayload(nonScienceUser, mockAnswers);

        console.log("\n--- Generated payload for Science user ---");
        console.log("Stream:", sciPayload.stream);
        console.log("Physics:", sciPayload.physics);
        console.log("Computer Science:", sciPayload.computer_science);
        console.log("Economics:", sciPayload.economics);
        console.log("Accountancy:", sciPayload.accountancy);
        console.log("Eligibility Metadata subject_availability for physics:", sciPayload.eligibility_metadata.subject_availability.physics);

        console.log("\n--- Generated payload for Non-Science user ---");
        console.log("Stream:", nsPayload.stream);
        console.log("Physics:", nsPayload.physics);
        console.log("Computer Science:", nsPayload.computer_science);
        console.log("Economics:", nsPayload.economics);
        console.log("Accountancy:", nsPayload.accountancy);
        console.log("Eligibility Metadata subject_availability for economics:", nsPayload.eligibility_metadata.subject_availability.economics);

        // Assertions
        console.log("\nRunning Assertions...");
        if (sciPayload.stream === nsPayload.stream) {
            throw new Error("Assertion failed: Science and Non-Science streams should be different!");
        }
        if (sciPayload.physics === 0 || nsPayload.physics !== 0) {
            throw new Error("Assertion failed: Physics marks not mapped correctly (should be nonzero for science, zero for arts)!");
        }
        if (nsPayload.economics === 0 || sciPayload.economics !== 0) {
            throw new Error("Assertion failed: Economics marks not mapped correctly!");
        }
        if (sciPayload.eligibility_metadata.subject_availability.physics !== 'STUDIED_NONZERO' ||
            nsPayload.eligibility_metadata.subject_availability.physics !== 'NOT_STUDIED') {
            throw new Error("Assertion failed: Subject availability metadata mismatch!");
        }

        console.log("✅ ALL PAYLOAD VERIFICATION ASSERTIONS PASSED!");

    } catch (err) {
        console.error("Payload verification failed:", err.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

run();
