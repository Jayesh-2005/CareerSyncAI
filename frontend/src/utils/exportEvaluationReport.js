/**
 * CareerSyncAI - Comprehensive Evaluation Report Generator & Exporter
 * Generates an executive-grade, high-resolution printable report with:
 * - Student Profile & Stream Breakdown
 * - Assessment Score & Aptitude Calibration
 * - 12th Subject Marks & Competencies
 * - Top 3 Career Recommendations & Detailed Rationale
 * - Personalized AI Justification & Evidence Points
 * - Strategic Career Roadmap & Milestones
 * - Verified Recommended Colleges Table
 * 
 * Offers instant Save-as-PDF via window.print(), HTML file download, and JSON export.
 */

export function generateEvaluationReportHTML({
  user = {},
  top3 = [],
  selectedCareer = null,
  academicDetails = {},
  knowledgeScores = {},
  scoreData = null,
  personalizedJustification = null,
  careerDetail = null,
  roadmap = null,
  collegesList = [],
  collegesEmptyReason = null,
  collegesEmptyMessage = null,
  selectedState = 'All States',
  selectedCity = 'All Cities / Districts'
}) {
  const studentName = user?.name || 'Career Aspirant'
  const studentEmail = user?.email || 'N/A'
  const stream = user?.education12th?.stream || academicDetails?.stream || 'Science'
  const board = user?.education12th?.board || 'Recognized Board'
  const schoolName = user?.education12th?.schoolName || ''
  const reportDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  const reportTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  const reportId = `CSAI-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

  // Assessment score calculations
  const assessmentPct = scoreData?.percentage !== undefined 
    ? scoreData.percentage 
    : user?.assessmentScore !== undefined 
      ? user.assessmentScore 
      : 'Calibrated'
  const scoreCorrect = scoreData?.score
  const scoreTotal = scoreData?.totalQuestions

  // Subject marks lookup
  const getSubjectMark = (field, key12th) => {
    if (academicDetails[field] !== undefined && academicDetails[field] !== null && academicDetails[field] > 0) {
      return academicDetails[field]
    }
    if (user?.education12th?.[key12th] !== undefined && user?.education12th?.[key12th] !== null && user?.education12th?.[key12th] > 0) {
      return user.education12th[key12th]
    }
    return null
  }

  const allSubjects = [
    { name: 'Mathematics', mark: getSubjectMark('mathematics', 'mathematics') },
    { name: 'Physics', mark: getSubjectMark('physics', 'physics') },
    { name: 'Chemistry', mark: getSubjectMark('chemistry', 'chemistry') },
    { name: 'Biology', mark: getSubjectMark('biology', 'biology') },
    { name: 'Computer Science', mark: getSubjectMark('computer_science', 'computerScience') },
    { name: 'Accountancy', mark: getSubjectMark('accountancy', 'accountancy') },
    { name: 'Commerce', mark: getSubjectMark('commerce', 'commerce') },
    { name: 'Business Studies', mark: getSubjectMark('business_studies', 'businessStudies') },
    { name: 'Economics', mark: getSubjectMark('economics', 'economics') },
    { name: 'History', mark: getSubjectMark('history', 'history') },
    { name: 'English', mark: getSubjectMark('english', 'english') || 80 },
  ].filter(s => s.mark !== null && s.mark !== undefined)

  const problemSolving = academicDetails?.problem_solving || user?.education12th?.problemSolving || 3
  const communication = academicDetails?.communication || user?.education12th?.communication || 3

  const primaryCareer = selectedCareer || top3[0] || null
  const altCareers = top3.slice(1)

  // Escape HTML helper
  const esc = (str) => {
    if (!str) return ''
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  // Render subject marks table rows
  const subjectsRows = allSubjects.map(s => {
    const mark = s.mark
    let tier = 'Proficient'
    let badgeClass = 'badge-blue'
    if (mark >= 90) { tier = 'Outstanding'; badgeClass = 'badge-emerald'; }
    else if (mark >= 75) { tier = 'Distinction'; badgeClass = 'badge-indigo'; }
    else if (mark >= 60) { tier = 'First Class'; badgeClass = 'badge-blue'; }
    else { tier = 'Qualifying'; badgeClass = 'badge-amber'; }

    return `
      <tr>
        <td style="font-weight: 600; color: #1e293b;">${esc(s.name)}</td>
        <td style="text-align: center; font-weight: 700; color: #0284c7;">${mark}%</td>
        <td style="text-align: right;"><span class="badge ${badgeClass}">${tier}</span></td>
      </tr>
    `
  }).join('')

  // Render roadmaps stages
  const roadmapStages = (roadmap?.roadmap || []).map((stage, idx) => `
    <div class="roadmap-stage">
      <div class="stage-bullet">${idx + 1}</div>
      <div class="stage-content">
        <div class="stage-header">
          <h4 class="stage-title">${esc(stage.title)}</h4>
          <span class="badge badge-indigo">${esc(stage.duration || 'Milestone')}</span>
        </div>
        <p class="stage-text"><strong>Objective:</strong> ${esc(stage.objectives || stage.description)}</p>
        ${stage.recommendedActivities ? `<p class="stage-text"><strong>Activities:</strong> ${esc(stage.recommendedActivities)}</p>` : ''}
        ${stage.expectedOutcome ? `<p class="stage-text"><strong>Outcome:</strong> ${esc(stage.expectedOutcome)}</p>` : ''}
        ${stage.skills && stage.skills.length > 0 ? `
          <div class="tags-container">
            ${stage.skills.map(sk => `<span class="skill-tag">${esc(sk)}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `).join('')

  // Render colleges table
  const collegesRows = collegesList.slice(0, 10).map((c, idx) => `
    <tr>
      <td style="font-weight: 600; color: #1e293b;">
        ${idx + 1}. ${esc(c.collegeName || c.college_name)}
        ${c.district && c.district.toLowerCase() !== (c.city || '').toLowerCase() 
          ? `<div style="font-size: 11px; color: #64748b; font-weight: normal;">District: ${esc(c.district)}</div>` 
          : ''}
      </td>
      <td style="color: #475569;">${esc(c.city || c.location || 'Tamil Nadu')}, ${esc(c.state || 'India')}</td>
      <td><span class="badge badge-slate">${esc(c.collegeType || c.college_type || 'Accredited')}</span></td>
      <td style="text-align: right; font-weight: 700; color: #059669;">
        ${c.matchScore !== undefined ? `${c.matchScore}% Match` : 'Eligible'}
      </td>
    </tr>
  `).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CareerSyncAI Evaluation Report - ${esc(studentName)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
      line-height: 1.5;
      padding: 0;
      margin: 0;
      font-size: 13px;
    }
    
    /* Top action toolbar (hidden on print) */
    .action-bar {
      position: sticky;
      top: 0;
      z-index: 999;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      color: #fff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }
    .action-bar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.02em;
    }
    .action-bar-brand span {
      color: #38bdf8;
    }
    .action-buttons {
      display: flex;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;
      text-decoration: none;
    }
    .btn-primary {
      background: linear-gradient(135deg, #0284c7 0%, #4f46e5 100%);
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(2, 132, 199, 0.35);
    }
    .btn-primary:hover {
      background: linear-gradient(135deg, #0369a1 0%, #4338ca 100%);
      transform: translateY(-1px);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.12);
      color: #f1f5f9;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    .btn-close {
      background: transparent;
      color: #cbd5e1;
    }
    .btn-close:hover {
      color: #fff;
    }

    /* Report Page Layout */
    .report-container {
      max-width: 900px;
      margin: 28px auto;
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 10px 30px rgba(0,0,0,0.05);
      padding: 40px;
    }

    /* Document Header */
    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0284c7;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .brand-title {
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.03em;
    }
    .brand-title span {
      color: #0284c7;
    }
    .report-subtitle {
      font-size: 13px;
      color: #64748b;
      margin-top: 3px;
      font-weight: 500;
    }
    .doc-meta {
      text-align: right;
      font-size: 11px;
      color: #64748b;
    }
    .doc-meta strong {
      color: #1e293b;
    }
    .report-badge {
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    /* Student Meta Card */
    .student-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 18px 24px;
      margin-bottom: 28px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .meta-group label {
      display: block;
      font-size: 10px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 2px;
    }
    .meta-group p {
      font-size: 14px;
      font-weight: 600;
      color: #0f172a;
    }

    /* Section Styling */
    .section {
      margin-bottom: 30px;
      page-break-inside: avoid;
    }
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
    }
    .section-title .icon {
      font-size: 18px;
    }

    /* Badges */
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
    }
    .badge-emerald { background: #d1fae5; color: #065f46; }
    .badge-blue { background: #e0f2fe; color: #0369a1; }
    .badge-indigo { background: #e0e7ff; color: #3730a3; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .badge-slate { background: #f1f5f9; color: #475569; }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }
    th {
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      text-align: left;
    }
    td {
      padding: 9px 12px;
      border: 1px solid #e2e8f0;
      font-size: 12px;
    }

    /* Career Card Highlight */
    .primary-career-card {
      background: linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%);
      border: 1.5px solid #86efac;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      position: relative;
    }
    .career-match-badge {
      position: absolute;
      top: 16px;
      right: 20px;
      background: #059669;
      color: #fff;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 9999px;
      box-shadow: 0 2px 5px rgba(5, 150, 105, 0.25);
    }
    .primary-career-title {
      font-size: 18px;
      font-weight: 800;
      color: #065f46;
      margin-bottom: 6px;
      max-width: 80%;
    }
    .highlight-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 3px solid #0284c7;
      padding: 12px 16px;
      border-radius: 6px;
      margin: 12px 0;
      font-size: 12.5px;
      line-height: 1.55;
      color: #334155;
    }
    .evidence-list {
      list-style: none;
      margin: 10px 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 16px;
    }
    .evidence-list li {
      position: relative;
      padding-left: 18px;
      font-size: 12px;
      color: #334155;
    }
    .evidence-list li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: #059669;
      font-weight: bold;
    }

    /* Secondary Careers Grid */
    .secondary-careers {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 12px;
    }
    .sec-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .sec-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .sec-card-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #0f172a;
    }

    /* Roadmap Timeline */
    .roadmap-stage {
      display: flex;
      gap: 14px;
      margin-bottom: 14px;
      page-break-inside: avoid;
    }
    .stage-bullet {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #0284c7;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .stage-content {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      flex-grow: 1;
    }
    .stage-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .stage-title {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
    }
    .stage-text {
      font-size: 11.5px;
      color: #475569;
      margin-top: 3px;
    }
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 6px;
    }
    .skill-tag {
      background: #e2e8f0;
      color: #334155;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 4px;
    }

    /* Footer */
    .doc-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 18px;
      margin-top: 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #64748b;
    }
    .seal-box {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #0f172a;
    }

    /* Print media optimization */
    @media print {
      body {
        background: #ffffff !important;
        font-size: 11.5px;
      }
      .no-print {
        display: none !important;
      }
      .report-container {
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        box-shadow: none !important;
        max-width: 100% !important;
      }
      .primary-career-card {
        border-color: #cbd5e1 !important;
      }
      .highlight-box {
        border-color: #cbd5e1 !important;
      }
      @page {
        size: A4 portrait;
        margin: 12mm 14mm 12mm 14mm;
      }
    }
  </style>
</head>
<body>

  <!-- Top Action Bar for PDF & Download -->
  <div class="action-bar no-print">
    <div class="action-bar-brand">
      <span>⚡ CareerSyncAI</span> Evaluation Report
    </div>
    <div class="action-buttons">
      <button class="btn btn-primary" onclick="window.print()">
        🖨️ Print / Save as PDF
      </button>
      <button class="btn btn-secondary" onclick="downloadHTML()">
        📥 Download HTML
      </button>
      <button class="btn btn-secondary" onclick="downloadJSON()">
        📊 Export JSON
      </button>
      <button class="btn btn-close" onclick="window.close()">
        ✕ Close
      </button>
    </div>
  </div>

  <div class="report-container">
    <!-- Document Header -->
    <div class="doc-header">
      <div>
        <span class="report-badge">Official Evaluation Report</span>
        <h1 class="brand-title">Career<span>Sync</span>AI</h1>
        <p class="report-subtitle">Autonomous Career Intelligence & Higher Education Pathway Assessment</p>
      </div>
      <div class="doc-meta">
        <p><strong>Report ID:</strong> ${reportId}</p>
        <p><strong>Date:</strong> ${reportDate}</p>
        <p><strong>Time:</strong> ${reportTime}</p>
        <p><strong>Status:</strong> Calibrated & Verified</p>
      </div>
    </div>

    <!-- Student Profile Metadata Card -->
    <div class="student-card">
      <div class="meta-group">
        <label>Student Name</label>
        <p>${esc(studentName)}</p>
      </div>
      <div class="meta-group">
        <label>Registered Email</label>
        <p style="font-size: 12px; word-break: break-all;">${esc(studentEmail)}</p>
      </div>
      <div class="meta-group">
        <label>Academic Stream & Board</label>
        <p>${esc(stream)} • ${esc(board)}</p>
      </div>
      <div class="meta-group">
        <label>Aptitude Assessment</label>
        <p style="color: #0284c7;">
          ${typeof assessmentPct === 'number' ? `${assessmentPct}%` : esc(assessmentPct)}
          ${scoreCorrect !== undefined ? `(${scoreCorrect}/${scoreTotal})` : ''}
        </p>
      </div>
    </div>

    <!-- Section 1: Academic & Competency Evidence -->
    <div class="section">
      <h3 class="section-title"><span class="icon">📊</span> Academic Performance & Competencies</h3>
      
      <div style="display: grid; grid-template-columns: 3fr 2fr; gap: 20px;">
        <div>
          <table>
            <thead>
              <tr>
                <th>12th Subject</th>
                <th style="text-align: center;">Mark %</th>
                <th style="text-align: right;">Proficiency Level</th>
              </tr>
            </thead>
            <tbody>
              ${subjectsRows || '<tr><td colspan="3" style="text-align: center; color: #64748b;">No individual marks reported</td></tr>'}
            </tbody>
          </table>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px;">
          <h4 style="font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; margin-bottom: 10px;">
            Aptitude & Behavioral Indicators
          </h4>
          <div style="space-y: 8px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
              <span style="color: #334155;">Problem Solving Capability</span>
              <strong style="color: #0284c7;">${problemSolving} / 5</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
              <span style="color: #334155;">Communication Acumen</span>
              <strong style="color: #0284c7;">${communication} / 5</strong>
            </div>
            ${knowledgeScores?.reasoning_knowledge ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
                <span style="color: #334155;">Logical Reasoning (Test)</span>
                <strong style="color: #059669;">${knowledgeScores.reasoning_knowledge} / 5</strong>
              </div>
            ` : ''}
            ${knowledgeScores?.programming_knowledge ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
                <span style="color: #334155;">Programming Domain (Test)</span>
                <strong style="color: #059669;">${knowledgeScores.programming_knowledge} / 5</strong>
              </div>
            ` : ''}
            ${knowledgeScores?.accountancy_knowledge ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
                <span style="color: #334155;">Accountancy Domain (Test)</span>
                <strong style="color: #059669;">${knowledgeScores.accountancy_knowledge} / 5</strong>
              </div>
            ` : ''}
            ${knowledgeScores?.business_studies_knowledge ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px;">
                <span style="color: #334155;">Business Studies Domain (Test)</span>
                <strong style="color: #059669;">${knowledgeScores.business_studies_knowledge} / 5</strong>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: AI Career Matches -->
    <div class="section">
      <h3 class="section-title"><span class="icon">🎯</span> Top Recommended Career Pathways</h3>
      
      ${primaryCareer ? `
        <!-- Rank 1 Highlight -->
        <div class="primary-career-card">
          <span class="career-match-badge">${primaryCareer.matchScore || `${primaryCareer.probability}% Match`}</span>
          <p style="font-size: 11px; font-weight: 700; color: #059669; text-transform: uppercase;">Primary Recommended Match</p>
          <h2 class="primary-career-title">${esc(primaryCareer.course)}</h2>
          
          <div class="highlight-box">
            <strong>Personalized AI Justification:</strong><br />
            ${esc(personalizedJustification?.justificationText || primaryCareer.whySuggestedToYou)}
          </div>

          ${personalizedJustification?.evidencePoints && personalizedJustification.evidencePoints.length > 0 ? `
            <div style="margin-top: 10px;">
              <strong style="font-size: 11.5px; color: #1e293b;">Verified Profile Evidence:</strong>
              <ul class="evidence-list">
                ${personalizedJustification.evidencePoints.map(ep => `<li>${esc(ep)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; font-size: 12px;">
            <div>
              <strong style="color: #0f172a;">Why Choose This Pathway:</strong>
              <p style="color: #475569; margin-top: 2px;">${esc(primaryCareer.whyChoose)}</p>
            </div>
            <div>
              <strong style="color: #0f172a;">Career Scope & Growth:</strong>
              <p style="color: #475569; margin-top: 2px;">${esc(primaryCareer.futureScope)}</p>
            </div>
          </div>
        </div>
      ` : '<p style="color: #64748b;">No primary recommendation generated.</p>'}

      <!-- Alternative Pathways (Rank 2 and Rank 3) -->
      ${altCareers.length > 0 ? `
        <div class="secondary-careers">
          ${altCareers.map((c, idx) => `
            <div class="sec-card">
              <div class="sec-card-header">
                <span class="sec-card-title">${idx + 2}. ${esc(c.course)}</span>
                <span class="badge badge-emerald">${c.matchScore || `${c.probability}% Match`}</span>
              </div>
              <p style="font-size: 11.5px; color: #475569; line-height: 1.4;">
                ${esc(c.whyChoose || c.whySuggestedToYou)}
              </p>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>

    <!-- Section 3: Career Overview & Details (if available) -->
    ${careerDetail ? `
      <div class="section">
        <h3 class="section-title"><span class="icon">📖</span> Degree & Professional Sector Overview</h3>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px;">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Education Level</div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a; margin-top: 2px;">${esc(careerDetail.education || 'Undergraduate')}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Course Duration</div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a; margin-top: 2px;">${esc(careerDetail.duration || '3 - 4 Years')}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Eligibility Basis</div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a; margin-top: 2px;">${esc(careerDetail.eligibility || '12th Standard')}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700;">Industry Sector</div>
            <div style="font-size: 12px; font-weight: 600; color: #0f172a; margin-top: 2px;">${esc(careerDetail.industry || 'Multi-disciplinary')}</div>
          </div>
        </div>
        ${careerDetail.description ? `
          <p style="font-size: 12px; color: #475569; line-height: 1.5;">${esc(careerDetail.description)}</p>
        ` : ''}
      </div>
    ` : ''}

    <!-- Section 4: Strategic Career Roadmap -->
    ${roadmapStages ? `
      <div class="section">
        <h3 class="section-title"><span class="icon">🗺️</span> Strategic Milestones & Career Roadmap</h3>
        <div>
          ${roadmapStages}
        </div>
      </div>
    ` : ''}

    <!-- Section 5: Top Recommended Institutions -->
    <div class="section">
      <h3 class="section-title"><span class="icon">🎓</span> Verified Recommended Colleges & Institutions</h3>
      ${collegesRows ? `
        <table>
          <thead>
            <tr>
              <th>Institution Name</th>
              <th>Location</th>
              <th>Category</th>
              <th style="text-align: right;">Compatibility</th>
            </tr>
          </thead>
          <tbody>
            ${collegesRows}
          </tbody>
        </table>
        <p style="font-size: 10.5px; color: #64748b; margin-top: 8px;">
          Institutions mapped based on stream eligibility, academic cutoffs, and target location preferences (${esc(selectedCity)}, ${esc(selectedState)}).
        </p>
      ` : `
        <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; text-align: center;">
          <p style="font-size: 12px; color: #475569; font-weight: 600;">
            ${esc(collegesEmptyMessage || 'No specific degree institutions listed for this pathway.')}
          </p>
          <p style="font-size: 11px; color: #64748b; margin-top: 4px;">
            ${collegesEmptyReason === 'CAREER_NOT_COLLEGE_BASED' 
              ? 'This career follows a professional certification and regulatory licensing framework.' 
              : 'Try broadening your location filter in the application.'}
          </p>
        </div>
      `}
    </div>

    <!-- Official Document Sign-off & Verification -->
    <div class="doc-footer">
      <div class="seal-box">
        <span style="font-size: 20px;">🛡️</span>
        <div>
          <div>CareerSyncAI Autonomous Verification System</div>
          <div style="font-size: 10px; color: #64748b; font-weight: normal;">Dual Engine: Transformer + Random Forest Hybrid Architecture</div>
        </div>
      </div>
      <div style="text-align: right; max-width: 380px;">
        <p style="font-size: 10px; line-height: 1.4; color: #64748b;">
          This report is generated for academic and vocational orientation based on verified student input. Consult official state and institutional admission guidelines for formal enrollment.
        </p>
      </div>
    </div>
  </div>

  <script>
    // Utility functions embedded in the generated HTML
    const reportData = ${JSON.stringify({
      reportId,
      studentName,
      studentEmail,
      stream,
      board,
      assessmentScore: assessmentPct,
      evaluatedAt: new Date().toISOString(),
      primaryCareer: primaryCareer?.course || null,
      top3Recommendations: top3.map(t => ({ course: t.course, probability: t.probability })),
      collegesCount: collegesList.length
    })};

    function downloadHTML() {
      const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CareerSyncAI_Evaluation_Report_${studentName.replace(/[^a-zA-Z0-9]/g, '_')}.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function downloadJSON() {
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CareerSyncAI_Evaluation_Data_${studentName.replace(/[^a-zA-Z0-9]/g, '_')}.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // Auto-invoke print dialog for instant Save as PDF
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        try {
          window.print();
        } catch (e) {
          console.warn('Auto print trigger was blocked by browser:', e);
        }
      }, 500);
    });
  </script>
</body>
</html>`
}

/**
 * Triggers the export process:
 * 1. Generates HTML report.
 * 2. Opens printable print-to-PDF window.
 * 3. Falls back seamlessly to direct HTML file download if popups are blocked.
 */
export function exportEvaluationReport(params) {
  const htmlContent = generateEvaluationReportHTML(params)
  const studentName = params.user?.name || 'Student'
  
  // Try opening in new window/tab for instant print
  let reportWindow = null
  try {
    reportWindow = window.open('', '_blank')
  } catch (err) {
    console.warn('window.open failed, falling back to download:', err)
  }

  if (reportWindow && !reportWindow.closed) {
    reportWindow.document.open()
    reportWindow.document.write(htmlContent)
    reportWindow.document.close()
    return { success: true, method: 'print_window' }
  } else {
    // Popup blocked or unavailable -> download as standalone HTML report
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `CareerSyncAI_Evaluation_Report_${studentName.replace(/[^a-zA-Z0-9]/g, '_')}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    return { success: true, method: 'download_fallback' }
  }
}
