const { getCareerColleges } = require('./controllers/careerController');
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

async function runCompleteTestSuite() {
  console.log("================================================================================");
  console.log("STARTING COMPLETE COLLEGE RECOMMENDATION MODULE AUDIT & SCENARIO TESTS");
  console.log("================================================================================\n");

  let totalAssertions = 0;
  function assert(condition, message) {
    totalAssertions++;
    if (!condition) {
      throw new Error(`ASSERTION FAILED: ${message}`);
    }
  }

  // ============================================================================
  // SCENARIO 1: HIGH-MARK ENGINEERING STUDENT
  // ============================================================================
  console.log("--- SCENARIO 1: High-Mark Engineering Student ---");
  {
    const career = "B.Tech / B.E. — Computer Science & IT";
    const user = {
      name: "Rohan Verma",
      role: "student",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Science",
        overallPercentage: 94,
        mathematics: 96,
        physics: 92,
        chemistry: 91,
        computerScience: 97
      }
    };

    // Run 1: With Chennai location preference
    const { req, res, getData } = mockReqRes(career, user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log(`Predicted Career: ${career}`);
    console.log(`Colleges returned (${data.colleges.length}):`);
    data.colleges.forEach((c, idx) => {
      console.log(`  ${idx + 1}. ${c.collegeName} (${c.city}, ${c.state}) | Score: ${c.matchScore}% | Label: ${c.locationMatchLabel || 'None'}`);
    });

    assert(data.success === true, "Scenario 1: API call must succeed");
    assert(data.colleges.length === 5, "Scenario 1: Should return top 5 colleges");
    assert(data.colleges[0].city === "Chennai", "Scenario 1: Top college must be in Chennai due to preferred location match");
    assert(data.colleges[0].locationMatchLabel === "⭐ Preferred Location Match", "Scenario 1: Location label must indicate preferred location match");
    assert(data.colleges.every(c => c.state === "Tamil Nadu"), "Scenario 1: All colleges must be in Tamil Nadu");
    assert(data.colleges.every(c => c.courses.includes(career)), "Scenario 1: All colleges must offer B.Tech CSE");
    
    // Determinism check: Run exact same call again
    const { req: r2, res: s2, getData: g2 } = mockReqRes(career, user);
    await getCareerColleges(r2, s2);
    const d2 = g2();
    assert(JSON.stringify(data.colleges) === JSON.stringify(d2.colleges), "Scenario 1: Output must be 100% deterministic");

    console.log("✅ Scenario 1 Passed.\n");
  }

  // ============================================================================
  // SCENARIO 2: MEDICINE-ORIENTED STUDENT
  // ============================================================================
  console.log("--- SCENARIO 2: Medicine-Oriented Student ---");
  {
    const career = "MBBS — Medicine";
    const user = {
      name: "Ananya Swaminathan",
      role: "student",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Biology",
        overallPercentage: 91,
        biology: 95,
        chemistry: 90,
        physics: 88,
        english: 92
      }
    };

    const { req, res, getData } = mockReqRes(career, user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log(`Predicted Career: ${career}`);
    console.log(`Colleges returned (${data.colleges.length}):`);
    data.colleges.forEach((c, idx) => {
      console.log(`  ${idx + 1}. ${c.collegeName} (${c.city}, ${c.state}) | Score: ${c.matchScore}% | Label: ${c.locationMatchLabel || 'None'}`);
    });

    assert(data.success === true, "Scenario 2: API call must succeed");
    assert(data.colleges.length === 5, "Scenario 2: Returns top 5 medical institutions");
    assert(data.colleges[0].collegeId === "mmc_chennai" || data.colleges[0].collegeId === "stanley_medical_chennai", "Scenario 2: Chennai medical colleges must rank at the top");
    assert(data.colleges.every(c => c.state === "Tamil Nadu"), "Scenario 2: All colleges must be in Tamil Nadu");
    assert(data.colleges.every(c => c.courses.includes(career)), "Scenario 2: All colleges must offer MBBS");
    assert(data.colleges.every(c => c.degree.includes("MBBS") || c.course.toLowerCase().includes("medicine")), "Scenario 2: All colleges must support medical training");

    console.log("✅ Scenario 2 Passed.\n");
  }

  // ============================================================================
  // SCENARIO 3: COMMERCE STUDENT
  // ============================================================================
  console.log("--- SCENARIO 3: Commerce Student ---");
  {
    const career = "B.Com";
    const user = {
      name: "Aditya Nair",
      role: "student",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Coimbatore" },
      education12th: {
        stream: "Commerce",
        overallPercentage: 88,
        accountancy: 91,
        commerce: 89,
        economics: 86,
        businessMaths: 85
      }
    };

    const { req, res, getData } = mockReqRes(career, user);
    await getCareerColleges(req, res);
    const data = getData();

    console.log(`Predicted Career: ${career}`);
    console.log(`Colleges returned (${data.colleges.length}):`);
    data.colleges.forEach((c, idx) => {
      console.log(`  ${idx + 1}. ${c.collegeName} (${c.city}, ${c.state}) | Score: ${c.matchScore}% | Label: ${c.locationMatchLabel || 'None'}`);
    });

    assert(data.success === true, "Scenario 3: API call must succeed");
    assert(data.colleges.length > 0, "Scenario 3: Should return commerce colleges");
    assert(data.colleges[0].city === "Coimbatore", "Scenario 3: Coimbatore college must rank #1 due to Coimbatore city match");
    assert(data.colleges.every(c => c.state === "Tamil Nadu"), "Scenario 3: All colleges must be in Tamil Nadu");
    assert(data.colleges.every(c => c.courses.includes("B.Com")), "Scenario 3: All colleges must offer B.Com");

    // Also verify CA, CMA, CS do NOT return colleges
    for (const certPath of ["CA", "CMA", "CS"]) {
      const { req: cr, res: cs, getData: cd } = mockReqRes(certPath, user);
      await getCareerColleges(cr, cs);
      const resData = cd();
      assert(resData.colleges.length === 0, `Scenario 3: ${certPath} must return 0 colleges`);
      assert(resData.emptyReason === "CAREER_NOT_COLLEGE_BASED", `Scenario 3: ${certPath} emptyReason must be CAREER_NOT_COLLEGE_BASED`);
    }

    console.log("✅ Scenario 3 Passed (including CA/CMA/CS non-college status).\n");
  }

  // ============================================================================
  // SCENARIO 4: MARKS CLOSE TO THE ELIGIBILITY CUTOFF
  // ============================================================================
  console.log("--- SCENARIO 4: Student Marks Close to Cutoff Threshold ---");
  {
    const career = "B.Tech / B.E. — Computer Science & IT";

    // 4A: Exactly at 75% cutoff (Eligible for IIT Madras, NIT Trichy, VIT, CEG, etc.)
    const user75 = {
      role: "student",
      education12th: {
        stream: "Science",
        overallPercentage: 75,
        mathematics: 75,
        physics: 75,
        chemistry: 75
      }
    };
    const { req: r75, res: s75, getData: g75 } = mockReqRes(career, user75);
    await getCareerColleges(r75, s75);
    const d75 = g75();

    const names75 = d75.colleges.map(c => c.collegeId);
    console.log(`4A (Marks = 75%): Eligible colleges (${d75.colleges.length}) ->`, names75.join(", "));
    assert(names75.includes("iit_madras"), "Scenario 4A: IIT Madras must be eligible at 75%");
    assert(names75.includes("nit_trichy"), "Scenario 4A: NIT Trichy must be eligible at 75%");

    // 4B: Exactly at 74% (Just below 75% cutoff)
    const user74 = {
      role: "student",
      education12th: {
        stream: "Science",
        overallPercentage: 74,
        mathematics: 74,
        physics: 74,
        chemistry: 74
      }
    };
    const { req: r74, res: s74, getData: g74 } = mockReqRes(career, user74);
    await getCareerColleges(r74, s74);
    const d74 = g74();

    const names74 = d74.colleges.map(c => c.collegeId);
    console.log(`4B (Marks = 74%): Eligible colleges (${d74.colleges.length}) ->`, names74.join(", "));
    assert(!names74.includes("iit_madras"), "Scenario 4B: IIT Madras must be filtered out at 74%");
    assert(!names74.includes("nit_trichy"), "Scenario 4B: NIT Trichy must be filtered out at 74%");
    assert(names74.includes("ceg_anna_univ_chennai"), "Scenario 4B: CEG Anna University must remain eligible at 74% (cutoff is 60%)");

    // 4C: Below 45% (Below all B.Tech cutoffs in TN)
    const user35 = {
      role: "student",
      education12th: {
        stream: "Science",
        overallPercentage: 35,
        mathematics: 35,
        physics: 35,
        chemistry: 35
      }
    };
    const { req: r35, res: s35, getData: g35 } = mockReqRes(career, user35);
    await getCareerColleges(r35, s35);
    const d35 = g35();

    console.log(`4C (Marks = 35%): Colleges count: ${d35.colleges.length}, Reason: ${d35.emptyReason}`);
    assert(d35.colleges.length === 0, "Scenario 4C: 0 colleges must be returned for 35% B.Tech student");
    assert(d35.emptyReason === "ACADEMIC_INELIGIBLE", "Scenario 4C: emptyReason must be ACADEMIC_INELIGIBLE");

    // 4D: Academic marks meaningfully affect score between 95% and 75%
    const user95 = {
      role: "student",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Vellore" },
      education12th: {
        stream: "Science",
        overallPercentage: 95,
        mathematics: 95,
        physics: 95,
        chemistry: 95
      }
    };
    const user75Vellore = {
      ...user75,
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Vellore" }
    };
    const { req: r95, res: s95, getData: g95 } = mockReqRes(career, user95);
    await getCareerColleges(r95, s95);
    const d95 = g95();

    const { req: r75v, res: s75v, getData: g75v } = mockReqRes(career, user75Vellore);
    await getCareerColleges(r75v, s75v);
    const d75v = g75v();

    const score95 = d95.colleges.find(c => c.collegeId === "vit_vellore").matchScore;
    const score75 = d75v.colleges.find(c => c.collegeId === "vit_vellore").matchScore;
    console.log(`4D: VIT score for 95% student: ${score95}%, for 75% student: ${score75}%`);
    assert(score95 > score75, "Scenario 4D: 95% student must achieve higher matchScore than 75% student");

    console.log("✅ Scenario 4 Passed.\n");
  }

  // ============================================================================
  // SCENARIO 5: MALE STUDENT WHERE WOMEN-ONLY COLLEGE COULD APPEAR
  // ============================================================================
  console.log("--- SCENARIO 5: Male Student where Women-only College Could Otherwise Appear ---");
  {
    const career = "BA Economics";
    const maleUser = {
      name: "Vikram Malhotra",
      gender: "male",
      role: "student",
      preferredLocation: { country: "India", state: "Tamil Nadu", city: "Chennai" },
      education12th: {
        stream: "Commerce",
        overallPercentage: 93,
        mathematics: 95,
        economics: 96,
        accountancy: 90
      }
    };
    const femaleUser = {
      ...maleUser,
      name: "Sneha Malhotra",
      gender: "female"
    };

    // Query for Male student
    const { req: rm, res: sm, getData: gm } = mockReqRes(career, maleUser);
    await getCareerColleges(rm, sm);
    const dm = gm();

    const maleColleges = dm.colleges.map(c => c.collegeName);
    console.log(`Male student recommendations (${maleColleges.length}):`, maleColleges);

    // Query for Female student
    const { req: rf, res: sf, getData: gf } = mockReqRes(career, femaleUser);
    await getCareerColleges(rf, sf);
    const df = gf();

    const femaleColleges = df.colleges.map(c => c.collegeName);
    console.log(`Female student recommendations (${femaleColleges.length}):`, femaleColleges);

    assert(!maleColleges.some(n => n.includes("Stella Maris")), "Scenario 5: Stella Maris must NOT be recommended to male student");
    assert(femaleColleges.some(n => n.includes("Stella Maris")), "Scenario 5: Stella Maris MUST be recommended to female student");
    assert(maleColleges.includes("Loyola College (Autonomous)") || maleColleges.includes("Presidency College (Autonomous)"), "Scenario 5: Co-ed Chennai institutions must be recommended to male student");

    console.log("✅ Scenario 5 Passed.\n");
  }

  // ============================================================================
  // SCENARIO 6: STUDENT WITH NO ELIGIBLE MATCHING COLLEGES
  // ============================================================================
  console.log("--- SCENARIO 6: Student with No Eligible Matching Colleges ---");
  {
    const career = "B.Tech / B.E. — Computer Science & IT";

    // 6A: Academic ineligibility
    const lowUser = {
      role: "student",
      education12th: {
        stream: "Science",
        overallPercentage: 35,
        mathematics: 35,
        physics: 35,
        chemistry: 35
      }
    };
    const { req: r6a, res: s6a, getData: g6a } = mockReqRes(career, lowUser);
    await getCareerColleges(r6a, s6a);
    const d6a = g6a();

    console.log(`6A (Low Marks): count = ${d6a.colleges.length}, reason = ${d6a.emptyReason}, msg = "${d6a.message}"`);
    assert(d6a.colleges.length === 0, "Scenario 6A: Must return 0 colleges");
    assert(d6a.emptyReason === "ACADEMIC_INELIGIBLE", "Scenario 6A: emptyReason must be ACADEMIC_INELIGIBLE");
    assert(d6a.message.toLowerCase().includes("academic"), "Scenario 6A: Message must mention academic eligibility");

    // 6B: Location mismatch (eligible student, but unrepresented location)
    const eligibleUser = {
      role: "student",
      education12th: {
        stream: "Science",
        overallPercentage: 92,
        mathematics: 95,
        physics: 90,
        chemistry: 90
      }
    };
    const { req: r6b, res: s6b, getData: g6b } = mockReqRes(career, eligibleUser, { city: "Kolkata" });
    await getCareerColleges(r6b, s6b);
    const d6b = g6b();

    console.log(`6B (Location Mismatch): count = ${d6b.colleges.length}, reason = ${d6b.emptyReason}, msg = "${d6b.message}"`);
    assert(d6b.colleges.length === 0, "Scenario 6B: Must return 0 colleges for Kolkata B.Tech");
    assert(d6b.emptyReason === "LOCATION_MISMATCH", "Scenario 6B: emptyReason must be LOCATION_MISMATCH");
    assert(d6b.message.includes("Kolkata"), "Scenario 6B: Message must reference the selected city");

    // 6C: Professional Certification pathway
    const { req: r6c, res: s6c, getData: g6c } = mockReqRes("CA", eligibleUser);
    await getCareerColleges(r6c, s6c);
    const d6c = g6c();

    console.log(`6C (Professional Certification): count = ${d6c.colleges.length}, reason = ${d6c.emptyReason}`);
    assert(d6c.colleges.length === 0, "Scenario 6C: Must return 0 colleges for CA");
    assert(d6c.emptyReason === "CAREER_NOT_COLLEGE_BASED", "Scenario 6C: emptyReason must be CAREER_NOT_COLLEGE_BASED");

    console.log("✅ Scenario 6 Passed.\n");
  }

  console.log("================================================================================");
  console.log(`🎉 ALL 6 COMPREHENSIVE SCENARIOS PASSED WITH ${totalAssertions} TOTAL ASSERTIONS!`);
  console.log("================================================================================");
}

runCompleteTestSuite().catch(err => {
  console.error("❌ Test Suite Error:", err);
  process.exit(1);
});
