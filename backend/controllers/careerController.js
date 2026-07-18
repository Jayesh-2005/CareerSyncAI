const CareerProfile = require('../models/CareerProfile');

// @desc    Get all career profiles
// @route   GET /api/careers
// @access  Public
const getAllCareers = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const careers = await CareerProfile.find({ isActive: true })
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CareerProfile.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      count: careers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: careers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching careers',
      error: error.message,
    });
  }
};

// @desc    Get single career profile by ID
// @route   GET /api/careers/:id
// @access  Public
const getCareerById = async (req, res) => {
  try {
    const career = await CareerProfile.findById(req.params.id);

    if (!career || !career.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Career profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: career,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid career ID',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching career',
      error: error.message,
    });
  }
};

// @desc    Create new career profile
// @route   POST /api/careers
// @access  Private (Admin)
const createCareer = async (req, res) => {
  try {
    const career = await CareerProfile.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Career profile created successfully',
      data: career,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Career with this name already exists',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error creating career',
      error: error.message,
    });
  }
};

// @desc    Update career profile
// @route   PUT /api/careers/:id
// @access  Private (Admin)
const updateCareer = async (req, res) => {
  try {
    const career = await CareerProfile.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career profile not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Career profile updated successfully',
      data: career,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid career ID',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating career',
      error: error.message,
    });
  }
};

// @desc    Delete career profile
// @route   DELETE /api/careers/:id
// @access  Private (Admin)
const deleteCareer = async (req, res) => {
  try {
    const career = await CareerProfile.findByIdAndDelete(req.params.id);

    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career profile not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Career profile deleted successfully',
      data: {},
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid career ID',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error deleting career',
      error: error.message,
    });
  }
};

// @desc    Get careers by category
// @route   GET /api/careers/category/:category
// @access  Public
const getCareersByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const careers = await CareerProfile.find({
      careerCategory: category,
      isActive: true,
    })
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CareerProfile.countDocuments({
      careerCategory: category,
      isActive: true,
    });

    if (careers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No careers found in this category',
      });
    }

    res.status(200).json({
      success: true,
      count: careers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: careers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching careers by category',
      error: error.message,
    });
  }
};

// @desc    Search careers by keyword
// @route   GET /api/careers/search
// @access  Public
const searchCareers = async (req, res) => {
  try {
    const { keyword, page = 1, limit = 10 } = req.query;

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Search keyword is required',
      });
    }

    const careers = await CareerProfile.find({
      $or: [
        { careerName: { $regex: keyword, $options: 'i' } },
        { careerDescription: { $regex: keyword, $options: 'i' } },
        { careerOverview: { $regex: keyword, $options: 'i' } },
        { industry: { $regex: keyword, $options: 'i' } },
        { jobRoles: { $regex: keyword, $options: 'i' } },
      ],
      isActive: true,
    })
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CareerProfile.countDocuments({
      $or: [
        { careerName: { $regex: keyword, $options: 'i' } },
        { careerDescription: { $regex: keyword, $options: 'i' } },
        { careerOverview: { $regex: keyword, $options: 'i' } },
        { industry: { $regex: keyword, $options: 'i' } },
        { jobRoles: { $regex: keyword, $options: 'i' } },
      ],
      isActive: true,
    });

    res.status(200).json({
      success: true,
      count: careers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: careers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching careers',
      error: error.message,
    });
  }
};

module.exports = {
  getAllCareers,
  getCareerById,
  createCareer,
  updateCareer,
  deleteCareer,
  getCareersByCategory,
  searchCareers,
};
