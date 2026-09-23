const { getCareerColleges } = require('./controllers/careerController');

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

async function runRankingTests() {
  console.log("=== STARTING COLLEGE RANKING IMPROVEMENT TESTS ===\n");

  // TEST 1: Academic marks improve matchScore
  console.log("Test 1: Comparing High Academic Marks (95%) vs Moderate Academic Marks (76%)...");
  {
    const highUser = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 95,
        mathematics: 95,
        physics: 95,
        chemistry: 95
      }
    };
    const modUser = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 76,
        mathematics: 76,
        physics: 76,
        chemistry: 76
      }
    };

    const { req: reqHigh, res: resHigh, getData: getDataHigh } = mockReqRes("B.Tech / B.E. — Computer Science & IT", highUser);
    await getCareerColleges(reqHigh, resHigh);
    const dataHigh = getDataHigh();

    const { req: reqMod, res: resMod, getData: getDataMod } = mockReqRes("B.Tech / B.E. — Computer Science & IT", modUser);
    await getCareerColleges(reqMod, resMod);
    const dataMod = getDataMod();

    const highIITM = dataHigh.colleges.find(c => c.collegeId === 'iit_madras');
    const modIITM = dataMod.colleges.find(c => c.collegeId === 'iit_madras');

    console.log(`   High achiever (95%) IIT Madras matchScore: ${highIITM.matchScore}%`);
    console.log(`   Moderate achiever (76%) IIT Madras matchScore: ${modIITM.matchScore}%`);

    if (highIITM.matchScore <= modIITM.matchScore) {
      throw new Error("FAILED: Higher academic marks should produce higher match score!");
    }
    console.log("   ✅ Passed: Higher academic marks directly improve matchScore.");
  }

  // TEST 2: Location preference impacts ranking ONLY when provided
  console.log("\nTest 2: Location preference behavior...");
  {
    // No location preference provided
    const noLocUser = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 90,
        mathematics: 90,
        physics: 90,
        chemistry: 90
      }
    };
    const { req: reqNoLoc, res: resNoLoc, getData: getDataNoLoc } = mockReqRes("B.Tech / B.E. — Computer Science & IT", noLocUser);
    await getCareerColleges(reqNoLoc, resNoLoc);
    const dataNoLoc = getDataNoLoc();

    // With Chennai location preference provided
    const locUser = {
      ...noLocUser,
      preferredLocation: { country: 'India', state: 'Tamil Nadu', city: 'Chennai' }
    };
    const { req: reqLoc, res: resLoc, getData: getDataLoc } = mockReqRes("B.Tech / B.E. — Computer Science & IT", locUser);
    await getCareerColleges(reqLoc, resLoc);
    const dataLoc = getDataLoc();

    const iitmNoLoc = dataNoLoc.colleges.find(c => c.collegeId === 'iit_madras');
    const iitmLoc = dataLoc.colleges.find(c => c.collegeId === 'iit_madras');

    console.log(`   IIT Madras score WITHOUT location pref: ${iitmNoLoc.matchScore}% (Location label: ${iitmNoLoc.locationMatchLabel})`);
    console.log(`   IIT Madras score WITH Chennai location pref: ${iitmLoc.matchScore}% (Location label: ${iitmLoc.locationMatchLabel})`);

    if (iitmNoLoc.locationMatchLabel !== null) {
      throw new Error("FAILED: Location label should be null when no location preference is provided");
    }
    if (iitmLoc.matchScore <= iitmNoLoc.matchScore) {
      throw new Error("FAILED: Location match should boost score when preference is provided");
    }
    if (dataLoc.colleges[0].collegeId !== 'iit_madras') {
      throw new Error("FAILED: IIT Madras should be ranked #1 when student prefers Chennai");
    }
    console.log("   ✅ Passed: Location boosts score only when preference is provided.");
  }

  // TEST 3: College Type preference (Government vs Private)
  console.log("\nTest 3: Institutional Type preference (Government vs Private)...");
  {
    const baseUser = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 90,
        mathematics: 90,
        physics: 90,
        chemistry: 90
      }
    };

    // User preferring Private institutions
    const { req: reqPriv, res: resPriv, getData: getDataPriv } = mockReqRes("B.Tech / B.E. — Computer Science & IT", baseUser, { collegeType: 'Private' });
    await getCareerColleges(reqPriv, resPriv);
    const dataPriv = getDataPriv();

    const privateColleges = dataPriv.colleges.filter(c => c.collegeType === 'Private');
    console.log("   When preferring 'Private', top colleges types:", dataPriv.colleges.map(c => `${c.collegeName} (${c.collegeType}, Score: ${c.matchScore})`));
    if (privateColleges.length === 0) {
      throw new Error("FAILED: Private colleges should rank at top when Private preference is selected!");
    }
    if (dataPriv.colleges[0].collegeType !== 'Private') {
      throw new Error("FAILED: Top college must be Private when Private preference is selected!");
    }
    console.log("   ✅ Passed: Institutional type preference correctly boosts matching college type.");
  }

  // TEST 4: Explainability in whyRecommended
  console.log("\nTest 4: Explainability verification...");
  {
    const user = {
      role: 'student',
      preferredLocation: { country: 'India', state: 'Tamil Nadu', city: 'Chennai' },
      education12th: {
        stream: 'Science',
        overallPercentage: 92,
        mathematics: 95,
        physics: 90,
        chemistry: 90
      }
    };
    const { req, res, getData } = mockReqRes("B.Tech / B.E. — Computer Science & IT", user);
    await getCareerColleges(req, res);
    const data = getData();

    const top = data.colleges[0];
    console.log("   Top college explanation:", top.whyRecommended);
    if (!top.whyRecommended.includes("92%") || !top.whyRecommended.includes("Chennai")) {
      throw new Error("FAILED: Explanation should contain student marks and preferred city");
    }
    console.log("   ✅ Passed: whyRecommended is deterministic and explains academic and location match.");
  }

  console.log("\n===============================================================");
  console.log("🎉 ALL COLLEGE RANKING IMPROVEMENT TESTS PASSED SUCCESSFULLY!");
  console.log("===============================================================");
}

runRankingTests().catch(err => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
