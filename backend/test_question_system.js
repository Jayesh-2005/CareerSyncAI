const { generateQuestions, calculateScore } = require('./services/questionGenerator');
const fs = require('fs');
const path = require('path');

function runTests() {
    console.log("Running Phase 20B Assessment Question System Tests...");

    // Helper to extract question ids
    const getIds = (list) => list.map(q => q.question_id);

    // 1. Exactly 15 questions returned
    const pcmcsQuestions = generateQuestions('Science', ['physics', 'chemistry', 'mathematics', 'computer_science'], 12345);
    console.log(`PCMCS generated questions count: ${pcmcsQuestions.length}`);
    if (pcmcsQuestions.length !== 15) {
        throw new Error("Test failed: Should return exactly 15 questions");
    }

    // 2. No duplicate question IDs exist in one assessment
    const ids = getIds(pcmcsQuestions);
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== 15) {
        throw new Error("Test failed: Found duplicate question IDs in a single assessment");
    }
    console.log("✅ No duplicate question IDs found.");

    // 3. Correct answers are never exposed in the generator list
    const hasCorrectAnswersExposed = pcmcsQuestions.some(q => q.correct_answer !== undefined || q.correctAnswer !== undefined);
    if (hasCorrectAnswersExposed) {
        throw new Error("Test failed: Correct answers must never be exposed to the client!");
    }
    console.log("✅ Correct answers are not exposed in returned question objects.");

    // 4. Two students from different streams receive different question pools
    const commerceQuestions = generateQuestions('Commerce', ['accountancy', 'economics', 'business_studies'], 12345);
    const pcmcsSubjects = new Set(pcmcsQuestions.map(q => q.subject));
    const commerceSubjects = new Set(commerceQuestions.map(q => q.subject));
    
    console.log("PCMCS subjects in assessment:", [...pcmcsSubjects]);
    console.log("Commerce subjects in assessment:", [...commerceSubjects]);

    if (pcmcsSubjects.has('Accountancy') || commerceSubjects.has('Computer Science')) {
        throw new Error("Test failed: Stream-specific subject mapping violated!");
    }
    console.log("✅ Stream-specific questions constraint validated (No cross-contamination).");

    // 5. Two students from the same stream can receive different randomized questions
    const pcmcsQuestionsSeed2 = generateQuestions('Science', ['physics', 'chemistry', 'mathematics', 'computer_science'], 99999);
    const sameList = getIds(pcmcsQuestions).every((val, i) => val === getIds(pcmcsQuestionsSeed2)[i]);
    if (sameList) {
        throw new Error("Test failed: Question sets with different seeds should differ!");
    }
    console.log("✅ Seed-based randomization verified.");

    // 6. Difficulty distribution is approximately 6/6/3
    const easyCount = pcmcsQuestions.filter(q => q.difficulty === 'easy').length;
    const mediumCount = pcmcsQuestions.filter(q => q.difficulty === 'medium').length;
    const hardCount = pcmcsQuestions.filter(q => q.difficulty === 'hard').length;
    console.log(`Difficulty distribution: Easy: ${easyCount}, Medium: ${mediumCount}, Hard: ${hardCount}`);
    if (easyCount !== 6 || mediumCount !== 6 || hardCount !== 3) {
        throw new Error(`Test failed: Expected 6/6/3 difficulty splits, got ${easyCount}/${mediumCount}/${hardCount}`);
    }
    console.log("✅ Difficulty distribution splits (6 easy, 6 medium, 3 hard) verified.");

    // 7. Answer scoring and subject-wise knowledge scores are correct
    // Load question pool directly to get correct answers for a mock submission
    const rawBank = JSON.parse(fs.readFileSync(path.join(__dirname, '../ml/question_bank.json'), 'utf8')).questions;
    
    const mockAnswers = pcmcsQuestions.map((q, idx) => {
        const fullQ = rawBank.find(item => item.question_id === q.question_id);
        // Correctly answer the first 10, incorrectly answer the rest
        const selected = idx < 10 ? fullQ.correct_answer : 'WRONG_ANSWER';
        return {
            questionId: q.question_id,
            selectedAnswer: selected
        };
    });

    const scoreData = calculateScore(pcmcsQuestions, mockAnswers);
    console.log("Mock Score calculation output:", scoreData);
    if (scoreData.score !== 10 || scoreData.percentage !== 67) {
        throw new Error(`Test failed: Score computation mismatch. Expected score 10 and percentage 67, got ${scoreData.score} and ${scoreData.percentage}`);
    }
    
    // Check subject scores are normalized between 0.0 and 1.0
    Object.keys(scoreData.subjectScores).forEach(subj => {
        const val = scoreData.subjectScores[subj];
        if (val < 0.0 || val > 1.0) {
            throw new Error(`Test failed: Subject scores must be normalized between 0.0 and 1.0, got ${subj}: ${val}`);
        }
    });
    console.log("✅ Correctness scoring and normalized subject aptitude scores verified.");

    console.log("\n🎉 ALL PHASE 20B QUESTION SYSTEM TESTS PASSED SUCCESSFULLY!");
}

try {
    runTests();
} catch (error) {
    console.error("❌ TEST RUN FAILED:", error.message);
    process.exit(1);
}
