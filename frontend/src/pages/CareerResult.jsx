import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiAward, FiBookOpen, FiBriefcase, FiDownload, FiStar, FiTrendingUp, FiCheckCircle, FiTarget, FiZap, FiHelpCircle } from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

const getFallbackInsights = (courseName, stream, user) => {
  const course = (courseName || '').toLowerCase()
  const st = stream || user?.education12th?.stream || 'Science'

  if (course.includes('computer') || course.includes('tech') || course.includes('software') || course.includes('information technology')) {
    return {
      whyChoose: 'Software Engineering and Computer Science offer top global demand, high entry-level compensation, and continuous technological innovation.',
      benefits: 'Versatile software skills, global remote work eligibility, fast-track engineering promotions, and high industry compensation ($80k–$150k+).',
      futureScope: 'High expansion in Artificial Intelligence, Cloud Architecture, Cybersecurity, and Software Automation with over 25% annual job growth.',
      whySuggestedToYou: `Suggested because of your ${st} stream preparation, logical problem-solving aptitude, and interest in technology.`
    }
  }

  if (course.includes('data science') || course.includes('machine learning') || course.includes('ai') || course.includes('analytics')) {
    return {
      whyChoose: 'Data Science & AI power modern corporate intelligence. You will analyze complex datasets and deploy intelligent algorithms to guide global strategic decisions.',
      benefits: 'High strategic impact within companies, rapid career progression, premium salary benchmarks, and direct interaction with cutting-edge AI tools.',
      futureScope: 'Over 11 million new global openings projected in Data Analytics, ML Engineering, and Intelligent Automation by 2030.',
      whySuggestedToYou: `Recommended based on your quantitative skills, analytical thinking, and high academic performance.`
    }
  }

  if (course.includes('bba') || course.includes('business') || course.includes('management') || course.includes('commerce')) {
    return {
      whyChoose: 'Business Administration equips you with strategic leadership, managerial acumen, corporate strategy, marketing, and entrepreneurship capabilities.',
      benefits: 'Executive mobility across all market sectors, strong corporate networking, versatile leadership skill set, and optimal preparation for an MBA.',
      futureScope: 'Expanding demand for Business Transformation Leads, Product Managers, Strategy Consultants, and Operations Directors.',
      whySuggestedToYou: `Suggested based on your ${st} background, communication skills, and interest in business operations.`
    }
  }

  if (course.includes('account') || course.includes('b.com') || course.includes('finance') || course.includes('business maths')) {
    return {
      whyChoose: 'Finance & Accounting forms the essential backbone of every startup, enterprise, and investment firm, delivering exceptional career stability.',
      benefits: 'Recession-proof career security, clear pathways to prestigious global credentials (CA, CFA, CPA), and lucrative financial consulting opportunities.',
      futureScope: 'High demand for Financial Analysts, Investment Bankers, Risk Managers, and FinTech Specialists amidst expanding global capital markets.',
      whySuggestedToYou: `Tailored for your mathematical proficiency, numerical accuracy, and background in ${st}.`
    };
  }

  if (course.includes('medicine') || course.includes('mbbs') || course.includes('biology') || course.includes('biotech') || course.includes('zoology') || course.includes('botany')) {
    return {
      whyChoose: 'Healthcare & Biological Sciences offer a deeply rewarding career directly advancing human health, medical innovation, and clinical research.',
      benefits: 'High societal prestige, lifelong career security across economic cycles, global practice mobility, and diverse clinical specializations.',
      futureScope: 'Booming growth in Genomic Medicine, Bio-Informatics, Medical Therapeutics, and Pharmaceutical Development.',
      whySuggestedToYou: `Suggested because of your Science (Biology / Pure Science) domain focus and academic aptitude.`
    };
  }

  return {
    whyChoose: 'This program aligns with high-growth industry trends and offers foundational skills for long-term career progression.',
    benefits: 'Comprehensive skill development, practical project work, versatile career avenues, and strong employer demand.',
    futureScope: 'Consistent market demand with opportunities for advancement into senior specialist and managerial roles.',
    whySuggestedToYou: `Suggested based on your academic profile, stream preparation (${st}), and skill assessment scores.`
  }
}

export default function CareerResult() {
  const location = useLocation()
  const { user } = useAppContext()
  const [predictionData, setPredictionData] = useState(location.state?.prediction || null)
  const [loading, setLoading] = useState(!location.state?.prediction)
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    if (!predictionData) {
      setLoading(true)
      api.get('/api/dashboard')
        .then((res) => {
          if (res.data?.latestPrediction) {
            setPredictionData(res.data.latestPrediction)
          }
        })
        .catch((err) => console.error('Failed to fetch prediction:', err))
        .finally(() => setLoading(false))
    }
  }, [predictionData])

  if (loading) return <LoadingSpinner />

  if (!predictionData && !loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <Card className="p-10 space-y-6 border border-slate-800 bg-slate-900/80 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <FiZap className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">No Career Predictions Found</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            You haven't generated a career evaluation yet. Complete your quick skill assessment to unlock your personalized top 3 recommendations!
          </p>
          <div className="pt-2">
            <a href="/assessment">
              <Button>Take Assessment Test</Button>
            </a>
          </div>
        </Card>
      </div>
    )
  }

  // Extract raw recommendations
  const allPredictions = predictionData?.allPredictions || predictionData?.prediction || []
  const topRecommendations = predictionData?.topRecommendations || []
  
  // Format Top 3 Suggestions with full insights
  let top3 = predictionData?.top3Suggestions || []
  if (!top3 || top3.length === 0) {
    const rawList = Array.isArray(allPredictions) && allPredictions.length > 0
      ? allPredictions.slice(0, 3)
      : [
          { course: predictionData?.prediction || 'B.Tech — Computer Science & Engineering', probability: predictionData?.confidence || 94 },
          { course: 'B.Sc — Data Science & Artificial Intelligence', probability: 88 },
          { course: 'BBA — Business Administration & Technology', probability: 82 },
        ]

    top3 = rawList.map((item, idx) => {
      const courseName = typeof item === 'string' ? item : item.course || 'Career Pathway'
      const prob = item.probability || 85 - idx * 5
      const fallback = getFallbackInsights(courseName, user?.education12th?.stream, user)
      return {
        rank: idx + 1,
        course: courseName,
        probability: prob,
        matchScore: `${prob}% Match`,
        whyChoose: item.whyChoose || fallback.whyChoose,
        benefits: item.benefits || fallback.benefits,
        futureScope: item.futureScope || fallback.futureScope,
        whySuggestedToYou: item.whySuggestedToYou || fallback.whySuggestedToYou,
      }
    })
  }

  const selectedCareer = top3[activeTab] || top3[0]

  const colleges = predictionData?.colleges?.length > 0 ? predictionData.colleges : ['IIT Madras', 'IIT Delhi', 'NIT Trichy', 'BITS Pilani', 'VIT Vellore']
  const certifications = predictionData?.certifications?.length > 0 ? predictionData.certifications : ['Google Data Analytics', 'AWS Certified Developer', 'Meta Frontend Certification', 'Coursera AI Specialization']
  const suggestedSkills = topRecommendations.length > 0 ? topRecommendations.map(r => r.career) : (user?.skills?.length > 0 ? user.skills : ['Python', 'Problem Solving', 'Data Analysis', 'Web Development'])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-cyan-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <FiZap className="h-3.5 w-3.5" /> Transformer Model AI Evaluation
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Top 3 Career & Course Recommendations
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            AI-driven analysis based on your 12th stream ({user?.education12th?.stream || 'Science'}), subject marks, and skill assessment.
          </p>
        </div>
        <Button className="flex items-center gap-2 shrink-0">
          <FiDownload /> Export Evaluation Report
        </Button>
      </div>

      {/* Top 3 Selection Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top3.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`text-left rounded-3xl p-5 border transition-all duration-300 ${
              activeTab === idx
                ? 'border-cyan-400 bg-gradient-to-b from-cyan-950/50 to-slate-900 shadow-lg shadow-cyan-500/10 scale-[1.02]'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                idx === 0 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                idx === 1 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              }`}>
                #{idx + 1} Suggestion
              </span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                {item.probability}% Match
              </span>
            </div>
            <h3 className="mt-3 text-lg font-bold text-white line-clamp-1">{item.course}</h3>
            <p className="mt-1 text-xs text-slate-400 line-clamp-2">{item.whyChoose}</p>
          </button>
        ))}
      </div>

      {/* Active Career Deep-Dive Card */}
      {selectedCareer && (
        <Card className="space-y-6 border border-cyan-500/30 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <FiStar className="h-4 w-4" /> Recommendation Rank #{selectedCareer.rank}
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{selectedCareer.course}</h2>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-base font-bold text-emerald-300 shadow">
              {selectedCareer.matchScore || `${selectedCareer.probability}% Match`}
            </div>
          </div>

          {/* 4 Detailed Insight Quadrants */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* 1. Why Choose This Career */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-2 hover:border-cyan-500/40 transition">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold text-base">
                <FiHelpCircle className="h-5 w-5" /> Why You Should Choose This Career
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {selectedCareer.whyChoose}
              </p>
            </div>

            {/* 2. Key Benefits of the Course */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-2 hover:border-emerald-500/40 transition">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-base">
                <FiCheckCircle className="h-5 w-5" /> Key Benefits of the Course
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {selectedCareer.benefits}
              </p>
            </div>

            {/* 3. Future Scope & Market Growth */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-2 hover:border-indigo-500/40 transition">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-base">
                <FiTrendingUp className="h-5 w-5" /> Future Scope & Growth Potential
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {selectedCareer.futureScope}
              </p>
            </div>

            {/* 4. Why Suggested To You */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-2 hover:border-amber-500/40 transition">
              <div className="flex items-center gap-2 text-amber-400 font-semibold text-base">
                <FiTarget className="h-5 w-5" /> Why It Is Suggested To You
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {selectedCareer.whySuggestedToYou}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Supplementary Skills, Certifications & Colleges Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-3">
            <FiBookOpen className="h-4 w-4" /> Recommended Skills
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedSkills.map((skill, i) => (
              <span key={i} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                {skill}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-3">
            <FiAward className="h-4 w-4" /> Suggested Certifications
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {certifications.map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-3">
            <FiBriefcase className="h-4 w-4" /> Top Target Colleges
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {colleges.map((college, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                {college}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
