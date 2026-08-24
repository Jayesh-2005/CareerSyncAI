const CareerProfile = require('../models/CareerProfile');
const careerCatalog = require('../data/careerCatalog');
const collegeCatalog = require('../data/collegeCatalog');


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

const getCareerRoadmap = async (req, res) => {
  try {
    const careerName = req.params.career;
    const career = careerCatalog[careerName];
    if (!career) {
      return res.status(404).json({ success: false, message: 'Career roadmap not found' });
    }
    res.status(200).json({
      success: true,
      roadmap: career.roadmap,
      duration: career.duration,
      displayName: career.displayName
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getCareerColleges = async (req, res) => {
  try {
    const careerName = req.params.career;
    const user = req.user;

    // Validate career exists in careerCatalog
    const careerExists = careerCatalog[careerName] || Object.values(careerCatalog).some(c => c.displayName === careerName);
    if (!careerExists) {
      return res.status(200).json({ success: true, colleges: [], message: 'Unsupported career' });
    }

    // Retrieve country, state, and city parameters from the request query or user profile
    const query = req.query || {};
    const reqCountry = (query.country !== undefined ? query.country : (user?.preferredLocation?.country || '')).trim();
    const reqState = (query.state !== undefined ? query.state : (user?.preferredLocation?.state || '')).trim();
    const reqCity = (query.city !== undefined ? query.city : (user?.preferredLocation?.city || '')).trim();

    const cleanParam = (val) => {
      if (!val) return '';
      const v = val.toLowerCase().trim();
      if (v.includes('all ') || v === 'all') return '';
      return val.trim();
    };

    const targetCountry = cleanParam(reqCountry);
    const targetState = cleanParam(reqState);
    const targetCity = cleanParam(reqCity);

    // Filter colleges offering this exact career
    let matched = collegeCatalog.filter(c => c.courses.includes(careerName));

    if (user && user.education12th) {
      const edu = user.education12th;
      const stream = (edu.stream || 'Science').trim();
      
      // Helper to normalize stream
      const normalizeStream = (str) => {
        const s = str.toUpperCase();
        if (s.includes('SCIENCE') && !s.includes('PURE') && !s.includes('BIOLOGY')) {
          return 'PCMCS';
        }
        if (s.includes('BIOLOGY') || s.includes('PURE') || s.includes('PCMB') || s.includes('PCB')) {
          return 'PCMBZ';
        }
        return 'NON_SCIENCE';
      };
      
      const normStream = normalizeStream(stream);

      // Filter based on stream eligibility rules
      matched = matched.filter(c => {
        // Medical / Bio
        if (careerName === "MBBS — Medicine" || careerName === "B.Sc. Nursing" || careerName === "B.Pharm" || careerName === "Biotechnology") {
          return normStream === "PCMBZ";
        }
        // Engineering / Science / Tech
        if (careerName === "B.Tech / B.E. — Computer Science & IT" || careerName === "B.Sc. Computer Science" || careerName === "B.Sc. Data Science" || careerName === "BCA" || careerName === "B.Tech Electronics") {
          return normStream === "PCMCS" || normStream === "PCMBZ";
        }
        // Commerce
        if (careerName === "B.Com" || careerName === "CA" || careerName === "CMA" || careerName === "CS" || careerName === "Banking / Finance") {
          return normStream === "NON_SCIENCE";
        }
        // Arts / Humanities
        if (careerName === "BA English" || careerName === "BA Economics" || careerName === "BA History" || careerName === "BA Political Science" || careerName === "Journalism / Mass Communication" || careerName === "Psychology" || careerName === "Social Work") {
          return normStream === "NON_SCIENCE";
        }
        return true;
      });

      // Filter based on subject marks eligibility rules
      matched = matched.filter(c => {
        const overall = edu.overallPercentage || 0;
        const math = Math.max(edu.mathematics || 0, edu.businessMaths || 0);
        const phy = edu.physics || 0;
        const chem = edu.chemistry || 0;
        const bio = Math.max(edu.biology || 0, edu.zoology || 0, edu.botany || 0);

        const cid = c.collegeId || c.college_id || '';
        // Specific college rules
        if (cid === "iit_madras" || cid === "iit_delhi" || cid === "nit_trichy") {
          if (math === 0 || phy === 0 || chem === 0) return false;
          const pcm = (phy + chem + math) / 3;
          if (pcm < 75 || overall < 75) return false;
        }
        if (cid === "bits_pilani") {
          if (math < 60 || phy < 60 || chem < 60 || overall < 75) return false;
        }
        if (cid === "vit_vellore") {
          if (overall < 60) return false;
        }
        if (cid === "aiims_delhi") {
          if (phy === 0 || chem === 0 || bio === 0) return false;
          const pcb = (phy + chem + bio) / 3;
          if (pcb < 60 || overall < 60) return false;
        }
        if (cid === "cmc_vellore") {
          if (phy === 0 || chem === 0 || bio === 0) return false;
          const pcb = (phy + chem + bio) / 3;
          if (pcb < 50 || overall < 50) return false;
        }
        if (cid === "srcc_delhi") {
          if (math < 60) return false;
        }
        if (cid === "christ_bengaluru" || cid === "tiss_mumbai") {
          if (overall < 50) return false;
        }
        return true;
      });
    }

    // Apply strict filtering if filters are explicitly requested via query parameters
    const hasQueryFilter = query.city || query.state || query.country;
    if (hasQueryFilter) {
      if (targetCountry) {
        matched = matched.filter(c => (c.country || 'India').toLowerCase() === targetCountry.toLowerCase());
      }
      if (targetState) {
        matched = matched.filter(c => (c.state || '').toLowerCase() === targetState.toLowerCase());
      }
      if (targetCity) {
        matched = matched.filter(c => (c.city || c.location || '').toLowerCase() === targetCity.toLowerCase());
      }
    }

    // Calculate scoring for each matched college
    const scoredColleges = matched.map(c => {
      let score = 0;
      
      // 1. Career match base (40%)
      score += 40;
      
      // 2. Academic eligibility base (25%)
      score += 25;
      
      let locationMatchLabel = '🇮🇳 Same Country';
      let locationMatch = 'country';
      
      // 3. Country match (5%)
      const cCountry = c.country || 'India';
      if (targetCountry && cCountry.toLowerCase() === targetCountry.toLowerCase()) {
        score += 5;
      } else if (!targetCountry) {
        score += 5;
      }
      
      // 4. State match (10%)
      const cState = c.state || '';
      if (targetState && cState.toLowerCase() === targetState.toLowerCase()) {
        score += 10;
        locationMatchLabel = '🏛️ Same State';
        locationMatch = 'state';
      }
      
      // 5. City match (20%)
      const cCity = c.city || c.location || '';
      if (targetCity && cCity.toLowerCase() === targetCity.toLowerCase()) {
        score += 20;
        locationMatchLabel = '⭐ Preferred Location Match';
        locationMatch = 'city';
      }

      // Tie breaker: Government colleges (+2%)
      if (c.collegeType === 'Government') {
        score += 2;
      }

      // Generate explanation
      let whyRecommended = `Recommended because it offers ${c.degree} ${c.course || careerName}, matches your selected career path, satisfies your academic eligibility`;
      if (targetCity && cCity.toLowerCase() === targetCity.toLowerCase()) {
        whyRecommended += `, and is located in your preferred city (${cCity})`;
      } else if (targetState && cState.toLowerCase() === targetState.toLowerCase()) {
        whyRecommended += `, and is located in your preferred state (${cState})`;
      } else {
        whyRecommended += `, and is located in ${cCity}, ${cState}`;
      }
      whyRecommended += `.`;

      return {
        ...c,
        locationMatchLabel,
        locationMatch,
        matchScore: Math.min(100, Math.round(score)),
        whyRecommended
      };
    });

    // Sort by matchScore in descending order, government/alphabetical tie breaker
    scoredColleges.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      if (a.collegeType === 'Government' && b.collegeType !== 'Government') return -1;
      if (a.collegeType !== 'Government' && b.collegeType === 'Government') return 1;
      return a.collegeName.localeCompare(b.collegeName);
    });

    const top5 = scoredColleges.slice(0, 5).map(c => ({
      collegeId: c.collegeId || c.college_id,
      college_id: c.college_id || c.collegeId,
      collegeName: c.collegeName,
      college_name: c.college_name || c.collegeName,
      location: c.location,
      city: c.city || c.location,
      state: c.state,
      collegeType: c.collegeType,
      college_type: c.college_type || c.collegeType,
      courses: c.courses,
      branches: c.branches,
      eligibility: c.eligibility,
      eligibility_summary: c.eligibility_summary || c.eligibility,
      admissionRoute: c.admissionRoute,
      admission_route: c.admission_route || c.admissionRoute,
      entranceExams: c.entranceExams,
      officialWebsite: c.officialWebsite || c.official_website,
      official_website: c.official_website || c.officialWebsite,
      course: c.course,
      degree: c.degree,
      locationMatchLabel: c.locationMatchLabel,
      locationMatch: c.locationMatch,
      matchScore: c.matchScore,
      whyRecommended: c.whyRecommended
    }));

    res.status(200).json({
      success: true,
      colleges: top5
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getCareerSkills = async (req, res) => {
  try {
    const careerName = req.params.career;
    const career = careerCatalog[careerName];
    if (!career) {
      return res.status(404).json({ success: false, message: 'Career skills not found' });
    }
    res.status(200).json({
      success: true,
      skills: career.skills
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getCareerByNameOrId = async (req, res) => {
  const param = req.params.career;
  if (param.match(/^[0-9a-fA-F]{24}$/)) {
    // Delegate to original getCareerById lookup
    req.params.id = param;
    return getCareerById(req, res);
  }

  try {
    const career = careerCatalog[param];
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career profile not found in catalog',
      });
    }
    res.status(200).json({
      success: true,
      data: career,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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
  getCareerRoadmap,
  getCareerColleges,
  getCareerSkills,
  getCareerByNameOrId
};
