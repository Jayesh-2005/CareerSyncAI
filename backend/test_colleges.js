const collegeCatalog = require('./data/collegeCatalog');
const careerCatalog = require('./data/careerCatalog');

// Mock request and response creator
function mockReqRes(career, user) {
  const req = {
    params: { career },
    user
  };
  let responseData = null;
  let responseStatus = 200;
  
  const res = {
    status(code) {
      responseStatus = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    }
  };
  return { req, res, getStatus: () => responseStatus, getData: () => responseData };
}

// Import the controller function we wrote
const { getCareerColleges } = require('./controllers/careerController');

async function runTests() {
  console.log("=== STARTING COLLEGE RECOMMENDATION AUTOMATED TESTS ===");

  // 1. Test case: B.Tech CSE Student (PCMCS, High Marks)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 92,
        mathematics: 95,
        physics: 90,
        chemistry: 88
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();
    
    console.log("1. Testing B.Tech CSE High-Marks Student...");
    if (!data.success || data.colleges.length === 0) {
      throw new Error("Test failed: High-marks B.Tech CSE student should receive college recommendations");
    }
    // Verify IITs, NIT, BITS are present
    const names = data.colleges.map(c => c.collegeName);
    if (!names.includes("Indian Institute of Technology (IIT) Madras") || !names.includes("Birla Institute of Technology and Science (BITS) Pilani")) {
      throw new Error(`Test failed: Expected IIT Madras and BITS Pilani, got ${names.join(', ')}`);
    }
    console.log("   ✅ High-marks B.Tech CSE student test passed.");
  }

  // 2. Test case: B.Tech CSE Student with Low Marks (overall 65%, PCM average < 75%)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 65,
        mathematics: 68,
        physics: 62,
        chemistry: 65
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("2. Testing B.Tech CSE Low-Marks Student...");
    const names = data.colleges.map(c => c.collegeName);
    // BITS Pilani, IITs, NIT should be excluded due to PCM >= 75% requirement. VIT requires 60% overall, so it should be eligible.
    if (names.includes("Indian Institute of Technology (IIT) Madras") || names.includes("Birla Institute of Technology and Science (BITS) Pilani")) {
      throw new Error("Test failed: Low-marks student should not be eligible for IIT Madras or BITS Pilani");
    }
    if (!names.includes("Vellore Institute of Technology (VIT)")) {
      throw new Error("Test failed: Low-marks student (65%) should still be eligible for VIT");
    }
    console.log("   ✅ Low-marks B.Tech CSE student test passed (filtered out of IIT/BITS).");
  }

  // 3. Test case: B.Sc Nursing Student (PCMB Science, High Marks)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Biology',
        overallPercentage: 85,
        physics: 80,
        chemistry: 85,
        biology: 90
      }
    };
    const { req, res, getData } = mockReqRes("B.Sc. Nursing", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("3. Testing B.Sc Nursing Student...");
    const names = data.colleges.map(c => c.collegeName);
    if (!names.includes("All India Institute of Medical Sciences (AIIMS) New Delhi")) {
      throw new Error("Test failed: High-marks Nursing student should be eligible for AIIMS New Delhi");
    }
    console.log("   ✅ B.Sc Nursing student test passed.");
  }

  // 4. Test case: B.Com Student (NON_SCIENCE / Commerce Stream)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Commerce',
        overallPercentage: 88,
        accountancy: 90,
        businessStudies: 85,
        economics: 88,
        mathematics: 75 // Studying math to satisfy SRCC eligibility
      }
    };
    const { req, res, getData } = mockReqRes("B.Com", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("4. Testing B.Com Student...");
    const names = data.colleges.map(c => c.collegeName);
    if (!names.includes("Shri Ram College of Commerce (SRCC)")) {
      throw new Error("Test failed: Commerce student with math should be eligible for SRCC");
    }
    console.log("   ✅ B.Com student test passed.");
  }

  // 5. Test case: BBA Student (NON_SCIENCE / Commerce Stream)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Commerce',
        overallPercentage: 85,
        accountancy: 80,
        businessStudies: 85,
        economics: 82
      }
    };
    const { req, res, getData } = mockReqRes("BBA — Business Administration", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("5. Testing BBA Student...");
    const names = data.colleges.map(c => c.collegeName);
    if (!names.includes("Christ University") && !names.includes("Loyola College")) {
      throw new Error("Test failed: BBA student should be eligible for Christ University or Loyola College");
    }
    console.log("   ✅ BBA student test passed.");
  }

  // 6. Test case: Arts Student (NON_SCIENCE, no Math)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Arts',
        overallPercentage: 78,
        history: 82,
        english: 85,
        politicalScience: 80
      }
    };
    const { req, res, getData } = mockReqRes("BA History", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("6. Testing Arts Student...");
    const names = data.colleges.map(c => c.collegeName);
    if (!names.includes("Lady Shri Ram College for Women (LSR)") && !names.includes("Presidency College")) {
      throw new Error("Test failed: Arts student should be recommended LSR or Presidency");
    }
    // Commerce math-required college (SRCC) should be excluded
    if (names.includes("Shri Ram College of Commerce (SRCC)")) {
      throw new Error("Test failed: Arts student without math should not be eligible for SRCC");
    }
    console.log("   ✅ Arts student test passed.");
  }

  // 7. Test case: Unsupported / No-Career Case
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 80
      }
    };
    const { req, res, getData } = mockReqRes("Wizardry & Sorcery", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("7. Testing Unsupported Career Case...");
    if (data.colleges.length !== 0) {
      throw new Error("Test failed: Unsupported career should return empty colleges list");
    }
    console.log("   ✅ Unsupported career test passed.");
  }

  // 8. Test case: Stream Block/Contamination check
  {
    // A Commerce student querying for B.Tech CSE (Engineering) should receive 0 colleges due to stream mismatch!
    const user = {
      role: 'student',
      education12th: {
        stream: 'Commerce',
        overallPercentage: 95,
        mathematics: 95
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("8. Testing Stream Contamination safety check (Commerce querying Engineering)...");
    if (data.colleges.length !== 0) {
      throw new Error("Test failed: Commerce student must be blocked from engineering college recommendations");
    }
    console.log("   ✅ Stream contamination safety check passed.");
  }

  console.log("\n🎉 ALL COLLEGE RECOMMENDATION AUTOMATED TESTS PASSED SUCCESSFULLY!");
}

runTests().catch(err => {
  console.error("❌ Test Suite Failed:", err.message);
  process.exit(1);
});
