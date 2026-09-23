const { getCareerColleges, getAllColleges } = require('./controllers/careerController');
const collegeCatalog = require('./data/collegeCatalog');
const careerCatalog = require('./data/careerCatalog');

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
  console.log("================================================================================");
  console.log("TESTING EXPANDED TAMIL NADU COLLEGE RECOMMENDATION SYSTEM");
  console.log("================================================================================\n");

  let totalAssertions = 0;
  function assert(condition, message) {
    totalAssertions++;
    if (!condition) {
      throw new Error(`ASSERTION FAILED: ${message}`);
    }
  }

  // --- CATALOG INTEGRITY CHECKS ---
  console.log("--- 1. Catalog Integrity & Geography Checks ---");
  assert(collegeCatalog.length === 64, `Expected 64 colleges, found ${collegeCatalog.length}`);
  
  // Verify 100% of colleges are in Tamil Nadu
  const nonTN = collegeCatalog.filter(c => c.state !== 'Tamil Nadu');
  assert(nonTN.length === 0, `Found non-Tamil Nadu colleges: ${nonTN.map(c => c.collegeName).join(', ')}`);
  console.log("   ✅ 100% of colleges in catalog are located in Tamil Nadu (0 non-TN colleges).");

  // Verify unique IDs
  const idSet = new Set();
  collegeCatalog.forEach(c => {
    assert(!idSet.has(c.collegeId), `Duplicate collegeId found: ${c.collegeId}`);
    idSet.add(c.collegeId);
  });
  console.log("   ✅ All 64 college IDs are completely unique.");

  // Verify districts covered
  const districts = [...new Set(collegeCatalog.map(c => c.district))].sort();
  console.log(`   ✅ Districts covered (${districts.length}): ${districts.join(', ')}`);
  assert(districts.includes('Salem'), "Salem district missing");
  assert(districts.includes('Coimbatore'), "Coimbatore district missing");
  assert(districts.includes('Chennai'), "Chennai district missing");
  assert(districts.includes('Erode'), "Erode district missing");
  assert(districts.includes('Madurai'), "Madurai district missing");
  assert(districts.includes('Tiruchirappalli'), "Tiruchirappalli district missing");
  assert(districts.includes('Tirunelveli'), "Tirunelveli district missing");
  assert(districts.includes('Namakkal'), "Namakkal district missing");
  assert(districts.includes('Vellore'), "Vellore district missing");
  assert(districts.includes('Thanjavur'), "Thanjavur district missing");
  assert(districts.includes('Chengalpattu'), "Chengalpattu district missing");

  // --- MANDATORY TEST CASE 1: Salem student -> Engineering career ---
  console.log("\n--- 2. Mandatory Test 1: Salem student → Engineering career ---");
  {
    const user = {
      name: "Salem Engineering Aspirant",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Salem" },
      education12th: {
        stream: "Science",
        overallPercentage: 88,
        mathematics: 90,
        physics: 87,
        chemistry: 85
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length > 0, "Colleges list should not be empty");
    
    // Verify all returned colleges are in Tamil Nadu
    data.colleges.forEach(c => {
      assert(c.state === "Tamil Nadu", `College ${c.collegeName} is not in Tamil Nadu!`);
    });

    const salemColleges = data.colleges.filter(c => c.city === "Salem" || c.district === "Salem");
    console.log("   Salem student recommendations:", data.colleges.map(c => `${c.collegeName} (${c.city}, Score: ${c.matchScore})`));
    assert(salemColleges.length > 0, "Salem regional colleges must appear in the recommendations!");
    assert(data.colleges[0].city === "Salem" || data.colleges[1].city === "Salem", "Top recommendation should feature Salem colleges (GCE Salem / Sona)");
    console.log("   ✅ Salem regional colleges surfaced at the top.");
  }

  // --- MANDATORY TEST CASE 2: Coimbatore student -> Engineering career ---
  console.log("\n--- 3. Mandatory Test 2: Coimbatore student → Engineering career ---");
  {
    const user = {
      name: "Coimbatore Engineering Aspirant",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Coimbatore" },
      education12th: {
        stream: "Science",
        overallPercentage: 92,
        mathematics: 95,
        physics: 92,
        chemistry: 90
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length > 0, "Colleges list should not be empty");

    data.colleges.forEach(c => {
      assert(c.state === "Tamil Nadu", `College ${c.collegeName} is not in Tamil Nadu!`);
    });

    const cbeColleges = data.colleges.filter(c => c.city === "Coimbatore" || c.district === "Coimbatore");
    console.log("   Coimbatore student recommendations:", data.colleges.map(c => `${c.collegeName} (${c.city}, Score: ${c.matchScore})`));
    assert(cbeColleges.length >= 2, "Coimbatore regional colleges must appear in top recommendations");
    assert(data.colleges[0].city === "Coimbatore", "Coimbatore colleges (PSG Tech / CIT / GCT) should rank at the top for Coimbatore student");
    console.log("   ✅ Coimbatore regional institutions surfaced prominently.");
  }

  // --- MANDATORY TEST CASE 3: Chennai student -> Commerce/Arts career ---
  console.log("\n--- 4. Mandatory Test 3: Chennai student → Commerce/Arts career ---");
  {
    const user = {
      name: "Chennai Commerce Aspirant",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Commerce",
        overallPercentage: 86,
        commerce: 90,
        accountancy: 88,
        economics: 84,
        mathematics: 82
      }
    };
    const { req, res, getData } = mockReqRes("B.Com", user);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length > 0, "Colleges list should not be empty");

    data.colleges.forEach(c => {
      assert(c.state === "Tamil Nadu", `College ${c.collegeName} is not in Tamil Nadu!`);
    });

    const chennaiColleges = data.colleges.filter(c => c.city === "Chennai" || c.district === "Chennai");
    console.log("   Chennai student recommendations:", data.colleges.map(c => `${c.collegeName} (${c.city}, Score: ${c.matchScore})`));
    assert(chennaiColleges.length >= 2, "Chennai colleges (Loyola, Presidency, MCC, DG Vaishnav) must appear");
    assert(data.colleges[0].city === "Chennai", "Chennai college should be top recommendation");
    console.log("   ✅ Chennai commerce colleges surfaced cleanly.");
  }

  // --- MANDATORY TEST CASE 4: Erode student -> Engineering career ---
  console.log("\n--- 5. Mandatory Test 4: Erode student → Engineering career ---");
  {
    const user = {
      name: "Erode Engineering Aspirant",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Erode" },
      education12th: {
        stream: "Science",
        overallPercentage: 87,
        mathematics: 89,
        physics: 86,
        chemistry: 84
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length > 0, "Colleges list should not be empty");

    data.colleges.forEach(c => {
      assert(c.state === "Tamil Nadu", `College ${c.collegeName} is not in Tamil Nadu!`);
    });

    const erodeColleges = data.colleges.filter(c => c.district === "Erode" || c.city === "Erode");
    console.log("   Erode student recommendations:", data.colleges.map(c => `${c.collegeName} (${c.city}, ${c.district}, Score: ${c.matchScore})`));
    assert(erodeColleges.length > 0, "Erode regional colleges (IRTT / Kongu / Bannari Amman) must appear in recommendations");
    assert(data.colleges[0].district === "Erode", "Top recommendation should be from Erode district");
    console.log("   ✅ Erode regional engineering institutions surfaced at the top.");
  }

  // --- MANDATORY TEST CASE 5: Madurai student -> Science/Commerce career ---
  console.log("\n--- 6. Mandatory Test 5: Madurai student → Science/Commerce career ---");
  {
    const user = {
      name: "Madurai Science Aspirant",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Madurai" },
      education12th: {
        stream: "Science",
        overallPercentage: 82,
        mathematics: 80,
        computerScience: 88,
        physics: 79,
        chemistry: 80
      }
    };
    const { req, res, getData } = mockReqRes("B.Sc. Computer Science", user);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length > 0, "Colleges list should not be empty");

    data.colleges.forEach(c => {
      assert(c.state === "Tamil Nadu", `College ${c.collegeName} is not in Tamil Nadu!`);
    });

    const maduraiColleges = data.colleges.filter(c => c.city === "Madurai" || c.district === "Madurai");
    console.log("   Madurai student recommendations:", data.colleges.map(c => `${c.collegeName} (${c.city}, Score: ${c.matchScore})`));
    assert(maduraiColleges.length >= 2, "Madurai institutions (American College, Thiagarajar Arts, Madura College) must appear");
    assert(data.colleges[0].city === "Madurai", "Madurai college should be top recommendation");
    console.log("   ✅ Madurai regional science colleges surfaced at the top.");
  }

  // --- ADDITIONAL VERIFICATION: Eligibility filtering ---
  console.log("\n--- 7. Eligibility Filtering Verification ---");
  {
    // Low marks student: 40% (below 50% cutoff for engineering and medical)
    const lowMarkUser = {
      education12th: {
        stream: "Science",
        overallPercentage: 40,
        mathematics: 40,
        physics: 40,
        chemistry: 40
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", lowMarkUser);
    await getCareerColleges(req, res);
    const data = getData();

    assert(data.success, "Response should be success");
    assert(data.colleges.length === 0, "No colleges should match for 40% mark in Engineering");
    assert(data.emptyReason === "ACADEMIC_INELIGIBLE", `Expected ACADEMIC_INELIGIBLE, got ${data.emptyReason}`);
    console.log("   ✅ Ineligible student correctly receives ACADEMIC_INELIGIBLE emptyReason.");
  }

  // --- ADDITIONAL VERIFICATION: Women-only college gender filtering ---
  console.log("\n--- 8. Gender Eligibility Verification ---");
  {
    // Male student querying B.Com in Chennai
    const maleUser = {
      gender: "male",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Commerce",
        overallPercentage: 90
      }
    };
    const { req, res, getData } = mockReqRes("B.Com", maleUser);
    await getCareerColleges(req, res);
    const data = getData();

    const names = data.colleges.map(c => c.collegeName);
    assert(!names.some(n => n.includes("Stella Maris")), "Stella Maris must not be recommended to male students!");
    console.log("   ✅ Women-only colleges (Stella Maris) correctly excluded for male students.");

    // Female student querying B.Com in Chennai
    const femaleUser = {
      gender: "female",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Commerce",
        overallPercentage: 90
      }
    };
    const { req: fReq, res: fRes, getData: getFData } = mockReqRes("B.Com", femaleUser);
    await getCareerColleges(fReq, fRes);
    const fData = getFData();
    const fNames = fData.colleges.map(c => c.collegeName);
    assert(fNames.some(n => n.includes("Stella Maris")), "Stella Maris can be recommended to female students");
    console.log("   ✅ Women-only colleges (Stella Maris) available to female students.");
  }

  // --- ADDITIONAL VERIFICATION: CA/CMA/CS non-college route ---
  console.log("\n--- 9. Non-College Professional Pathway Verification ---");
  {
    const { req, res, getData } = mockReqRes("CA", {});
    await getCareerColleges(req, res);
    const data = getData();
    assert(data.colleges.length === 0, "CA should have 0 college recommendations");
    assert(data.emptyReason === "CAREER_NOT_COLLEGE_BASED", "CA must return CAREER_NOT_COLLEGE_BASED");
    console.log("   ✅ CA/CMA/CS cleanly return CAREER_NOT_COLLEGE_BASED without invalid college matches.");
  }

  console.log("\n================================================================================");
  console.log(`ALL TESTS PASSED SUCCESSFULLY! (${totalAssertions} assertions verified)`);
  console.log("================================================================================\n");
}

runTests().catch(err => {
  console.error("TEST EXECUTION ERROR:", err);
  process.exit(1);
});
