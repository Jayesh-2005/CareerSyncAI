const collegeCatalog = require('./data/collegeCatalog');
const careerCatalog = require('./data/careerCatalog');
const { getCareerColleges } = require('./controllers/careerController');

// Mock request and response creator
function mockReqRes(career, user, query = {}) {
  const req = {
    params: { career },
    user,
    query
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

async function runTests() {
  console.log("=== STARTING COLLEGE RECOMMENDATION LOCATION TESTS ===");

  // 1. Test case: B.Tech CSE Student (PCMCS) with Chennai location filters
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
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user, {
      country: "India",
      state: "Tamil Nadu",
      city: "Chennai"
    });
    await getCareerColleges(req, res);
    const data = getData();
    
    console.log("1. Testing B.Tech CSE Chennai Location Filtering...");
    if (!data.success) {
      throw new Error("Test failed: Request unsuccessful");
    }
    // Verify only Chennai colleges returned
    const cities = data.colleges.map(c => c.city);
    for (const city of cities) {
      if (city !== "Chennai") {
        throw new Error(`Test failed: Expected only Chennai colleges, got city: ${city}`);
      }
    }
    // Check location match attributes
    const iitMadras = data.colleges.find(c => c.collegeId === "iit_madras");
    if (!iitMadras) {
      throw new Error("Test failed: IIT Madras should be returned for Chennai search");
    }
    if (iitMadras.locationMatchLabel !== "⭐ Preferred Location Match" || iitMadras.locationMatch !== "city") {
      throw new Error(`Test failed: Expected city match labels, got label: ${iitMadras.locationMatchLabel}, type: ${iitMadras.locationMatch}`);
    }
    console.log("   ✅ B.Tech CSE Chennai Location Filtering passed.");
  }

  // 2. Test case: State-level filtering (Tamil Nadu)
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
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user, {
      country: "India",
      state: "Tamil Nadu",
      city: "All Cities"
    });
    await getCareerColleges(req, res);
    const data = getData();

    console.log("2. Testing State-level Filtering (Tamil Nadu)...");
    const states = data.colleges.map(c => c.state);
    for (const state of states) {
      if (state !== "Tamil Nadu") {
        throw new Error(`Test failed: Expected only Tamil Nadu colleges, got state: ${state}`);
      }
    }
    console.log("   ✅ State-level Filtering (Tamil Nadu) passed.");
  }

  // 3. Test case: Dynamic Location preference profile fallback (No query filters)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 92,
        mathematics: 95,
        physics: 90,
        chemistry: 88
      },
      preferredLocation: {
        country: "India",
        state: "Tamil Nadu",
        city: "Chennai"
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log("3. Testing Profile fallback scoring/ranking (without search parameters)...");
    if (data.colleges.length === 0) {
      throw new Error("Test failed: Should return colleges when querying without search parameter filters");
    }
    // Chennai colleges must be ranked first
    if (data.colleges[0].city !== "Chennai") {
      throw new Error(`Test failed: Expected Chennai college ranked first due to profile preference. Got: ${data.colleges[0].collegeName} in ${data.colleges[0].city}`);
    }
    console.log("   ✅ Profile fallback scoring/ranking passed.");
  }

  // 4. Test case: Empty state for cities without compatible colleges (Coimbatore)
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 92
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user, {
      country: "India",
      state: "Tamil Nadu",
      city: "Coimbatore"
    });
    await getCareerColleges(req, res);
    const data = getData();

    console.log("4. Testing empty state handling for unrepresented cities (Coimbatore)...");
    if (!data.success || data.colleges.length !== 0) {
      throw new Error("Test failed: Expected 0 colleges for Coimbatore");
    }
    console.log("   ✅ Empty state handling for Coimbatore passed.");
  }

  // 5. Test case: Backward compatibility check (User without preferredLocation and query parameters)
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

    console.log("5. Testing Backward Compatibility (no profile preference, no search filters)...");
    if (data.colleges.length === 0) {
      throw new Error("Test failed: Expected colleges to be returned");
    }
    console.log("   ✅ Backward Compatibility test passed.");
  }

  console.log("🎉 ALL COLLEGE RECOMMENDATION LOCATION TESTS PASSED SUCCESSFULLY!");
}

runTests().catch(err => {
  console.error("❌ TEST FAILED:", err);
  process.exit(1);
});
