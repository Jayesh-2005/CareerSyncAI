const User = require('../models/User');

const saveAcademicDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const payload = req.body;
    user.education10th = user.education10th || {};
    user.education12th = user.education12th || {};

    if (payload.board) {
      user.education12th.board = payload.board;
    }
    if (payload.stream) {
      user.education12th.stream = payload.stream;
    }
    if (payload.english !== undefined) user.education12th.english = payload.english;
    if (payload.physics !== undefined) user.education12th.physics = payload.physics;
    if (payload.chemistry !== undefined) user.education12th.chemistry = payload.chemistry;
    if (payload.mathematics !== undefined) user.education12th.mathematics = payload.mathematics;
    if (payload.biology !== undefined) user.education12th.biology = payload.biology;
    if (payload.computerScience !== undefined) user.education12th.computerScience = payload.computerScience;
    if (payload.tamilLanguage !== undefined) user.education12th.tamilLanguage = payload.tamilLanguage;
    if (payload.tamilOrElective !== undefined) user.education12th.tamilOrElective = payload.tamilOrElective;
    if (payload.businessMaths !== undefined) user.education12th.businessMaths = payload.businessMaths;
    if (payload.computerApplications !== undefined) user.education12th.computerApplications = payload.computerApplications;
    if (payload.zoology !== undefined) user.education12th.zoology = payload.zoology;
    if (payload.botany !== undefined) user.education12th.botany = payload.botany;
    if (payload.economics !== undefined) user.education12th.economics = payload.economics;
    if (payload.accountancy !== undefined) user.education12th.accountancy = payload.accountancy;
    if (payload.businessStudies !== undefined) user.education12th.businessStudies = payload.businessStudies;
    if (payload.history !== undefined) user.education12th.history = payload.history;
    if (payload.commerce !== undefined) user.education12th.commerce = payload.commerce;
    if (payload.communicationSkill !== undefined) user.education12th.communicationSkill = payload.communicationSkill;
    if (payload.problemSolving !== undefined) user.education12th.problemSolving = payload.problemSolving;

    user.profileCompletion = Math.max(user.profileCompletion || 0, 50);
    await user.save();

    res.json({ success: true, message: 'Academic details saved', user: { id: user._id, profileCompletion: user.profileCompletion } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ success: true, profile: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { saveAcademicDetails, getStudentProfile };
