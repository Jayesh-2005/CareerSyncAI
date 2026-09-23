const assert = require('assert');
const collegeCatalog = require('./data/collegeCatalog');
const careerCatalog = require('./data/careerCatalog');
const { getCareerColleges, getAllColleges, resolveToCanonicalCourse } = require('./controllers/careerController');

// Mock request and response creator
function mockReqRes(paramCareer, user = null, query = {}) {
  const req = {
    params: { career: paramCareer },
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

async function runCollegeFixesTests() {
  console.log("================================================================================");
  console.log("RUNNING VERIFICATION SUITE: COURSE-SPECIFIC COLLEGE RECOMMENDATION FILTERING");
  console.log("================================================================================\n");

  // 1. Catalog Data Integrity (Must remain exactly 64 Tamil Nadu colleges, untouched)
  console.log("--- 1. Catalog Integrity & Immutability Verification ---");
  assert.strictEqual(collegeCatalog.length, 64, `Catalog MUST contain exactly 64 colleges, found ${collegeCatalog.length}`);
  const nonTN = collegeCatalog.filter(c => c.state !== 'Tamil Nadu');
  assert.strictEqual(nonTN.length, 0, `All colleges must be in Tamil Nadu, found ${nonTN.length} non-TN colleges`);
  const uniqueIds = new Set(collegeCatalog.map(c => c.collegeId));
  assert.strictEqual(uniqueIds.size, 64, `All 64 college IDs must be completely unique`);
  console.log("   ✅ Catalog confirmed untouched: Exactly 64 verified Tamil Nadu colleges present.\n");

  // 2. Canonical Course Resolver Tests
  console.log("--- 2. Canonical Course Resolver (resolveToCanonicalCourse) ---");
  const resolutionTests = [
    { input: "B.Tech CSE", expected: "B.Tech / B.E. — Computer Science & IT" },
    { input: "B.Tech IT", expected: "B.Tech / B.E. — Computer Science & IT" },
    { input: "Software Engineer", expected: "B.Tech / B.E. — Computer Science & IT" },
    { input: "Software Engineering & IT", expected: "B.Tech / B.E. — Computer Science & IT" },
    { input: "B.Com", expected: "B.Com" },
    { input: "Accountant", expected: "B.Com" },
    { input: "BBA", expected: "BBA — Business Administration" },
    { input: "Business Owner", expected: "BBA — Business Administration" },
    { input: "BBA — Business Administration", expected: "BBA — Business Administration" },
    { input: "Doctor", expected: "MBBS — Medicine" },
    { input: "MBBS", expected: "MBBS — Medicine" },
    { input: "Wizardry & Sorcery", expected: null },
    { input: "Astronautics", expected: null },
    { input: "", expected: null }
  ];

  resolutionTests.forEach(({ input, expected }) => {
    const resolved = resolveToCanonicalCourse(input);
    assert.strictEqual(resolved, expected, `Expected '${input}' to resolve to '${expected}', got '${resolved}'`);
  });
  console.log("   ✅ All career/course aliases and shorthand mappings resolve with 100% precision.\n");

  // 3. Case 1: B.Tech CSE student does NOT receive unrelated B.Com/BBA colleges
  console.log("--- 3. Case 1: B.Tech CSE Recommendation Filtering ---");
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Science',
        overallPercentage: 90,
        mathematics: 95,
        physics: 90,
        chemistry: 88
      }
    };

    // Test with query alias "B.Tech CSE" and limit=all
    const { req, res, getData } = mockReqRes("B.Tech CSE", user, { limit: 'all' });
    await getCareerColleges(req, res);
    const data = getData();

    assert(data && data.success, "API should return success");
    assert(data.colleges.length > 0, "B.Tech CSE student should receive recommendations");
    assert(data.colleges.length < 64, `Should NEVER return all 64 colleges, returned: ${data.colleges.length}`);

    // Verify every single returned college offers B.Tech CSE
    data.colleges.forEach(col => {
      assert(
        (col.courses || []).includes("B.Tech / B.E. — Computer Science & IT"),
        `Violation: College '${col.collegeName}' does not offer B.Tech CSE!`
      );
    });

    // Verify pure arts/commerce colleges are strictly absent
    const pureArtsCommerce = [
      "Presidency College (Autonomous)",
      "Ethiraj College for Women (Autonomous)",
      "Stella Maris College (Autonomous)",
      "Madras Christian College (MCC)"
    ];
    const returnedNames = data.colleges.map(c => c.collegeName);
    pureArtsCommerce.forEach(name => {
      assert(!returnedNames.includes(name), `Violation: Pure arts/commerce college '${name}' returned to B.Tech CSE student!`);
    });

    console.log(`   ✅ B.Tech CSE student received ${data.colleges.length} valid engineering colleges.`);
    console.log("   ✅ Zero unrelated pure arts/commerce colleges returned.\n");
  }

  // 4. Case 2: B.Com student does NOT receive unrelated engineering colleges
  console.log("--- 4. Case 2: B.Com Recommendation Filtering ---");
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Commerce',
        overallPercentage: 88,
        commerce: 90,
        accountancy: 88,
        economics: 85
      }
    };

    const { req, res, getData } = mockReqRes("B.Com", user, { limit: 'all' });
    await getCareerColleges(req, res);
    const data = getData();

    assert(data && data.success, "API should return success");
    assert(data.colleges.length > 0, "B.Com student should receive recommendations");
    assert(data.colleges.length < 64, `Should NEVER return all 64 colleges, returned: ${data.colleges.length}`);

    // Verify every returned college offers B.Com
    data.colleges.forEach(col => {
      assert(
        (col.courses || []).includes("B.Com"),
        `Violation: College '${col.collegeName}' does not offer B.Com!`
      );
    });

    // Verify pure engineering colleges are strictly absent
    const pureEngineering = [
      "Indian Institute of Technology (IIT) Madras",
      "National Institute of Technology (NIT) Tiruchirappalli",
      "College of Engineering, Guindy (CEG), Anna University",
      "Madras Institute of Technology (MIT), Anna University",
      "Government College of Technology (GCT) Coimbatore",
      "Government College of Engineering (GCE) Salem",
      "PSG College of Technology",
      "Coimbatore Institute of Technology (CIT)"
    ];
    const returnedNames = data.colleges.map(c => c.collegeName);
    pureEngineering.forEach(name => {
      assert(!returnedNames.includes(name), `Violation: Pure engineering college '${name}' returned to B.Com student!`);
    });

    console.log(`   ✅ B.Com student received ${data.colleges.length} valid commerce colleges.`);
    console.log("   ✅ Zero unrelated engineering colleges returned.\n");
  }

  // 5. Case 3: BBA student receives ONLY colleges offering BBA
  console.log("--- 5. Case 3: BBA Recommendation Filtering ---");
  {
    const user = {
      role: 'student',
      education12th: {
        stream: 'Commerce',
        overallPercentage: 85,
        commerce: 85,
        accountancy: 82,
        businessStudies: 88
      }
    };

    // Query with shorthand "BBA"
    const { req, res, getData } = mockReqRes("BBA", user, { limit: 'all' });
    await getCareerColleges(req, res);
    const data = getData();

    assert(data && data.success, "API should return success");
    assert(data.colleges.length > 0, "BBA student should receive recommendations");
    assert(data.colleges.length < 64, `Should NEVER return all 64 colleges, returned: ${data.colleges.length}`);

    // In the 64-college catalog, exactly 11 colleges offer BBA
    data.colleges.forEach(col => {
      assert(
        (col.courses || []).includes("BBA — Business Administration"),
        `Violation: College '${col.collegeName}' does not offer BBA!`
      );
    });

    console.log(`   ✅ BBA student received exactly ${data.colleges.length} colleges offering BBA.`);
    console.log("   ✅ 100% of returned colleges offer BBA — Business Administration.\n");
  }

  // 6. Case 4: No-match course returns empty result, NOT all 64 colleges
  console.log("--- 6. Case 4: No-Match Course Handling ---");
  {
    const user = {
      role: 'student',
      education12th: { stream: 'Science', overallPercentage: 85 }
    };

    const invalidCourses = ["Wizardry & Sorcery", "Astronautics", "NonExistentDegree"];
    for (const invalid of invalidCourses) {
      const { req, res, getData } = mockReqRes(invalid, user, { limit: 'all' });
      await getCareerColleges(req, res);
      const data = getData();

      assert(data && data.success, "API should return success: true");
      assert.strictEqual(data.colleges.length, 0, `No-match course '${invalid}' MUST return 0 colleges, returned ${data.colleges.length}`);
      assert.strictEqual(data.emptyReason, 'UNSUPPORTED_CAREER');
    }

    console.log("   ✅ Unsupported/no-match courses cleanly return 0 colleges and emptyReason: UNSUPPORTED_CAREER.\n");
  }

  // 7. Case 5: Fallback Elimination on getAllColleges (GET /api/careers/colleges/all)
  console.log("--- 7. Case 5: getAllColleges Fallback Elimination ---");
  {
    // A) No course specified, user has no prediction in DB -> MUST return 0 colleges, NEVER 64
    const { req: reqNoCourse, res: resNoCourse, getData: getDataNoCourse } = mockReqRes(null, null, {});
    await getAllColleges(reqNoCourse, resNoCourse);
    const dataNoCourse = getDataNoCourse();
    assert.strictEqual(dataNoCourse.colleges.length, 0, `When no course is specified and no user prediction exists, MUST return 0 colleges, got: ${dataNoCourse.colleges.length}`);
    assert.strictEqual(dataNoCourse.emptyReason, 'NO_COURSE_SELECTED');

    // B) Querying with course='BBA' -> MUST return only BBA colleges
    const { req: reqBBA, res: resBBA, getData: getDataBBA } = mockReqRes(null, null, { course: 'BBA' });
    await getAllColleges(reqBBA, resBBA);
    const dataBBA = getDataBBA();
    assert(dataBBA.colleges.length > 0 && dataBBA.colleges.length <= 11, `Expected BBA colleges, got: ${dataBBA.colleges.length}`);
    dataBBA.colleges.forEach(col => {
      assert((col.courses || []).includes("BBA — Business Administration"), `College ${col.college_name} does not offer BBA`);
    });

    // C) Querying with course='B.Com' -> MUST return only B.Com colleges
    const { req: reqBCom, res: resBCom, getData: getDataBCom } = mockReqRes(null, null, { course: 'B.Com' });
    await getAllColleges(reqBCom, resBCom);
    const dataBCom = getDataBCom();
    assert(dataBCom.colleges.length > 0 && dataBCom.colleges.length < 64, `Expected B.Com colleges, got: ${dataBCom.colleges.length}`);
    dataBCom.colleges.forEach(col => {
      assert((col.courses || []).includes("B.Com"), `College ${col.college_name} does not offer B.Com`);
    });

    // D) Querying with invalid course -> MUST return 0 colleges
    const { req: reqInv, res: resInv, getData: getDataInv } = mockReqRes(null, null, { course: 'InvalidCourseXYZ' });
    await getAllColleges(reqInv, resInv);
    const dataInv = getDataInv();
    assert.strictEqual(dataInv.colleges.length, 0, `Invalid course must return 0 colleges, got ${dataInv.colleges.length}`);

    console.log("   ✅ Stale 64-college fallback in getAllColleges successfully eliminated.");
    console.log("   ✅ getAllColleges enforces strict course resolution and filtering.\n");
  }

  console.log("================================================================================");
  console.log("🎉 ALL COLLEGE RECOMMENDATION FILTERING TESTS PASSED SUCCESSFULLY!");
  console.log("================================================================================");
}

runCollegeFixesTests().catch(err => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
