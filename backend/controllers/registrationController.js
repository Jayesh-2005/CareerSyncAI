const User = require('../models/User');
const { hashPassword } = require('../utils/hash');

// @desc    Complete student registration
// @route   POST /api/registration/complete
// @access  Public
const completeRegistration = async (req, res) => {
  try {
    const {
      // Step 1: Basic Information
      name,
      email,
      password,

      // Step 2: 10th Grade Details
      education10th,

      // Step 3: 12th Grade Details
      education12th,

      // Step 4: Career Interests
      careerInterests,

      // Step 5: Skill Ratings
      skillRatings,
    } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Validate Step 2: 10th Grade Details
    if (education10th) {
      if (!education10th.schoolName) {
        return res.status(400).json({ message: '10th grade school name is required' });
      }
      if (!education10th.overallPercentage || education10th.overallPercentage < 0 || education10th.overallPercentage > 100) {
        return res.status(400).json({ message: '10th grade overall percentage must be between 0 and 100' });
      }
      if (!education10th.subjects || education10th.subjects.length === 0) {
        return res.status(400).json({ message: 'At least one 10th grade subject is required' });
      }
      // Validate each subject
      for (const subject of education10th.subjects) {
        if (!subject.subjectName) {
          return res.status(400).json({ message: 'Subject name is required' });
        }
        if (subject.subjectMark === undefined || subject.subjectMark < 0 || subject.subjectMark > 100) {
          return res.status(400).json({ message: 'Subject mark must be between 0 and 100' });
        }
      }
    }

    // Validate Step 3: 12th Grade Details
    if (education12th) {
      if (!education12th.schoolName) {
        return res.status(400).json({ message: '12th grade school name is required' });
      }
      if (!education12th.stream) {
        return res.status(400).json({ message: '12th grade stream is required' });
      }
      if (!education12th.overallPercentage || education12th.overallPercentage < 0 || education12th.overallPercentage > 100) {
        return res.status(400).json({ message: '12th grade overall percentage must be between 0 and 100' });
      }
      if (!education12th.subjects || education12th.subjects.length === 0) {
        return res.status(400).json({ message: 'At least one 12th grade subject is required' });
      }
      // Validate each subject
      for (const subject of education12th.subjects) {
        if (!subject.subjectName) {
          return res.status(400).json({ message: 'Subject name is required' });
        }
        if (subject.subjectMark === undefined || subject.subjectMark < 0 || subject.subjectMark > 100) {
          return res.status(400).json({ message: 'Subject mark must be between 0 and 100' });
        }
      }
    }

    // Validate Step 4: Career Interests
    if (!careerInterests || careerInterests.length === 0) {
      return res.status(400).json({ message: 'At least one career interest is required' });
    }
    const validInterests = ['AI', 'Software Development', 'Cyber Security', 'Medicine', 'Business', 'Teaching', 'Law', 'Design', 'Government Jobs'];
    for (const interest of careerInterests) {
      if (!validInterests.includes(interest)) {
        return res.status(400).json({ message: `Invalid career interest: ${interest}` });
      }
    }

    // Step 5: Skill Ratings - Set default values if not provided
    if (!skillRatings) {
      skillRatings = {
        communication: 3,
        leadership: 3,
        problemSolving: 3,
        programming: 3,
        creativity: 3,
        analyticalThinking: 3,
        teamwork: 3
      };
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Calculate profile completion
    let completedFields = 0;
    const totalFields = 5; // Basic info, 10th, 12th, interests, skills

    if (name && email && password) completedFields++;
    if (education10th && education10th.schoolName) completedFields++;
    if (education12th && education12th.schoolName) completedFields++;
    if (careerInterests && careerInterests.length > 0) completedFields++;
    if (skillRatings) completedFields++;

    const profileCompletion = Math.round((completedFields / totalFields) * 100);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'student',
      education10th,
      education12th,
      careerInterests,
      skillRatings,
      profileCompletion,
      registrationCompleted: true,
    });

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileCompletion: user.profileCompletion,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: error.message || 'Registration failed' });
  }
};

// @desc    Update registration step (for multi-step form)
// @route   PUT /api/registration/step/:stepNumber
// @access  Private
const updateRegistrationStep = async (req, res) => {
  try {
    const { stepNumber } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    switch (stepNumber) {
      case '1':
        // Step 1: Basic Information (already handled by register)
        break;

      case '2':
        // Step 2: 10th Grade Details
        const { education10th } = req.body;
        if (!education10th) {
          return res.status(400).json({ message: '10th grade details are required' });
        }
        if (!education10th.schoolName) {
          return res.status(400).json({ message: 'School name is required' });
        }
        user.education10th = education10th;
        break;

      case '3':
        // Step 3: 12th Grade Details
        const { education12th } = req.body;
        if (!education12th) {
          return res.status(400).json({ message: '12th grade details are required' });
        }
        if (!education12th.schoolName) {
          return res.status(400).json({ message: 'School name is required' });
        }
        if (!education12th.stream) {
          return res.status(400).json({ message: 'Stream is required' });
        }
        user.education12th = education12th;
        break;

      case '4':
        // Step 4: Career Interests
        const { careerInterests } = req.body;
        if (!careerInterests || careerInterests.length === 0) {
          return res.status(400).json({ message: 'At least one career interest is required' });
        }
        user.careerInterests = careerInterests;
        break;

      case '5':
        // Step 5: Skill Ratings
        const { skillRatings } = req.body;
        if (!skillRatings) {
          return res.status(400).json({ message: 'Skill ratings are required' });
        }
        user.skillRatings = skillRatings;
        user.registrationCompleted = true;
        break;

      default:
        return res.status(400).json({ message: 'Invalid step number' });
    }

    // Update profile completion
    let completedFields = 0;
    const totalFields = 5;

    if (user.name && user.email) completedFields++;
    if (user.education10th && user.education10th.schoolName) completedFields++;
    if (user.education12th && user.education12th.schoolName) completedFields++;
    if (user.careerInterests && user.careerInterests.length > 0) completedFields++;
    if (user.skillRatings) completedFields++;

    user.profileCompletion = Math.round((completedFields / totalFields) * 100);

    await user.save();

    res.json({
      success: true,
      message: `Step ${stepNumber} updated successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileCompletion: user.profileCompletion,
        registrationCompleted: user.registrationCompleted,
      },
    });
  } catch (error) {
    console.error('Update step error:', error);
    res.status(500).json({ message: error.message || 'Failed to update registration step' });
  }
};

module.exports = {
  completeRegistration,
  updateRegistrationStep,
};
