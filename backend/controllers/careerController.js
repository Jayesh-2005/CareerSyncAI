const CareerProfile = require('../models/CareerProfile');
const Prediction = require('../models/Prediction');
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

/**
 * Generic data-driven academic cutoff evaluator based on college catalog metadata.
 */
const checkAcademicCutoff = (college, edu) => {
  if (!edu) return true;
  const cutoff = college.academicCutoff;
  if (!cutoff) return true;

  const overall = Number(edu.overallPercentage || 0);
  const math = Math.max(Number(edu.mathematics || 0), Number(edu.businessMaths || 0));
  const phy = Number(edu.physics || 0);
  const chem = Number(edu.chemistry || 0);
  const bio = Math.max(Number(edu.biology || 0), Number(edu.zoology || 0), Number(edu.botany || 0));

  const scores = {
    mathematics: math,
    physics: phy,
    chemistry: chem,
    biology: bio,
    overall
  };

  // 1. Minimum overall percentage cutoff
  if (cutoff.minOverall && overall < cutoff.minOverall) {
    return false;
  }

  // 2. Required subjects must be studied / non-zero
  if (cutoff.requiredSubjects && Array.isArray(cutoff.requiredSubjects)) {
    for (const subj of cutoff.requiredSubjects) {
      if ((scores[subj] || 0) <= 0) {
        return false;
      }
    }
  }

  // 3. Subject-specific minimum scores
  if (cutoff.minSubjects) {
    for (const [subj, minVal] of Object.entries(cutoff.minSubjects)) {
      if ((scores[subj] || 0) < minVal) {
        return false;
      }
    }
  }

  // 4. Group average thresholds (e.g. PCM, PCB)
  if (cutoff.minGroup) {
    const { group, minScore } = cutoff.minGroup;
    if (group === 'PCM') {
      if (phy <= 0 || chem <= 0 || math <= 0) return false;
      const pcmAvg = (phy + chem + math) / 3;
      if (pcmAvg < minScore) return false;
    } else if (group === 'PCB') {
      if (phy <= 0 || chem <= 0 || bio <= 0) return false;
      const pcbAvg = (phy + chem + bio) / 3;
      if (pcbAvg < minScore) return false;
    }
  }

  return true;
};

const careerAspirationMapping = {
  'accountant': 'B.Com',
  'banker': 'Banking / Finance',
  'business owner': 'BBA — Business Administration',
  'real estate developer': 'BBA — Business Administration',
  'doctor': 'MBBS — Medicine',
  'game developer': 'B.Tech / B.E. — Computer Science & IT',
  'government officer': 'BA Political Science',
  'software engineer': 'B.Tech / B.E. — Computer Science & IT',
  'stock investor': 'Banking / Finance',
  'writer': 'BA English'
};

/**
 * Resolves any student recommendation, alias, career aspiration, or course shorthand
 * into the canonical course key matching careerCatalog and collegeCatalog.
 */
const resolveToCanonicalCourse = (input) => {
  if (!input || typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  // 1. Direct key match in careerCatalog
  if (careerCatalog[raw]) return raw;

  // 2. Case-insensitive key match in careerCatalog
  for (const key of Object.keys(careerCatalog)) {
    if (key.toLowerCase() === lower) return key;
  }

  // 3. Match displayName in careerCatalog
  for (const [key, entry] of Object.entries(careerCatalog)) {
    if (entry.displayName && entry.displayName.toLowerCase() === lower) return key;
  }

  // 4. Match collegeCourseMapping in careerCatalog
  for (const [key, entry] of Object.entries(careerCatalog)) {
    if (entry.collegeCourseMapping && entry.collegeCourseMapping.some(m => m.toLowerCase() === lower)) {
      return key;
    }
  }

  // 5. Match career aspirations compatibility
  if (careerAspirationMapping[lower]) {
    return careerAspirationMapping[lower];
  }

  // 6. Match jobRoles in careerCatalog
  for (const [key, entry] of Object.entries(careerCatalog)) {
    if (entry.jobRoles && entry.jobRoles.some(r => r.toLowerCase() === lower)) {
      return key;
    }
  }

  // 7. Equivalence aliases for common course terms
  if (lower === 'bba' || lower.startsWith('bba ') || lower.startsWith('bba-') || lower === 'bba — business administration') {
    return 'BBA — Business Administration';
  }
  if (lower === 'b.com' || lower === 'bcom' || lower.startsWith('b.com ') || lower.startsWith('bcom ') || lower === 'commerce') {
    return 'B.Com';
  }
  if (lower.includes('b.tech cse') || lower.includes('b.tech it') || lower.includes('computer science & it') || lower === 'cse' || lower.includes('b.tech / b.e')) {
    return 'B.Tech / B.E. — Computer Science & IT';
  }
  if (lower === 'mbbs' || lower.startsWith('mbbs ') || lower === 'medicine') {
    return 'MBBS — Medicine';
  }

  // 8. Partial / substring match against careerCatalog keys (only for length > 3 to avoid matching 2-letter codes like 'CS' or 'CA')
  for (const key of Object.keys(careerCatalog)) {
    if (key.length > 3 && lower.length > 3) {
      if (key.toLowerCase().includes(lower) || lower.includes(key.toLowerCase())) {
        return key;
      }
    }
  }

  return null;
};

const getCareerColleges = async (req, res) => {
  try {
    const rawCareerName = req.params.career;
    const user = req.user;

    // Resolve to canonical course
    const canonicalCourse = resolveToCanonicalCourse(rawCareerName);
    if (!canonicalCourse) {
      return res.status(200).json({
        success: true,
        colleges: [],
        emptyReason: 'UNSUPPORTED_CAREER',
        message: 'Unsupported career'
      });
    }

    // Retrieve country, state, city, and district parameters from the request query or user profile
    const query = req.query || {};
    const reqCountry = (query.country !== undefined ? query.country : (user?.preferredLocation?.country || '')).trim();
    const reqState = (query.state !== undefined ? query.state : (user?.preferredLocation?.state || '')).trim();
    const reqCity = (query.city !== undefined ? query.city : (user?.preferredLocation?.city || '')).trim();
    const reqDistrict = (query.district !== undefined ? query.district : (user?.preferredLocation?.district || '')).trim();

    const cleanParam = (val) => {
      if (!val) return '';
      const v = val.toLowerCase().trim();
      if (v.includes('all ') || v === 'all') return '';
      return val.trim();
    };

    const targetCountry = cleanParam(reqCountry);
    const targetState = cleanParam(reqState);
    const targetCity = cleanParam(reqCity);
    const targetDistrict = cleanParam(reqDistrict);

    // Filter colleges offering this exact canonical course
    const careerColleges = collegeCatalog.filter(c => (c.courses || []).includes(canonicalCourse));
    if (careerColleges.length === 0) {
      return res.status(200).json({
        success: true,
        colleges: [],
        emptyReason: 'CAREER_NOT_COLLEGE_BASED',
        message: 'This career path follows a professional certification or regulatory licensing pathway rather than traditional undergraduate college degrees.'
      });
    }

    let matched = [...careerColleges];

    // Filter by gender eligibility from catalog (e.g., women-only colleges like LSR)
    const studentGender = (user?.gender || query.gender || '').toLowerCase().trim();
    if (studentGender === 'male') {
      matched = matched.filter(c => {
        const allowed = (c.genderEligibility || 'All').toLowerCase();
        return allowed !== 'female' && allowed !== 'women' && allowed !== 'female_only';
      });
    }

    let academicallyEligible = matched.length;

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
        if (canonicalCourse === "MBBS — Medicine" || canonicalCourse === "B.Sc. Nursing" || canonicalCourse === "B.Pharm" || canonicalCourse === "Biotechnology") {
          return normStream === "PCMBZ";
        }
        // Engineering / Science / Tech
        if (canonicalCourse === "B.Tech / B.E. — Computer Science & IT" || canonicalCourse === "B.Sc. Computer Science" || canonicalCourse === "B.Sc. Data Science" || canonicalCourse === "BCA" || canonicalCourse === "B.Tech Electronics") {
          return normStream === "PCMCS" || normStream === "PCMBZ";
        }
        // Commerce
        if (canonicalCourse === "B.Com" || canonicalCourse === "CA" || canonicalCourse === "CMA" || canonicalCourse === "CS" || canonicalCourse === "Banking / Finance") {
          return normStream === "NON_SCIENCE";
        }
        // Arts / Humanities
        if (canonicalCourse === "BA English" || canonicalCourse === "BA Economics" || canonicalCourse === "BA History" || canonicalCourse === "BA Political Science" || canonicalCourse === "Journalism / Mass Communication" || canonicalCourse === "Psychology" || canonicalCourse === "Social Work") {
          return normStream === "NON_SCIENCE";
        }
        return true;
      });

      // Filter based on data-driven academic cutoffs from catalog
      matched = matched.filter(c => checkAcademicCutoff(c, edu));

      academicallyEligible = matched.length;
    }

    if (academicallyEligible === 0) {
      return res.status(200).json({
        success: true,
        colleges: [],
        emptyReason: 'ACADEMIC_INELIGIBLE',
        message: 'Your current academic marks or stream do not satisfy the minimum eligibility criteria or cutoffs required for institutions offering this course.'
      });
    }

    // Apply strict filtering if filters are explicitly requested via query parameters
    const hasQueryFilter = query.city || query.district || query.state || query.country;
    if (hasQueryFilter) {
      if (targetCountry) {
        matched = matched.filter(c => (c.country || 'India').toLowerCase() === targetCountry.toLowerCase());
      }
      if (targetState) {
        matched = matched.filter(c => (c.state || '').toLowerCase() === targetState.toLowerCase());
      }
      if (targetCity || targetDistrict) {
        const targetLoc = (targetCity || targetDistrict).toLowerCase();
        matched = matched.filter(c => 
          (c.city || '').toLowerCase() === targetLoc ||
          (c.district || '').toLowerCase() === targetLoc
        );
      }
    }

    if (matched.length === 0) {
      const locLabel = query.city || query.district || query.state || query.country || 'the selected location';
      return res.status(200).json({
        success: true,
        colleges: [],
        emptyReason: 'LOCATION_MISMATCH',
        message: `No eligible colleges were found in ${locLabel} for this career.`
      });
    }

    // Scoring & Ranking Algorithm:
    // Only using verified student info: academic marks, predicted career, stream, location pref (if any), govt/private pref (if any)
    const overallMark = Number(user?.education12th?.overallPercentage || 0);
    const prefCollegeType = (query.collegeType || user?.preferredCollegeType || '').toLowerCase().trim();

    const scoredColleges = matched.map(c => {
      let score = 0;
      const reasons = [];

      // 1. Program & Career Fit (Base 35 points)
      score += 35;
      reasons.push(`offers ${c.degree} ${c.course || canonicalCourse}`);

      // 2. Verified Academic Eligibility (Base 20 points)
      score += 20;

      // 3. Academic Merit bonus (up to 15 points based on student's actual marks)
      if (overallMark > 0) {
        const meritScore = Math.min(15, Math.max(0, Math.round((overallMark / 100) * 15)));
        score += meritScore;
        reasons.push(`your 12th score (${overallMark}%) satisfies requirements`);
      }

      // 4. Academic Selectivity Alignment (up to 5 points based on catalog cutoff met)
      const minCutoff = c.academicCutoff?.minOverall || 50;
      const rigorScore = Math.min(5, Math.max(0, Math.round((minCutoff / 100) * 5)));
      score += rigorScore;

      // 5. Location Preference Match (ONLY applied when student or query provided a relevant location)
      let locationMatchLabel = null;
      let locationMatch = null;
      const cCity = (c.city || '').toLowerCase();
      const cDistrict = (c.district || '').toLowerCase();
      const cState = (c.state || '').toLowerCase();
      const cCountry = (c.country || 'India').toLowerCase();

      const prefLoc = (targetCity || targetDistrict || '').toLowerCase();

      if (prefLoc && (cCity === prefLoc || cDistrict === prefLoc)) {
        score += 15;
        locationMatchLabel = '⭐ Preferred Location Match';
        locationMatch = 'city';
        reasons.push(`located in your preferred region (${c.city}, ${c.district})`);
      } else if (targetState && cState === targetState.toLowerCase()) {
        score += 10;
        locationMatchLabel = '🏛️ Same State';
        locationMatch = 'state';
        reasons.push(`located in your preferred state (${c.state})`);
      } else if (targetCountry && cCountry === targetCountry.toLowerCase() && (targetState || targetCity || targetDistrict)) {
        score += 5;
        locationMatchLabel = '🇮🇳 Same Country';
        locationMatch = 'country';
      }

      // 6. Institutional Type Preference (Government vs Private)
      if (prefCollegeType && prefCollegeType !== 'all' && prefCollegeType !== 'all types') {
        if ((c.collegeType || '').toLowerCase() === prefCollegeType) {
          score += 10;
          reasons.push(`aligns with your preference for ${c.collegeType} institutions`);
        }
      } else {
        // Neutral tie-breaker: Public institutions +1
        if (c.collegeType === 'Government') {
          score += 1;
        }
      }

      const finalScore = Math.min(100, Math.round(score));
      const whyRecommended = `Recommended because it ${reasons.join(', ')}.`;

      return {
        ...c,
        locationMatchLabel,
        locationMatch,
        matchScore: finalScore,
        whyRecommended
      };
    });

    // Deterministic sorting:
    // 1. matchScore descending
    // 2. Higher academic cutoff threshold (more selective first when scores tie)
    // 3. Government college tie-breaker
    // 4. Alphabetical by collegeName
    scoredColleges.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      const cutoffA = a.academicCutoff?.minOverall || 0;
      const cutoffB = b.academicCutoff?.minOverall || 0;
      if (cutoffB !== cutoffA) {
        return cutoffB - cutoffA;
      }
      if (a.collegeType === 'Government' && b.collegeType !== 'Government') return -1;
      if (a.collegeType !== 'Government' && b.collegeType === 'Government') return 1;
      return a.collegeName.localeCompare(b.collegeName);
    });

    const limitParam = query.limit;
    const limit = limitParam === 'all' ? scoredColleges.length : (limitParam ? parseInt(limitParam, 10) : 5);

    const formattedColleges = scoredColleges.slice(0, limit).map(c => ({
      collegeId: c.collegeId,
      college_id: c.collegeId,
      collegeName: c.collegeName,
      college_name: c.collegeName,
      location: c.city,
      city: c.city,
      district: c.district || c.city,
      state: c.state,
      country: c.country || 'India',
      collegeType: c.collegeType,
      college_type: c.collegeType,
      courses: c.courses,
      branches: c.branches,
      eligibility: c.eligibility,
      eligibility_summary: c.eligibility,
      academicCutoff: c.academicCutoff,
      admissionRoute: c.admissionRoute,
      admission_route: c.admissionRoute,
      entranceExams: c.entranceExams,
      officialWebsite: c.officialWebsite,
      official_website: c.officialWebsite,
      course: c.course,
      degree: c.degree,
      locationMatchLabel: c.locationMatchLabel,
      locationMatch: c.locationMatch,
      matchScore: c.matchScore,
      whyRecommended: c.whyRecommended
    }));

    res.status(200).json({
      success: true,
      count: formattedColleges.length,
      colleges: formattedColleges,
      emptyReason: null,
      message: null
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

// @desc    Get all available colleges with optional filters
// @route   GET /api/careers/colleges/all
// @access  Private / Public
const getAllColleges = async (req, res) => {
  try {
    const { search, state, city, collegeType, course, metadataOnly } = req.query;

    // If metadataOnly is explicitly requested (e.g. for building dropdown options in filters)
    if (metadataOnly === 'true') {
      const formattedList = collegeCatalog.map(c => ({
        college_id: c.collegeId,
        collegeId: c.collegeId,
        college_name: c.collegeName,
        collegeName: c.collegeName,
        city: c.city,
        district: c.district,
        state: c.state,
        country: c.country,
        collegeType: c.collegeType,
        college_type: c.collegeType,
        courses: c.courses,
        degree: c.degree
      }));
      return res.json({
        success: true,
        count: formattedList.length,
        colleges: formattedList
      });
    }

    let targetCourse = course;

    // If course not passed in query, try resolving from authenticated user's latest prediction
    if ((!targetCourse || targetCourse === 'All' || targetCourse === 'All Courses') && req.user?._id) {
      try {
        const latestPred = await Prediction.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
        if (latestPred) {
          targetCourse = latestPred.topPrediction?.course || latestPred.prediction;
        }
      } catch (e) {
        console.error('Failed to lookup student prediction for colleges:', e);
      }
    }

    // Resolve canonical course
    const canonicalCourse = resolveToCanonicalCourse(targetCourse);

    // If course is still missing or could not be resolved to any valid catalog course,
    // return an EMPTY list - NEVER return all 64 colleges!
    if (!canonicalCourse) {
      return res.json({
        success: true,
        count: 0,
        colleges: [],
        emptyReason: 'NO_COURSE_SELECTED',
        message: 'No matching colleges found for this course.'
      });
    }

    // Filter strictly for colleges offering this exact canonical course
    let list = collegeCatalog.filter(c => (c.courses || []).includes(canonicalCourse));

    if (list.length === 0) {
      return res.json({
        success: true,
        count: 0,
        colleges: [],
        emptyReason: 'CAREER_NOT_COLLEGE_BASED',
        message: 'No matching colleges found for this course.'
      });
    }

    // Filter by gender if user is authenticated
    const studentGender = (req.user?.gender || '').toLowerCase().trim();
    if (studentGender === 'male') {
      list = list.filter(c => {
        const allowed = (c.genderEligibility || 'All').toLowerCase();
        return allowed !== 'female' && allowed !== 'women' && allowed !== 'female_only';
      });
    }

    // Filter by academic cutoffs if user has 12th education marks
    if (req.user?.education12th) {
      list = list.filter(c => checkAcademicCutoff(c, req.user.education12th));
    }

    if (state && state !== 'All' && state !== 'All States') {
      list = list.filter(c => (c.state || '').toLowerCase() === state.toLowerCase());
    }

    if (city && city !== 'All' && city !== 'All Cities' && city !== 'All Locations') {
      const cityLower = city.toLowerCase();
      list = list.filter(c => 
        (c.city || c.location || '').toLowerCase() === cityLower ||
        (c.district || '').toLowerCase() === cityLower
      );
    }

    if (collegeType && collegeType !== 'All' && collegeType !== 'All Types') {
      list = list.filter(c => (c.collegeType || '').toLowerCase() === collegeType.toLowerCase());
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(c => 
        (c.collegeName || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.district || '').toLowerCase().includes(q) ||
        (c.state || '').toLowerCase().includes(q) ||
        (c.courses || []).some(x => x.toLowerCase().includes(q)) ||
        (c.degree || '').toLowerCase().includes(q)
      );
    }

    const formattedList = list.map(c => ({
      ...c,
      college_id: c.collegeId,
      college_name: c.collegeName,
      college_type: c.collegeType,
      admission_route: c.admissionRoute,
      official_website: c.officialWebsite,
      eligibility_summary: c.eligibility
    }));

    res.json({
      success: true,
      count: formattedList.length,
      colleges: formattedList,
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
  getAllColleges,
  getCareerSkills,
  getCareerByNameOrId,
  resolveToCanonicalCourse
};

