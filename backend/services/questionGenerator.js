const questionBank = {
  AI: [
    {
      id: 'ai-1',
      question: 'What is the primary function of a neural network?',
      category: 'Programming',
      options: ['Data storage', 'Pattern recognition', 'File management', 'Network security'],
      correctAnswer: 1
    },
    {
      id: 'ai-2',
      question: 'Which algorithm is commonly used for classification tasks?',
      category: 'Programming',
      options: ['Linear Regression', 'Decision Tree', 'K-Means Clustering', 'Principal Component Analysis'],
      correctAnswer: 1
    },
    {
      id: 'ai-3',
      question: 'What does "overfitting" mean in machine learning?',
      category: 'Logical Thinking',
      options: ['Model performs well on training data only', 'Model performs well on test data only', 'Model has too many features', 'Model has too few features'],
      correctAnswer: 0
    },
    {
      id: 'ai-4',
      question: 'Which programming language is most commonly used for AI development?',
      category: 'Programming',
      options: ['Java', 'Python', 'C++', 'JavaScript'],
      correctAnswer: 1
    },
    {
      id: 'ai-5',
      question: 'What is the purpose of a loss function in neural networks?',
      category: 'Problem Solving',
      options: ['To increase accuracy', 'To measure error', 'To speed up training', 'To reduce memory usage'],
      correctAnswer: 1
    }
  ],
  'Software Development': [
    {
      id: 'sd-1',
      question: 'What is the time complexity of binary search?',
      category: 'Programming',
      options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'],
      correctAnswer: 1
    },
    {
      id: 'sd-2',
      question: 'Which principle states that a class should have only one reason to change?',
      category: 'Logical Thinking',
      options: ['Open/Closed Principle', 'Single Responsibility Principle', 'Liskov Substitution Principle', 'Interface Segregation Principle'],
      correctAnswer: 1
    },
    {
      id: 'sd-3',
      question: 'What is the main purpose of version control systems like Git?',
      category: 'Problem Solving',
      options: ['Code compilation', 'Tracking changes and collaboration', 'Database management', 'Network security'],
      correctAnswer: 1
    },
    {
      id: 'sd-4',
      question: 'Which data structure uses LIFO (Last In First Out) principle?',
      category: 'Programming',
      options: ['Queue', 'Stack', 'Array', 'Linked List'],
      correctAnswer: 1
    },
    {
      id: 'sd-5',
      question: 'What is a RESTful API?',
      category: 'Programming',
      options: ['A database type', 'A web service architecture', 'A programming language', 'An operating system'],
      correctAnswer: 1
    }
  ],
  'Cyber Security': [
    {
      id: 'cs-1',
      question: 'What is the purpose of encryption?',
      category: 'Security',
      options: ['To speed up data transfer', 'To protect data confidentiality', 'To compress files', 'To format data'],
      correctAnswer: 1
    },
    {
      id: 'cs-2',
      question: 'What is a firewall?',
      category: 'Security',
      options: ['A type of virus', 'Network security system', 'A database', 'A programming language'],
      correctAnswer: 1
    },
    {
      id: 'cs-3',
      question: 'What does phishing attempt to do?',
      category: 'Problem Solving',
      options: ['Improve network speed', 'Steal sensitive information', 'Fix software bugs', 'Encrypt data'],
      correctAnswer: 1
    },
    {
      id: 'cs-4',
      question: 'What is two-factor authentication?',
      category: 'Security',
      options: ['Using two passwords', 'Two forms of verification', 'Two user accounts', 'Two devices'],
      correctAnswer: 1
    },
    {
      id: 'cs-5',
      question: 'What is a DDoS attack?',
      category: 'Problem Solving',
      options: ['Data deletion', 'Overwhelming a service with traffic', 'Stealing passwords', 'Encrypting files'],
      correctAnswer: 1
    }
  ],
  Medicine: [
    {
      id: 'med-1',
      question: 'What is the primary function of red blood cells?',
      category: 'Biology',
      options: ['Fight infection', 'Carry oxygen', 'Clot blood', 'Produce hormones'],
      correctAnswer: 1
    },
    {
      id: 'med-2',
      question: 'What is the normal human body temperature in Celsius?',
      category: 'Healthcare',
      options: ['35°C', '37°C', '39°C', '41°C'],
      correctAnswer: 1
    },
    {
      id: 'med-3',
      question: 'What is the first step in basic life support (BLS)?',
      category: 'Patient Care',
      options: ['Check breathing', 'Call for help', 'Start chest compressions', 'Check pulse'],
      correctAnswer: 1
    },
    {
      id: 'med-4',
      question: 'Which organ is responsible for filtering blood?',
      category: 'Biology',
      options: ['Heart', 'Lungs', 'Kidneys', 'Liver'],
      correctAnswer: 2
    },
    {
      id: 'med-5',
      question: 'What is the purpose of vaccination?',
      category: 'Healthcare',
      options: ['To cure diseases', 'To prevent diseases', 'To diagnose diseases', 'To treat symptoms'],
      correctAnswer: 1
    }
  ],
  Business: [
    {
      id: 'biz-1',
      question: 'What is the primary goal of a business?',
      category: 'Management',
      options: ['To hire employees', 'To generate profit', 'To pay taxes', 'To increase expenses'],
      correctAnswer: 1
    },
    {
      id: 'biz-2',
      question: 'What does ROI stand for?',
      category: 'Finance',
      options: ['Return on Investment', 'Rate of Interest', 'Risk of Inflation', 'Revenue on Income'],
      correctAnswer: 0
    },
    {
      id: 'biz-3',
      question: 'What is a SWOT analysis used for?',
      category: 'Management',
      options: ['Financial planning', 'Strategic planning', 'Marketing research', 'Product development'],
      correctAnswer: 1
    },
    {
      id: 'biz-4',
      question: 'What is the role of a CEO?',
      category: 'Leadership',
      options: ['Managing daily operations', 'Setting overall strategy', 'Handling customer service', 'Managing IT systems'],
      correctAnswer: 1
    },
    {
      id: 'biz-5',
      question: 'What is a balance sheet?',
      category: 'Finance',
      options: ['Income statement', 'Financial position statement', 'Cash flow statement', 'Profit and loss statement'],
      correctAnswer: 1
    }
  ],
  Teaching: [
    {
      id: 'teach-1',
      question: 'What is the primary role of a teacher?',
      category: 'Education',
      options: ['To assign homework', 'To facilitate learning', 'To grade exams', 'To maintain discipline'],
      correctAnswer: 1
    },
    {
      id: 'teach-2',
      question: 'What is scaffolding in education?',
      category: 'Education',
      options: ['Building structures', 'Supporting learning process', 'Classroom decoration', 'Student punishment'],
      correctAnswer: 1
    },
    {
      id: 'teach-3',
      question: 'What is formative assessment?',
      category: 'Education',
      options: ['Final exam', 'Ongoing assessment for learning', 'Grading system', 'Parent meeting'],
      correctAnswer: 1
    },
    {
      id: 'teach-4',
      question: 'What is differentiated instruction?',
      category: 'Education',
      options: ['Teaching different subjects', 'Tailoring instruction to student needs', 'Separate classes', 'Standardized testing'],
      correctAnswer: 1
    },
    {
      id: 'teach-5',
      question: 'What is the purpose of a lesson plan?',
      category: 'Education',
      options: ['To waste time', 'To organize teaching activities', 'To impress administrators', 'To fill paperwork'],
      correctAnswer: 1
    }
  ],
  Law: [
    {
      id: 'law-1',
      question: 'What is the purpose of a constitution?',
      category: 'Legal',
      options: ['To punish criminals', 'To establish framework of government', 'To collect taxes', 'To regulate businesses'],
      correctAnswer: 1
    },
    {
      id: 'law-2',
      question: 'What is civil law primarily concerned with?',
      category: 'Legal',
      options: ['Criminal offenses', 'Disputes between individuals', 'Government actions', 'International relations'],
      correctAnswer: 1
    },
    {
      id: 'law-3',
      question: 'What is the role of a judge?',
      category: 'Legal',
      options: ['To prosecute cases', 'To defend clients', 'To interpret and apply law', 'To write laws'],
      correctAnswer: 2
    },
    {
      id: 'law-4',
      question: 'What is due process?',
      category: 'Legal',
      options: ['Speedy trial', 'Fair treatment through legal system', 'Free legal aid', 'Jury trial'],
      correctAnswer: 1
    },
    {
      id: 'law-5',
      question: 'What is a contract?',
      category: 'Legal',
      options: ['A verbal agreement', 'A legally binding agreement', 'A casual promise', 'A written document only'],
      correctAnswer: 1
    }
  ],
  Design: [
    {
      id: 'design-1',
      question: 'What is the primary purpose of user interface design?',
      category: 'Design',
      options: ['To make things look pretty', 'To make products usable', 'To increase file size', 'To add animations'],
      correctAnswer: 1
    },
    {
      id: 'design-2',
      question: 'What is the golden ratio in design?',
      category: 'Design',
      options: ['A color scheme', 'A mathematical proportion', 'A font size', 'A layout grid'],
      correctAnswer: 1
    },
    {
      id: 'design-3',
      question: 'What is the purpose of a wireframe?',
      category: 'Design',
      options: ['Final design', 'Low-fidelity layout', 'Color palette', 'Typography selection'],
      correctAnswer: 1
    },
    {
      id: 'design-4',
      question: 'What does UX stand for?',
      category: 'Design',
      options: ['User Experience', 'User Excellence', 'Universal Design', 'User Interface'],
      correctAnswer: 0
    },
    {
      id: 'design-5',
      question: 'What is the rule of thirds in photography?',
      category: 'Design',
      options: ['Using three colors', 'Compositional guideline', 'Three lighting sources', 'Three camera angles'],
      correctAnswer: 1
    }
  ],
  'Government Jobs': [
    {
      id: 'gov-1',
      question: 'What is the primary function of a civil service?',
      category: 'Administration',
      options: ['To make laws', 'To implement government policies', 'To judge elections', 'To collect taxes only'],
      correctAnswer: 1
    },
    {
      id: 'gov-2',
      question: 'What is the purpose of public administration?',
      category: 'Administration',
      options: ['Private business management', 'Government policy implementation', 'Political campaigning', 'Military operations'],
      correctAnswer: 1
    },
    {
      id: 'gov-3',
      question: 'What is a public policy?',
      category: 'Administration',
      options: ['A private decision', 'A government action plan', 'A business strategy', 'A personal opinion'],
      correctAnswer: 1
    },
    {
      id: 'gov-4',
      question: 'What is the role of a bureaucrat?',
      category: 'Administration',
      options: ['To make political decisions', 'To administer government programs', 'To run for office', 'To lobby for laws'],
      correctAnswer: 1
    },
    {
      id: 'gov-5',
      question: 'What is accountability in public service?',
      category: 'Administration',
      options: ['Being popular', 'Answering for actions and decisions', 'Working long hours', 'Having a high salary'],
      correctAnswer: 1
    }
  ]
};

/**
 * Generate assessment questions based on career interests
 * @param {Array} careerInterests - Array of selected career interests
 * @param {Number} totalQuestions - Total number of questions to generate (default: 10)
 * @returns {Array} Array of questions
 */
const generateQuestions = (careerInterests, totalQuestions = 10) => {
  if (!careerInterests || careerInterests.length === 0) {
    // Return default questions if no interests selected
    const defaultQuestions = questionBank['Software Development'];
    return shuffleArray(defaultQuestions).slice(0, totalQuestions);
  }

  let allQuestions = [];

  // Collect questions from all selected interests
  careerInterests.forEach(interest => {
    if (questionBank[interest]) {
      allQuestions = [...allQuestions, ...questionBank[interest]];
    }
  });

  // If no questions found, use default
  if (allQuestions.length === 0) {
    const defaultQuestions = questionBank['Software Development'];
    return shuffleArray(defaultQuestions).slice(0, totalQuestions);
  }

  // Shuffle and select required number of questions
  const shuffled = shuffleArray(allQuestions);
  
  // If we have enough questions, return the required amount
  if (shuffled.length >= totalQuestions) {
    return shuffled.slice(0, totalQuestions);
  }

  // If not enough questions, repeat questions to reach total
  while (shuffled.length < totalQuestions) {
    shuffled.push(...shuffleArray(allQuestions));
  }

  return shuffled.slice(0, totalQuestions);
};

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Calculate assessment score
 * @param {Array} questions - Array of questions
 * @param {Array} answers - Array of user answers
 * @returns {Object} Score object with score, totalQuestions, and percentage
 */
const calculateScore = (questions, answers) => {
  let correctAnswers = 0;

  answers.forEach(answer => {
    const question = questions.find(q => q.id === answer.questionId);
    if (question && question.correctAnswer === answer.selectedOption) {
      correctAnswers++;
    }
  });

  const totalQuestions = questions.length;
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);

  return {
    score: correctAnswers,
    totalQuestions,
    percentage
  };
};

module.exports = {
  generateQuestions,
  calculateScore,
  questionBank
};
