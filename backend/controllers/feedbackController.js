const Feedback = require('../models/Feedback');

// @desc    Submit new feedback
// @route   POST /api/feedback
// @access  Private (Authenticated users)
const submitFeedback = async (req, res) => {
  try {
    const { rating, category, message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Feedback message is required.' });
    }

    const feedback = await Feedback.create({
      user: req.user._id,
      userName: req.user.name || 'Anonymous User',
      userEmail: req.user.email,
      rating: Number(rating) || 5,
      category: category || 'General',
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been submitted successfully.',
      feedback,
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ message: error.message || 'Failed to submit feedback' });
  }
};

// @desc    Get all feedback submissions
// @route   GET /api/feedback
// @access  Private (Admin only)
const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedbacks.length,
      feedbacks,
    });
  } catch (error) {
    console.error('Get feedbacks error:', error);
    res.status(500).json({ message: error.message || 'Failed to retrieve feedbacks' });
  }
};

// @desc    Update feedback status (e.g. mark Reviewed)
// @route   PATCH /api/feedback/:id/status
// @access  Private (Admin only)
const updateFeedbackStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback record not found.' });
    }

    feedback.status = status || 'Reviewed';
    await feedback.save();

    res.json({
      success: true,
      message: 'Feedback status updated.',
      feedback,
    });
  } catch (error) {
    console.error('Update feedback status error:', error);
    res.status(500).json({ message: error.message || 'Failed to update feedback status' });
  }
};

module.exports = {
  submitFeedback,
  getAllFeedbacks,
  updateFeedbackStatus,
};
