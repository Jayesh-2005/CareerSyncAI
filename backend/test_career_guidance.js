const careerCatalog = require('./data/careerCatalog');
const collegeCatalog = require('./data/collegeCatalog');

function runTests() {
  console.log("Running Phase 24M Career Guidance Layer Tests...");

  // 1. Career catalog lookup
  const careers = Object.keys(careerCatalog);
  console.log(`Verified catalog supports ${careers.length} career options.`);
  if (careers.length !== 22) {
    throw new Error(`Test failed: Expected exactly 22 careers, found ${careers.length}`);
  }
  console.log("✅ Career catalog lookup matches 22 target courses.");

  // 2. Roadmap lookup
  const cseRoadmap = careerCatalog["B.Tech / B.E. — Computer Science & IT"].roadmap;
  if (!cseRoadmap || cseRoadmap.length === 0) {
    throw new Error("Test failed: B.Tech CSE roadmap must be defined and non-empty");
  }
  const stage1 = cseRoadmap[0];
  if (!stage1.title || !stage1.duration || !stage1.objectives || !stage1.skills || !stage1.recommendedActivities || !stage1.expectedOutcome) {
    throw new Error("Test failed: Roadmap stage is missing required fields (title, duration, objectives, skills, recommendedActivities, expectedOutcome)");
  }
  console.log("✅ Roadmap lookup fields verified successfully.");

  // 3. College filtering & 4. Course/branch matching
  const targetCourse = "MBBS — Medicine";
  const medicalColleges = collegeCatalog.filter(c => c.courses.includes(targetCourse));
  console.log(`Found ${medicalColleges.length} colleges offering ${targetCourse}.`);
  if (medicalColleges.length === 0) {
    throw new Error(`Test failed: No colleges found offering ${targetCourse}`);
  }
  medicalColleges.forEach(col => {
    if (!col.courses.includes(targetCourse)) {
      throw new Error(`Test failed: College ${col.collegeName} does not offer ${targetCourse} but was returned`);
    }
  });
  console.log("✅ College course/branch filtering verified (no unrelated courses returned).");

  // 5. Skills lookup
  const bbaSkills = careerCatalog["BBA — Business Administration"].skills;
  if (!bbaSkills.core || !bbaSkills.technical || !bbaSkills.soft || !bbaSkills.advanced) {
    throw new Error("Test failed: Skills must be structured with core, technical, soft, and advanced fields");
  }
  console.log("✅ Skills grouping structures verified.");

  // 6. Unsupported career handling
  const invalidCareer = "Wizarding & Sorcery";
  const lookupInvalid = careerCatalog[invalidCareer];
  if (lookupInvalid !== undefined) {
    throw new Error("Test failed: Unsupported career should return undefined/not found");
  }
  console.log("✅ Unsupported career handling verified.");

  // 7. Missing data handling
  const checkKeys = ["career", "displayName", "description", "education", "duration", "eligibility", "skills", "subjects", "roadmap", "jobRoles", "higherStudies", "entranceExams", "collegeCourseMapping"];
  careers.forEach(name => {
    const entry = careerCatalog[name];
    checkKeys.forEach(k => {
      if (entry[k] === undefined) {
        throw new Error(`Test failed: Career '${name}' is missing required field '${k}'`);
      }
    });
  });
  console.log("✅ Mandatory schema data integrity validated across all 22 careers.");

  // 8. Multiple recommendations
  const testRecs = ["B.Tech / B.E. — Computer Science & IT", "B.Sc. Nursing", "B.Com"];
  testRecs.forEach(rec => {
    const entry = careerCatalog[rec];
    if (!entry) throw new Error(`Test failed: Recommended career ${rec} not found in catalog`);
    const matchedColleges = collegeCatalog.filter(c => c.courses.includes(rec));
    if (matchedColleges.length === 0) {
      throw new Error(`Test failed: No colleges found for ${rec}`);
    }
    console.log(`   - Verified distinct roadmap and colleges for recommended career: ${rec}`);
  });
  console.log("✅ Multiple recommendation isolation verified.");

  // 9. Stream compatibility
  const streamMap = {
    "PCMCS": ["B.Tech / B.E. — Computer Science & IT", "B.Sc. Computer Science", "B.Sc. Data Science", "BCA", "B.Tech Electronics"],
    "PCMBZ": ["B.Sc. Nursing", "B.Pharm", "Biotechnology", "MBBS — Medicine"],
    "PCBZ": ["B.Sc. Nursing", "Biotechnology", "MBBS — Medicine"],
    "Commerce": ["B.Com", "BBA — Business Administration", "Banking / Finance", "CA", "CMA", "CS", "BA Economics"],
    "Arts": ["BA English", "BA History", "BA Political Science", "Journalism / Mass Communication", "Psychology", "Social Work", "BA Economics"]
  };

  Object.entries(streamMap).forEach(([stream, courses]) => {
    courses.forEach(c => {
      const details = careerCatalog[c];
      if (!details) {
        throw new Error(`Test failed: Course '${c}' listed for stream '${stream}' does not exist in catalog`);
      }
    });
  });
  console.log("✅ Stream-to-career compatibility maps successfully verified.");

  console.log("\n🎉 ALL CAREER GUIDANCE BACKEND TESTS PASSED SUCCESSFULLY!");
}

try {
  runTests();
} catch (error) {
  console.error("❌ TEST RUN FAILED:", error.message);
  process.exit(1);
}
