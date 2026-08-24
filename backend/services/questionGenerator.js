const fs = require('fs');
const path = require('path');

const questionBankPath = path.join(__dirname, '../../ml/question_bank.json');
let dbQuestions = [];
try {
  if (fs.existsSync(questionBankPath)) {
    const raw = fs.readFileSync(questionBankPath, 'utf8');
    dbQuestions = JSON.parse(raw).questions;
  } else {
    console.warn("Question bank file not found at:", questionBankPath);
  }
} catch (err) {
  console.error("Failed to load question bank:", err);
}

const getPoolDistribution = (stream, subjects) => {
  const rawStream = (stream || 'Science').trim().toLowerCase();
  
  // 1. Determine absolute maximum allowed subjects for this stream category
  let categoryAllowed = [];
  let defaultAllowed = [];

  if (rawStream === 'commerce' || rawStream === 'business maths' || rawStream.includes('commerce')) {
    categoryAllowed = ['Accountancy', 'Economics', 'Business Studies', 'Mathematics', 'Logical Reasoning'];
    defaultAllowed = ['Accountancy', 'Economics', 'Business Studies', 'Mathematics', 'Logical Reasoning'];
  } else if (rawStream === 'arts' || rawStream === 'humanities' || rawStream.includes('arts') || rawStream.includes('humanities')) {
    categoryAllowed = ['History', 'Political Science', 'Geography', 'Economics', 'Logical Reasoning'];
    defaultAllowed = ['History', 'Political Science', 'Geography', 'Economics', 'Logical Reasoning'];
  } else {
    // Science streams
    categoryAllowed = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Logical Reasoning'];
    
    // Choose specific default based on sub-stream if no registered subjects are provided
    if (rawStream === 'pcmcs' || rawStream.includes('pcmc')) {
      defaultAllowed = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Logical Reasoning'];
    } else if (rawStream === 'pcbzcs' || rawStream.includes('pcbzcs')) {
      defaultAllowed = ['Biology', 'Computer Science', 'Physics', 'Chemistry', 'Logical Reasoning'];
    } else if (rawStream === 'pcbz' || rawStream === 'pcb' || rawStream.includes('pcb')) {
      defaultAllowed = ['Biology', 'Physics', 'Chemistry', 'Logical Reasoning'];
    } else {
      // Default Science (e.g. PCMB / general Science)
      defaultAllowed = ['Biology', 'Mathematics', 'Physics', 'Chemistry', 'Logical Reasoning'];
    }
  }

  // 2. Map registered subjects keys to bank subject names
  const keyToBankMap = {
    'physics': 'Physics',
    'chemistry': 'Chemistry',
    'mathematics': 'Mathematics',
    'businessmaths': 'Mathematics',
    'biology': 'Biology',
    'zoology': 'Biology',
    'botany': 'Biology',
    'computerscience': 'Computer Science',
    'computerapplications': 'Computer Science',
    'accountancy': 'Accountancy',
    'economics': 'Economics',
    'businessstudies': 'Business Studies',
    'history': 'History',
    'politicalscience': 'Political Science',
    'geography': 'Geography'
  };

  let finalSubjects = [];
  if (subjects && subjects.length > 0) {
    const registeredBankNames = new Set();
    subjects.forEach(subKey => {
      const normKey = subKey.trim().toLowerCase();
      if (keyToBankMap[normKey]) {
        registeredBankNames.add(keyToBankMap[normKey]);
      }
    });

    if (registeredBankNames.size > 0) {
      // Filter categoryAllowed by the registered ones
      finalSubjects = categoryAllowed.filter(sub => {
        if (sub === 'Logical Reasoning') return true;
        return registeredBankNames.has(sub);
      });
    } else {
      finalSubjects = defaultAllowed;
    }
  } else {
    finalSubjects = defaultAllowed;
  }

  // 3. Calculate distribution of 15 questions
  const dist = {};
  if (finalSubjects.length === 0) return dist;
  
  const baseCount = Math.floor(15 / finalSubjects.length);
  let remainder = 15 % finalSubjects.length;
  
  finalSubjects.forEach(subj => {
    dist[subj] = baseCount;
  });
  
  for (let i = 0; i < remainder; i++) {
    dist[finalSubjects[i]]++;
  }
  
  return dist;
};

/**
 * Validate a question against database constraints and trivial patterns.
 */
const validateQuestion = (q) => {
  if (!q.question_id || !q.subject || !q.difficulty || !q.question || !q.options || !q.correct_answer || !q.skill) {
    return false;
  }
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    return false;
  }
  if (!q.options.includes(q.correct_answer)) {
    return false;
  }

  // Trivial / childish patterns checklist
  const badPatterns = [
    /4\s*\+\s*4/i,
    /2\s*\+\s*2/i,
    /how many hands/i,
    /how many eyes/i,
    /how many legs/i,
    /what number comes after/i
  ];
  for (const pattern of badPatterns) {
    if (pattern.test(q.question)) {
      return false;
    }
  }

  // Standalone numbers or trivial counting questions check
  if (/^\s*\d+\s*$/i.test(q.question)) {
    return false;
  }

  return true;
};

/**
 * Generate 15 dynamic assessment questions based on student profile.
 */
const generateQuestions = (stream, subjects, seed = null) => {
  // Custom seedable random function
  let rng = Math.random;
  if (seed !== null) {
    let s = Number(seed) || 12345;
    rng = () => {
      let x = Math.sin(s++) * 10000;
      return x - Math.floor(x);
    };
  }

  const targetDist = getPoolDistribution(stream, subjects);
  const allowedSubjects = Object.keys(targetDist);

  // Filter database questions by allowed subjects and validate them
  const pool = dbQuestions.filter(q => allowedSubjects.includes(q.subject) && validateQuestion(q));

  // Separate by difficulty
  const easyPool = pool.filter(q => q.difficulty === 'easy');
  const mediumPool = pool.filter(q => q.difficulty === 'medium');
  const hardPool = pool.filter(q => q.difficulty === 'hard');

  // Helper function to sample N questions from a list, prioritizing target subjects
  const sampleFromPool = (sourcePool, count, currentSelected) => {
    const selected = [];
    const poolCopy = [...sourcePool].filter(q => !currentSelected.some(c => c.question_id === q.question_id));
    
    // Helper to calculate subject counts of currently selected list
    const getSubjCounts = (list) => {
      const counts = {};
      list.forEach(q => counts[q.subject] = (counts[q.subject] || 0) + 1);
      return counts;
    };

    for (let i = 0; i < count; i++) {
      if (poolCopy.length === 0) break;
      
      // Prioritize subjects that are under their target values
      const currCounts = getSubjCounts([...currentSelected, ...selected]);
      
      // Sort poolCopy so that questions belonging to under-represented subjects come first
      poolCopy.sort((a, b) => {
        const aDiff = targetDist[a.subject] - (currCounts[a.subject] || 0);
        const bDiff = targetDist[b.subject] - (currCounts[b.subject] || 0);
        return bDiff - aDiff; // higher diff (most under-represented) first
      });

      // Take the first few that share the same maximum under-representation and select randomly
      const maxDiff = targetDist[poolCopy[0].subject] - (currCounts[poolCopy[0].subject] || 0);
      const candidates = poolCopy.filter(q => (targetDist[q.subject] - (currCounts[q.subject] || 0)) === maxDiff);
      
      if (candidates.length === 0) {
        // Fallback if no candidate meets criteria
        const idx = Math.floor(rng() * poolCopy.length);
        const chosen = poolCopy[idx];
        selected.push(chosen);
        poolCopy.splice(idx, 1);
        continue;
      }
      
      const idx = Math.floor(rng() * candidates.length);
      const chosen = candidates[idx];
      
      selected.push(chosen);
      
      // Remove chosen from poolCopy
      const removeIdx = poolCopy.findIndex(q => q.question_id === chosen.question_id);
      if (removeIdx !== -1) poolCopy.splice(removeIdx, 1);
    }
    return selected;
  };

  const selected = [];
  
  // Select 6 Easy, 6 Medium, 3 Hard
  const easy = sampleFromPool(easyPool, 6, selected);
  selected.push(...easy);
  
  const medium = sampleFromPool(mediumPool, 6, selected);
  selected.push(...medium);
  
  const hard = sampleFromPool(hardPool, 3, selected);
  selected.push(...hard);

  // Fallback in case pool sizes are insufficient
  if (selected.length < 15) {
    const missingCount = 15 - selected.length;
    const remainingPool = pool.filter(q => !selected.some(s => s.question_id === q.question_id));
    for (let i = 0; i < missingCount; i++) {
      if (remainingPool.length === 0) break;
      const idx = Math.floor(rng() * remainingPool.length);
      selected.push(remainingPool.splice(idx, 1)[0]);
    }
  }

  // Quality Check validation before shuffling or mapping
  const qualityCheckPassed = selected.length === 15 &&
                            new Set(selected.map(s => s.question_id)).size === 15 &&
                            new Set(selected.map(s => s.question.trim())).size === 15 &&
                            selected.every(s => allowedSubjects.includes(s.subject));
  
  if (!qualityCheckPassed) {
    console.error("Quality Check Failed! Details:", {
      length: selected.length,
      uniques: new Set(selected.map(s => s.question_id)).size,
      uniqueTexts: new Set(selected.map(s => s.question.trim())).size,
      subjects: selected.map(s => s.subject),
      allowed: allowedSubjects
    });
    throw new Error("Assessment Quality Check failed: generated assessment is invalid!");
  }

  // Shuffle the final list to mix difficulties
  const finalShuffled = [];
  const temp = [...selected];
  while (temp.length > 0) {
    const idx = Math.floor(rng() * temp.length);
    finalShuffled.push(temp.splice(idx, 1)[0]);
  }

  const output = finalShuffled.map(q => ({
    question_id: q.question_id,
    stream: q.stream,
    subject: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    question: q.question,
    options: q.options,
    skill: q.skill
  }));

  // Assert that correct answers are not exposed in the final response
  const leakFound = output.some(q => q.correct_answer !== undefined || q.correctAnswer !== undefined);
  if (leakFound) {
    throw new Error("Assessment Quality Check failed: correct answers exposed in API response!");
  }

  return output;
};

/**
 * Calculate correctness score
 */
const calculateScore = (questions, answers) => {
  let correctCount = 0;
  const subjectMetrics = {};

  questions.forEach(q => {
    const qId = q.id || q.question_id;
    const userAns = answers.find(a => a.questionId === qId);
    const selected = userAns ? userAns.selectedAnswer : null;
    
    // Look up correct answer from dbQuestions
    const dbQ = dbQuestions.find(item => item.question_id === qId);
    const correctAns = dbQ ? dbQ.correct_answer : null;
    
    const isCorrect = selected !== null && selected !== undefined && selected === correctAns;
    if (isCorrect) correctCount++;

    const subj = q.subject;
    if (!subjectMetrics[subj]) {
      subjectMetrics[subj] = { correct: 0, total: 0 };
    }
    subjectMetrics[subj].total++;
    if (isCorrect) subjectMetrics[subj].correct++;
  });

  const subjectScores = {};
  Object.keys(subjectMetrics).forEach(subj => {
    const m = subjectMetrics[subj];
    subjectScores[subj] = m.total > 0 ? (m.correct / m.total) : 0.0;
  });

  return {
    score: correctCount,
    totalQuestions: questions.length,
    percentage: Math.round((correctCount / questions.length) * 100),
    subjectScores
  };
};

module.exports = {
  generateQuestions,
  calculateScore,
  dbQuestions
};
