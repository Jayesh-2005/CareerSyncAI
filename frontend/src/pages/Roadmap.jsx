import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { FiCompass, FiClock, FiZap, FiArrowRight, FiCheckCircle } from 'react-icons/fi'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

const getCourseRoadmap = (courseName) => {
  const course = (courseName || '').toLowerCase()

  if (course.includes('data science') || course.includes('machine learning') || course.includes('ai') || course.includes('analytics')) {
    return {
      courseTitle: courseName || 'B.Sc — Data Science & Artificial Intelligence',
      duration: '3-Year Specialized Program',
      milestones: [
        { stage: 'Phase 01: Mathematics & Python', title: 'Linear Algebra, Probability & Python Programming', desc: 'Master NumPy, Pandas, Vector Calculus, Matrix Transformations, and Statistical Hypothesis Testing.', duration: 'Months 1-6' },
        { stage: 'Phase 02: Machine Learning', title: 'Supervised & Unsupervised ML Algorithms', desc: 'Build Predictive Models with Scikit-Learn, Regression, Decision Trees, Clustering, and Feature Engineering.', duration: 'Months 7-12' },
        { stage: 'Phase 03: Deep Learning & NLP', title: 'Neural Networks, PyTorch & Large Language Models', desc: 'Train Convolutional Neural Networks, Transformers, BERT/LLM fine-tuning, and Computer Vision.', duration: 'Months 13-18' },
        { stage: 'Phase 04: Big Data Pipelines', title: 'Data Engineering & Model Deployment (MLOps)', desc: 'Build ETL pipelines using Spark, SQL, FastAPI, Docker, and AWS SageMaker model hosting.', duration: 'Months 19-24' },
        { stage: 'Phase 05: Data Science Placement', title: 'Data Portfolio, Kaggle Competitions & Placement', desc: 'Complete end-to-end ML case studies, showcase Kaggle notebook badges, and crack Data Scientist interviews.', duration: 'Career Launch' },
      ]
    }
  }

  if (course.includes('computer') || course.includes('b.tech') || course.includes('b.e.') || course.includes('software') || course.includes('it') || course.includes('bca')) {
    return {
      courseTitle: courseName || 'B.Tech — Computer Science & Engineering',
      duration: '4-Year Engineering Pathway',
      milestones: [
        { stage: 'Phase 01: Core Fundamentals', title: 'Data Structures & Algorithmic Problem Solving', desc: 'Master C++/Java/Python, Object-Oriented Design, Complexity Analysis, and Discrete Math.', duration: 'Months 1-6' },
        { stage: 'Phase 02: Software Systems', title: 'Web Development & Database Architecture', desc: 'Build full-stack applications with React, Node.js, SQL/NoSQL databases, and RESTful APIs.', duration: 'Months 7-12' },
        { stage: 'Phase 03: Specialization', title: 'System Design & Cloud MLOps', desc: 'Explore System Architecture, Docker, Kubernetes, AWS Cloud Infrastructure, and DevOps pipelines.', duration: 'Months 13-18' },
        { stage: 'Phase 04: Advanced Projects', title: 'Enterprise Capstone & Open Source', desc: 'Develop production-ready scalable systems, contribute to open-source repositories, and deploy live apps.', duration: 'Months 19-24' },
        { stage: 'Phase 05: Industry Placement', title: 'Tech Interviews, Mock Coding & Placement', desc: 'DSA interview prep, System Design mock interviews, resume optimization, and campus placements.', duration: 'Career Launch' },
      ]
    }
  }

  if (course.includes('medicine') || course.includes('mbbs') || course.includes('nursing') || course.includes('bams') || course.includes('pharmacy') || course.includes('medical') || course.includes('biotech')) {
    return {
      courseTitle: courseName || 'MBBS — Bachelor of Medicine & Bachelor of Surgery',
      duration: '5.5-Year Medical Pathway',
      milestones: [
        { stage: 'Phase 01: Pre-Clinical Sciences', title: 'Human Anatomy, Physiology & Biochemistry', desc: 'Deep dive into human organ systems, cellular biochemistry, cadaver dissection, and physiological processes.', duration: 'Year 1 - 1.5' },
        { stage: 'Phase 02: Para-Clinical Mastery', title: 'Pathology, Microbiology, Pharmacology & Forensic Medicine', desc: 'Understand disease mechanisms, pathogen identification, drug dynamics, and medical toxicology.', duration: 'Year 2 - 3' },
        { stage: 'Phase 03: Clinical Rotations', title: 'General Medicine, Surgery, Pediatrics & Obstetrics', desc: 'Bedside clinical postings, patient diagnosis, ward rounds, emergency triage, and surgical assistance.', duration: 'Year 3.5 - 4.5' },
        { stage: 'Phase 04: Compulsory Internship', title: '12-Month Rotational Medical Internship', desc: 'Hands-on clinical practice in hospital wards, Casualty/ICU management, community health, and OPDs.', duration: 'Year 4.5 - 5.5' },
        { stage: 'Phase 05: Medical Licensing', title: 'NEET-PG / NEXT Examination & Specialization', desc: 'Clear national board licensing, qualify for MD/MS specialization, or enter clinical practice.', duration: 'Medical Practice' },
      ]
    }
  }

  if (course.includes('bba') || course.includes('business') || course.includes('management') || course.includes('entrepreneurship')) {
    return {
      courseTitle: courseName || 'BBA — Business Administration & Corporate Strategy',
      duration: '3-Year Management Degree',
      milestones: [
        { stage: 'Phase 01: Business Foundations', title: 'Microeconomics, Business Math & Financial Accounting', desc: 'Master fundamental economic principles, corporate accounting standards, and business communication.', duration: 'Months 1-6' },
        { stage: 'Phase 02: Core Operations', title: 'Marketing Management, HR & Organizational Behavior', desc: 'Study consumer psychology, brand strategy, talent acquisition, and organizational dynamics.', duration: 'Months 7-12' },
        { stage: 'Phase 03: Corporate Strategy', title: 'Financial Management, Business Analytics & Supply Chain', desc: 'Corporate valuation, capital budgeting, digital analytics, and global logistics strategy.', duration: 'Months 13-18' },
        { stage: 'Phase 04: Internship & Capstone', title: 'Corporate Internship & Startup Venture Business Plan', desc: '2-month summer internship at corporate enterprise, strategic consulting project, and business plan pitch.', duration: 'Months 19-24' },
        { stage: 'Phase 05: Management Placement', title: 'Product Management, Case Competition & CAT/MBA Prep', desc: 'Crack Management Trainee placements, lead business case competitions, or prepare for top MBA entrances.', duration: 'Career Launch' },
      ]
    }
  }

  if (course.includes('account') || course.includes('b.com') || course.includes('finance') || course.includes('commerce')) {
    return {
      courseTitle: courseName || 'B.Com — Accounting, Taxation & Financial Services',
      duration: '3-Year Professional Program',
      milestones: [
        { stage: 'Phase 01: Financial Accounting', title: 'Advanced Bookkeeping & Corporate Law', desc: 'Master accounting standards, debit/credit mechanics, company law, and business mathematics.', duration: 'Months 1-6' },
        { stage: 'Phase 02: Taxation & Auditing', title: 'Direct/Indirect Tax, GST & Statutory Auditing', desc: 'Taxation compliance, GST filing, auditing standards, internal controls, and cost accounting.', duration: 'Months 7-12' },
        { stage: 'Phase 03: Financial Modeling', title: 'Corporate Finance, Tally Prime & Advanced Excel', desc: 'Financial modeling, valuation spreadsheets, Tally ERP, and portfolio management fundamentals.', duration: 'Months 13-18' },
        { stage: 'Phase 04: Professional Articleship', title: 'CA Foundation / CMA / ACCA Foundation Prep', desc: 'Parallel preparation for CA/CPA credentials, audit firm internship, and corporate tax consulting.', duration: 'Months 19-24' },
        { stage: 'Phase 05: Finance Career', title: 'Financial Analyst, Investment Banking & Placement', desc: 'Campus placements for Audit Associates, Financial Analysts, Investment Bankers, and Tax Consultants.', duration: 'Career Launch' },
      ]
    }
  }

  if (course.includes('arts') || course.includes('economics') || course.includes('literature') || course.includes('history') || course.includes('law')) {
    return {
      courseTitle: courseName || 'B.A. — Economics, Public Policy & Strategic Communication',
      duration: '3-Year Humanities Degree',
      milestones: [
        { stage: 'Phase 01: Core Foundations', title: 'Macroeconomics, Critical Inquiry & World History', desc: 'Explore economic theories, research methodologies, political frameworks, and analytical writing.', duration: 'Months 1-6' },
        { stage: 'Phase 02: Econometrics & Policy', title: 'Econometrics, Statistics & Public Policy Analysis', desc: 'Statistical modeling with R/STATA, policy evaluation, development economics, and international relations.', duration: 'Months 7-12' },
        { stage: 'Phase 03: Media & Research', title: 'Digital Media Strategy, Journalism & UX Research', desc: 'Qualitative UX research, corporate communications, content strategy, and policy whitepapers.', duration: 'Months 13-18' },
        { stage: 'Phase 04: Field Research', title: 'Think Tank Internship & Policy Research Dissertation', desc: 'Research internship at policy think tanks, government advisory bodies, or media publishing houses.', duration: 'Months 19-24' },
        { stage: 'Phase 05: Professional Path', title: 'Economic Consultant, Policy Analyst & Public Services', desc: 'Placement in economic consulting firms, civil services prep, or Master’s in Public Policy/Economics.', duration: 'Career Launch' },
      ]
    }
  }

  return {
    courseTitle: courseName || 'Professional Domain Career Roadmap',
    duration: '3-4 Year Professional Pathway',
    milestones: [
      { stage: 'Phase 01: Core Fundamentals', title: 'Foundational Knowledge & Subject Mastery', desc: 'Build strong core concepts in your chosen domain, analytical reasoning, and practical fundamentals.', duration: 'Months 1-6' },
      { stage: 'Phase 02: Applied Exposure', title: 'Tools, Software & Practical Lab Work', desc: 'Gain hands-on experience using key industry software tools, methodologies, and framework applications.', duration: 'Months 7-12' },
      { stage: 'Phase 03: Specialization', title: 'Advanced Electives & Domain Certifications', desc: 'Develop specialized expertise through high-value skill blocks, certifications, and mentored projects.', duration: 'Months 13-18' },
      { stage: 'Phase 04: Industry Internship', title: 'Real-World Capstone & Corporate Internship', desc: 'Execute live industry projects, complete summer internships, and build an impressive portfolio.', duration: 'Months 19-24' },
      { stage: 'Phase 05: Placement Launch', title: 'Interview Preparation, Portfolio & Placement', desc: 'Refine professional presentation, conduct mock interviews, and launch your career in top companies.', duration: 'Career Launch' },
    ]
  }
}

export default function Roadmap() {
  const { user } = useAppContext()
  const [prediction, setPrediction] = useState(null)
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dashboard')
      .then((res) => {
        if (res.data?.latestPrediction) {
          setPrediction(res.data.latestPrediction)
        }
      })
      .catch((err) => console.error('Failed to load prediction for roadmap:', err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  const top3 = prediction?.top3Suggestions || []
  
  // Extract predicted course name based on active selection tab or latest top prediction
  let activeCourseName = null
  if (top3.length > 0 && top3[selectedCourseIndex]) {
    activeCourseName = top3[selectedCourseIndex].course
  } else if (prediction) {
    activeCourseName = prediction?.topPrediction?.course || 
      (typeof prediction?.topPrediction === 'string' ? prediction.topPrediction : null) ||
      prediction?.prediction ||
      null
  }

  const roadmapData = activeCourseName ? getCourseRoadmap(activeCourseName) : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <FiZap className="h-3.5 w-3.5" /> AI Custom Career Roadmap
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            {activeCourseName ? roadmapData.courseTitle : 'Personalized AI Career Roadmap'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {activeCourseName 
              ? `Tailored 5-step milestone progression for your predicted career pathway • ${roadmapData.duration}`
              : 'Complete your assessment test to generate your custom AI career milestone plan'}
          </p>
        </div>

        {activeCourseName ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-right shrink-0">
            <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">Active Prediction</p>
            <p className="text-base font-bold text-white">{top3[selectedCourseIndex]?.probability || prediction?.confidence || prediction?.topPrediction?.probability || 85}% Match</p>
          </div>
        ) : (
          <Link to="/assessment">
            <Button className="shrink-0 text-xs">Take Assessment Test</Button>
          </Link>
        )}
      </div>

      {!activeCourseName ? (
        /* Empty State Card if User Has NOT Taken Assessment Yet */
        <Card className="text-center py-16 px-6 border border-slate-800 bg-slate-900/60 shadow-2xl space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-3xl shadow-lg">
            <FiCompass />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-white">No Career Prediction Available Yet</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your personalized step-by-step career roadmap is generated dynamically based on your skill assessment test and AI prediction results.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/assessment">
              <Button className="inline-flex items-center gap-2 text-xs px-6 py-3">
                Take Assessment Test Now <FiArrowRight />
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        /* Render Roadmap Tabs & 5-Step Milestones Timeline for Predicted Course */
        <>
          {/* Top 3 Recommendation Career Selection Tabs */}
          {top3.length > 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3 flex flex-wrap gap-2">
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold w-full mb-1">Select Pathway Roadmap:</p>
              {top3.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCourseIndex(idx)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition duration-200 ${
                    selectedCourseIndex === idx
                      ? 'bg-cyan-500 text-slate-950 shadow-md scale-105'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  <span>#{s.rank} {s.course}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] ${selectedCourseIndex === idx ? 'bg-slate-950/20 text-slate-950 font-extrabold' : 'text-emerald-400 bg-emerald-500/10'}`}>
                    {s.probability}%
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {/* Main Roadmap Milestones Timeline */}
          <div className="space-y-6">
            {roadmapData.milestones.map((m, idx) => (
              <Card key={idx} className="relative border border-slate-800/80 bg-slate-900/70 p-6 hover:border-cyan-500/40 transition duration-300 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-sm font-bold text-white shadow-md">
                      0{idx + 1}
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">{m.stage}</span>
                      <h3 className="text-xl font-bold text-white mt-1">{m.title}</h3>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>

                  <div className="rounded-full border border-slate-700 bg-slate-950 px-4 py-1.5 text-xs font-semibold text-cyan-300 shrink-0 self-start md:self-center">
                    <FiClock className="inline mr-1.5" /> {m.duration}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Action Footer */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-4">
            <h3 className="text-lg font-bold text-white">Want to explore another career pathway?</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Retake your assessment test anytime to re-evaluate your academic profile and generate updated career roadmaps.
            </p>
            <div className="pt-2">
              <Link to="/assessment">
                <Button className="inline-flex items-center gap-2 text-xs">
                  Retake Assessment Test <FiArrowRight />
                </Button>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
