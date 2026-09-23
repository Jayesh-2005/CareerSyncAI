import { useEffect, useState, useMemo } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { FiAward, FiBookOpen, FiBriefcase, FiDownload, FiStar, FiTrendingUp, FiCheckCircle, FiTarget, FiZap, FiHelpCircle, FiAlertTriangle, FiExternalLink } from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'
import { exportEvaluationReport } from '../utils/exportEvaluationReport'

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

const generatePersonalizedJustification = (courseName, academicDetails = {}, knowledgeScores = {}, user = {}) => {
  const course = (courseName || '').toLowerCase();
  const stream = (academicDetails.stream || user?.education12th?.stream || '').trim().toUpperCase();

  const getMark = (field, key12th) => {
    if (academicDetails[field] !== undefined && academicDetails[field] !== null && academicDetails[field] > 0) {
      return academicDetails[field];
    }
    if (user?.education12th?.[key12th] !== undefined && user?.education12th?.[key12th] !== null && user?.education12th?.[key12th] > 0) {
      return user.education12th[key12th];
    }
    return 0;
  };

  const mathsMark = getMark('mathematics', 'mathematics');
  const csMark = getMark('computer_science', 'computerScience');
  const physicsMark = getMark('physics', 'physics');
  const chemistryMark = getMark('chemistry', 'chemistry');
  const bioMark = getMark('biology', 'biology');
  const econMark = getMark('economics', 'economics');
  const accMark = getMark('accountancy', 'accountancy');
  const bsMark = getMark('business_studies', 'businessStudies');
  const commMark = getMark('commerce', 'commerce');
  const historyMark = getMark('history', 'history');

  const problemSolving = academicDetails.problem_solving || user?.education12th?.problemSolving || 0;
  const communication = academicDetails.communication || user?.education12th?.communication || 0;

  const reasoningScore = knowledgeScores?.reasoning_knowledge || 0;
  const progScore = knowledgeScores?.programming_knowledge || 0;
  const mathsScore = knowledgeScores?.mathematics_knowledge || 0;
  const businessScore = knowledgeScores?.business_studies_knowledge || 0;
  const accScore = knowledgeScores?.accountancy_knowledge || 0;

  let justificationText = '';
  const evidencePoints = [];

  const isTechOrCS = course.includes('computer') || course.includes('tech') || course.includes('software') || course.includes('information technology') || course.includes('bca');
  const isDataSciOrAI = course.includes('data science') || course.includes('machine learning') || course.includes('ai') || course.includes('analytics');
  const isBusinessOrBBA = course.includes('bba') || course.includes('business') || course.includes('management') || course.includes('commerce');
  const isFinanceOrBCom = course.includes('account') || course.includes('b.com') || course.includes('finance') || course.includes('business maths');
  const isMedicineOrNursing = course.includes('medicine') || course.includes('mbbs') || course.includes('biology') || course.includes('biotech') || course.includes('zoology') || course.includes('botany') || course.includes('nursing') || course.includes('pharm');

  if (isTechOrCS || isDataSciOrAI) {
    let subjectsStr = [];
    if (mathsMark >= 75) {
      subjectsStr.push(`Mathematics (${mathsMark}%)`);
      evidencePoints.push(`Strong Mathematics performance (${mathsMark}%)`);
    }
    if (csMark >= 75) {
      subjectsStr.push(`Computer Science (${csMark}%)`);
      evidencePoints.push(`Excellent Computer Science performance (${csMark}%)`);
    }
    if (physicsMark >= 75) {
      subjectsStr.push(`Physics (${physicsMark}%)`);
      evidencePoints.push(`Good Physics performance (${physicsMark}%)`);
    }

    if (problemSolving >= 4) {
      evidencePoints.push(`Strong problem-solving capability (level ${problemSolving}/5)`);
    }
    if (progScore >= 3.5) {
      evidencePoints.push(`Excellent programming knowledge score in assessment`);
    }
    if (reasoningScore >= 3.5) {
      evidencePoints.push(`High logical reasoning aptitude in assessment`);
    }

    evidencePoints.push(`Academic stream matches engineering & technology pathway (${stream})`);

    const subjList = subjectsStr.length > 0 ? subjectsStr.join(' and ') : 'your science and technical subjects';

    if (isTechOrCS) {
      justificationText = `This career matches your profile because you performed strongly in ${subjList}, and your assessment responses show good problem-solving ability. Your academic background in ${stream} also satisfies the expected subject requirements for this technical and engineering pathway, where a high aptitude in computer science and logical reasoning is critical.`;
    } else {
      justificationText = `Data Science & AI is recommended because of your robust quantitative skills, specifically in ${subjList}. Your strong reasoning capability and assessment indicators point to a high fit for data-driven analytics, mathematical modeling, and structured problem-solving.`;
    }
  } 
  else if (isBusinessOrBBA) {
    let subjectsStr = [];
    if (commMark >= 75) {
      subjectsStr.push(`Commerce (${commMark}%)`);
      evidencePoints.push(`Strong Commerce performance (${commMark}%)`);
    }
    if (bsMark >= 75) {
      subjectsStr.push(`Business Studies (${bsMark}%)`);
      evidencePoints.push(`Excellent Business Studies performance (${bsMark}%)`);
    }
    if (econMark >= 75) {
      subjectsStr.push(`Economics (${econMark}%)`);
      evidencePoints.push(`Good Economics performance (${econMark}%)`);
    }

    if (communication >= 4) {
      evidencePoints.push(`Exceptional communication skills (level ${communication}/5)`);
    }
    if (businessScore >= 3.5) {
      evidencePoints.push(`High business studies knowledge in assessment`);
    }
    evidencePoints.push(`Background in ${stream} stream is highly compatible with business management`);

    const subjList = subjectsStr.length > 0 ? subjectsStr.join(' and ') : 'business-oriented subjects';
    justificationText = `BBA / Business Administration is recommended because your ${stream} background, performance in ${subjList}, and assessment responses indicate a good fit for leadership, decision-making, and organizational management. Your strong communication skills are also vital for business-oriented careers.`;
  }
  else if (isFinanceOrBCom) {
    let subjectsStr = [];
    if (accMark >= 75) {
      subjectsStr.push(`Accountancy (${accMark}%)`);
      evidencePoints.push(`Exceptional Accountancy performance (${accMark}%)`);
    }
    if (commMark >= 75) {
      subjectsStr.push(`Commerce (${commMark}%)`);
      evidencePoints.push(`Strong Commerce performance (${commMark}%)`);
    }
    if (econMark >= 75) {
      subjectsStr.push(`Economics (${econMark}%)`);
      evidencePoints.push(`Good Economics performance (${econMark}%)`);
    }
    if (mathsMark >= 75) {
      subjectsStr.push(`Mathematics (${mathsMark}%)`);
      evidencePoints.push(`Strong Mathematics foundation (${mathsMark}%)`);
    }

    if (accScore >= 3.5) {
      evidencePoints.push(`High accountancy knowledge score in assessment`);
    }
    evidencePoints.push(`Meets eligibility requirements for professional financial routes`);

    const subjList = subjectsStr.length > 0 ? subjectsStr.join(' and ') : 'numerical and commerce subjects';
    justificationText = `This accounting and finance career is tailored for your numerical accuracy, strong score in ${subjList}, and your ${stream} background. Your assessment indicators show clean aptitude in double-entry bookkeeping, auditing rules, and commercial calculations.`;
  }
  else if (isMedicineOrNursing) {
    let subjectsStr = [];
    if (bioMark >= 75) {
      subjectsStr.push(`Biology (${bioMark}%)`);
      evidencePoints.push(`Strong Biology performance (${bioMark}%)`);
    }
    if (chemistryMark >= 75) {
      subjectsStr.push(`Chemistry (${chemistryMark}%)`);
      evidencePoints.push(`Good Chemistry performance (${chemistryMark}%)`);
    }
    if (physicsMark >= 75) {
      subjectsStr.push(`Physics (${physicsMark}%)`);
      evidencePoints.push(`Good Physics performance (${physicsMark}%)`);
    }

    evidencePoints.push(`Academic stream matches life sciences/medical eligibility (${stream})`);
    if (problemSolving >= 4) {
      evidencePoints.push(`Strong diagnostic and problem-solving capability (level ${problemSolving}/5)`);
    }

    const subjList = subjectsStr.length > 0 ? subjectsStr.join(' and ') : 'science and biology subjects';
    justificationText = `This pathway is recommended because of your Science (Biology/Pure Science) domain focus and strong marks in ${subjList}. Your assessment responses show proper alignment with clinical diagnostics, laboratory procedures, and clinical studies.`;
  }
  else {
    let subjectsStr = [];
    if (historyMark >= 75) {
      subjectsStr.push(`History (${historyMark}%)`);
      evidencePoints.push(`Strong History performance (${historyMark}%)`);
    }
    if (econMark >= 75) {
      subjectsStr.push(`Economics (${econMark}%)`);
      evidencePoints.push(`Strong Economics performance (${econMark}%)`);
    }

    if (communication >= 4) {
      evidencePoints.push(`Excellent communication skills (level ${communication}/5)`);
    }
    evidencePoints.push(`Eligible for Humanities & Social Sciences pathways`);

    const subjList = subjectsStr.length > 0 ? subjectsStr.join(' and ') : 'humanities and social sciences';
    justificationText = `Psychology / Humanities is recommended because your background in ${stream} and assessment performance indicate a stronger alignment with analytical, communication, human-behaviour, and policy-oriented subjects.`;
  }

  return { justificationText, evidencePoints };
}

export default function CareerResult() {
  const location = useLocation()
  const { user } = useAppContext()
  const [predictionData, setPredictionData] = useState(location.state?.prediction || null)
  const scoreData = location.state?.scoreData || null
  const [loading, setLoading] = useState(!location.state?.prediction)
  const [activeTab, setActiveTab] = useState(location.state?.activeTab !== undefined ? location.state.activeTab : 0)
  const [careerDetail, setCareerDetail] = useState(null)
  const [roadmap, setRoadmap] = useState(null)
  const [collegesList, setCollegesList] = useState([])
  const [catalogColleges, setCatalogColleges] = useState([])
  const [collegesEmptyReason, setCollegesEmptyReason] = useState(null)
  const [collegesEmptyMessage, setCollegesEmptyMessage] = useState(null)
  const [fetchingDetails, setFetchingDetails] = useState(false)
  const [collegesError, setCollegesError] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccessMessage, setExportSuccessMessage] = useState(null)

  const [selectedCountry, setSelectedCountry] = useState('India')
  const [selectedState, setSelectedState] = useState('All States')
  const [selectedCity, setSelectedCity] = useState('All Cities / Districts')

  // Load verified colleges metadata dynamically to derive states and districts/cities
  useEffect(() => {
    api.get('/api/careers/colleges/all')
      .then(res => {
        if (res.data?.colleges) {
          setCatalogColleges(res.data.colleges)
        }
      })
      .catch(err => console.error('Failed to load college catalog metadata:', err))
  }, [])

  const cityDistrictOptions = useMemo(() => {
    const locs = new Set()
    catalogColleges.forEach(c => {
      if (c.city) locs.add(c.city)
      if (c.district) locs.add(c.district)
    })
    if (selectedCity && selectedCity !== 'All Cities' && selectedCity !== 'All Cities / Districts') {
      locs.add(selectedCity)
    }
    return ['All Cities / Districts', ...Array.from(locs).sort((a, b) => a.localeCompare(b))]
  }, [catalogColleges, selectedCity])

  useEffect(() => {
    if (user?.preferredLocation) {
      setSelectedCountry(user.preferredLocation.country || 'India')
      setSelectedState(user.preferredLocation.state || 'All States')
      const loc = user.preferredLocation.city || user.preferredLocation.district
      setSelectedCity(loc && loc !== 'All Cities' ? loc : 'All Cities / Districts')
    }
  }, [user])

  const handleLocationChange = (field, val) => {
    let country = selectedCountry;
    let state = selectedState;
    let city = selectedCity;

    if (field === 'country') {
      country = val;
      if (val === 'All Countries') {
        state = 'All States';
        city = 'All Cities / Districts';
      }
    } else if (field === 'state') {
      state = val;
      city = 'All Cities / Districts';
    } else if (field === 'city') {
      city = val;
    }

    setSelectedCountry(country);
    setSelectedState(state);
    setSelectedCity(city);

    const cleanCity = (city === 'All Cities / Districts' || city === 'All Cities') ? '' : city;
    const cleanState = (state === 'All States') ? '' : state;
    const cleanCountry = (country === 'All Countries') ? '' : country;

    api.put('/api/profile/preferredLocation', { country: cleanCountry || country, state: cleanState || state, city: cleanCity })
      .catch(err => console.error("Failed to persist location preference:", err));
  };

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

  const allPredictions = predictionData?.allPredictions || (Array.isArray(predictionData?.prediction) ? predictionData.prediction : [])
  const hasValidSuggestions = Boolean(
    (predictionData?.top3Suggestions && predictionData.top3Suggestions.length > 0) ||
    (allPredictions.length > 0 && typeof allPredictions[0] === 'object' && allPredictions[0].course)
  );

  const isSafetyBlocked = !hasValidSuggestions && Boolean(
    predictionData?.safety_filtered || 
    predictionData?.status === 'UNSUPPORTED_PROFILE' || 
    predictionData?.status === 'INELIGIBLE' ||
    predictionData?.status === 'INSUFFICIENT_PROFILE' ||
    (allPredictions[0] && (allPredictions[0].status === 'UNSUPPORTED_PROFILE' || allPredictions[0].status === 'INELIGIBLE' || allPredictions[0].status === 'INSUFFICIENT_PROFILE'))
  );

  const safetyStatus = predictionData?.status || 
                       predictionData?.eligibility_status || 
                       allPredictions[0]?.status || 
                       allPredictions[0]?.eligibility_status || 
                       'SAFETY_BLOCKED';

  const safetyReason = predictionData?.safety_reason || 
                       predictionData?.reason || 
                       allPredictions[0]?.safety_reason || 
                       allPredictions[0]?.reason || 
                       'Model evaluation is restricted for this academic profile to maintain strict domain integrity.';

  let top3 = []
  if (!isSafetyBlocked) {
    const rawSuggestions = predictionData?.top3Suggestions || []
    if (rawSuggestions.length > 0) {
      top3 = rawSuggestions.map((item, idx) => {
        const courseName = item.course || 'Career Pathway'
        const prob = item.probability || 0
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
    } else if (allPredictions.length > 0 && typeof allPredictions[0] === 'object' && allPredictions[0].course) {
      top3 = allPredictions.slice(0, 3).map((item, idx) => {
        const courseName = item.course || 'Career Pathway'
        const prob = item.probability || 0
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
  }

  const selectedCareer = top3[activeTab] || top3[0]
  const academicDetails = predictionData?.academicDetails || {}
  const knowledgeScores = predictionData?.assessmentAnswers?.knowledgeScores || {}
  const personalizedJustification = generatePersonalizedJustification(selectedCareer?.course, academicDetails, knowledgeScores, user)

  useEffect(() => {
    if (selectedCareer?.course) {
      setCollegesError(false)
      setFetchingDetails(true)
      const encCourse = encodeURIComponent(selectedCareer.course)

      const queryParams = new URLSearchParams()
      if (selectedCountry && selectedCountry !== 'All Countries') queryParams.append('country', selectedCountry)
      if (selectedState && selectedState !== 'All States') queryParams.append('state', selectedState)
      if (selectedCity && selectedCity !== 'All Cities' && selectedCity !== 'All Cities / Districts') {
        queryParams.append('city', selectedCity)
      }
      const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : ''

      Promise.all([
        api.get(`/api/careers/${encCourse}`).catch(() => null),
        api.get(`/api/careers/${encCourse}/roadmap`).catch(() => null),
        api.get(`/api/careers/${encCourse}/colleges${queryStr}`).catch(err => {
          console.error("Colleges API failed:", err)
          return { error: true }
        })
      ]).then(([detailRes, roadmapRes, collegesRes]) => {
        if (detailRes && detailRes.data?.success) {
          setCareerDetail(detailRes.data.data)
        } else {
          setCareerDetail(null)
        }
        if (roadmapRes && roadmapRes.data?.success) {
          setRoadmap(roadmapRes.data)
        } else {
          setRoadmap(null)
        }
        if (collegesRes && !collegesRes.error && collegesRes.data?.success) {
          setCollegesList(collegesRes.data.colleges)
          setCollegesEmptyReason(collegesRes.data.emptyReason || null)
          setCollegesEmptyMessage(collegesRes.data.message || null)
        } else {
          setCollegesList([])
          setCollegesEmptyReason(null)
          setCollegesEmptyMessage(null)
          if (collegesRes?.error || (collegesRes && !collegesRes.data?.success)) {
            setCollegesError(true)
          }
        }
      }).catch(err => {
        console.error("Failed to fetch career details:", err)
        setCollegesError(true)
      }).finally(() => {
        setFetchingDetails(false)
      })
    }
  }, [selectedCareer?.course, selectedCountry, selectedState, selectedCity])

  const handleExportReport = () => {
    if (top3.length === 0 || isSafetyBlocked) return
    setIsExporting(true)
    try {
      const res = exportEvaluationReport({
        user,
        top3,
        selectedCareer,
        academicDetails,
        knowledgeScores,
        scoreData,
        personalizedJustification,
        careerDetail,
        roadmap,
        collegesList,
        collegesEmptyReason,
        collegesEmptyMessage,
        selectedState,
        selectedCity
      })
      if (res?.method === 'download_fallback') {
        setExportSuccessMessage('Evaluation report downloaded as HTML! (Allow popups to print or save directly as PDF.)')
        setTimeout(() => setExportSuccessMessage(null), 6000)
      }
    } catch (err) {
      console.error('Failed to export evaluation report:', err)
    } finally {
      setTimeout(() => setIsExporting(false), 500)
    }
  }

  useEffect(() => {
    if (location.search.includes('view=colleges')) {
      const element = document.getElementById('recommended-colleges');
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location.search, fetchingDetails])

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-cyan-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <FiZap className="h-3.5 w-3.5" /> Transformer Model AI Evaluation
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            {location.search.includes('view=colleges') 
              ? 'Recommended Colleges & Admission Pathways' 
              : 'Top 3 Career & Course Recommendations'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {location.search.includes('view=colleges')
              ? 'AI-driven selection of top verified colleges matching your profile, academic stream, and career interests.'
              : `AI-driven analysis based on your 12th stream (${user?.education12th?.stream || 'Science'}), subject marks, and skill assessment.`}
          </p>
        </div>
        <Button
          onClick={handleExportReport}
          disabled={top3.length === 0 || isSafetyBlocked || isExporting}
          className="flex items-center gap-2 shrink-0 cursor-pointer shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all"
          title={
            top3.length === 0 || isSafetyBlocked 
              ? 'Report is only available once career recommendations are generated' 
              : 'Download or Print Official Evaluation Report'
          }
        >
          {isExporting ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Generating Report...</span>
            </>
          ) : (
            <>
              <FiDownload className="h-4 w-4" />
              <span>Export Evaluation Report</span>
            </>
          )}
        </Button>
      </div>

      {exportSuccessMessage && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 px-5 py-3 text-sm text-emerald-200">
          <div className="flex items-center gap-2">
            <FiCheckCircle className="h-4 w-4 text-emerald-400" />
            <span>{exportSuccessMessage}</span>
          </div>
          <button 
            type="button"
            onClick={() => setExportSuccessMessage(null)}
            className="text-emerald-400 hover:text-white text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Assessment Score Badge / Indicator */}
      {(scoreData || user?.assessmentScore !== undefined) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 px-5 py-3.5 text-sm text-cyan-200">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/40">
              {scoreData?.percentage !== undefined ? `${scoreData.percentage}%` : `${user?.assessmentScore}%`}
            </span>
            <div>
              <span className="font-semibold text-white">Aptitude Assessment Evaluated: </span>
              <span className="text-slate-300">
                {scoreData?.score !== undefined 
                  ? `${scoreData.score} / ${scoreData.totalQuestions} questions correct (${scoreData.percentage}%) incorporated into these predictions.` 
                  : `${user?.assessmentScore}% score calibrated with your academic stream.`}
              </span>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
            <FiCheckCircle className="h-3.5 w-3.5" /> Aptitude Calibrated
          </span>
        </div>
      )}

      {/* Section 1: 🎯 Career Matches */}
      {top3.length > 0 ? (
        <>
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-cyan-400 text-2xl">🎯</span> Section 1: Career Matches
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {top3.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`relative text-left rounded-3xl p-5 border transition-all duration-300 ${
                    activeTab === idx
                      ? 'border-cyan-400 bg-gradient-to-b from-cyan-950/50 to-slate-900 shadow-lg shadow-cyan-500/10 scale-[1.02]'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                  } ${idx === 0 ? 'ring-1 ring-amber-500/35' : ''}`}
                >
                  {idx === 0 && (
                    <span className="absolute -top-2.5 right-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-amber-400 shadow shadow-orange-500/25">
                      ★ Top Match
                    </span>
                  )}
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
          </div>

          {selectedCareer && (
            <div className="space-y-8">
              {/* Active Selection Detail Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 pt-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    <FiStar className="h-4 w-4 text-amber-400" /> Selected Recommendation Rank #{selectedCareer.rank}
                  </div>
                  <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{selectedCareer.course}</h2>
                </div>
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-base font-bold text-emerald-300 shadow">
                  {selectedCareer.matchScore || `${selectedCareer.probability}% Match`}
                </div>
              </div>

              {/* Section 2: 💡 Why This Career? */}
              {!location.search.includes('view=colleges') && (
                <>
                  <Card className="border border-cyan-500/20 bg-slate-900/60 p-6 space-y-4 shadow-xl">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="text-cyan-400 text-2xl">💡</span> Section 2: Why this career is recommended for you
                    </h3>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 space-y-4 hover:border-cyan-500/40 transition">
                      <p className="text-sm text-slate-300 leading-relaxed pt-1">
                        {personalizedJustification.justificationText}
                      </p>
                      
                      {/* Evidence Points */}
                      {personalizedJustification.evidencePoints.length > 0 && (
                        <div className="pt-3 border-t border-slate-800/80">
                          <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Verified Matches & Evidence</p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {personalizedJustification.evidencePoints.map((pt, pIdx) => (
                              <div key={pIdx} className="flex items-center gap-2 text-xs text-slate-300">
                                <FiCheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                                <span>{pt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Career Overview Card (Sub-details) */}
                  {careerDetail && (
                    <Card className="border border-slate-800 bg-slate-900/60 p-6 space-y-4">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <FiBookOpen className="text-cyan-400" /> Career & Course Overview
                      </h3>
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 pt-2">
                        <div className="rounded-xl bg-slate-950 p-4 border border-slate-800/80">
                          <p className="text-xs text-slate-400 font-semibold uppercase">Education Required</p>
                          <p className="mt-1 text-sm font-medium text-white">{careerDetail.education || 'Not available'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-950 p-4 border border-slate-800/80">
                          <p className="text-xs text-slate-400 font-semibold uppercase">Duration</p>
                          <p className="mt-1 text-sm font-medium text-white">{careerDetail.duration || 'Not available'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-950 p-4 border border-slate-800/80">
                          <p className="text-xs text-slate-400 font-semibold uppercase">Eligibility</p>
                          <p className="mt-1 text-sm font-medium text-white">{careerDetail.eligibility || 'Not available'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-950 p-4 border border-slate-800/80">
                          <p className="text-xs text-slate-400 font-semibold uppercase">Industry Sector</p>
                          <p className="mt-1 text-sm font-medium text-white">{careerDetail.industry || 'Not available'}</p>
                        </div>
                      </div>
                      <div className="pt-2">
                        <p className="text-xs text-slate-400 font-semibold uppercase">Description</p>
                        <p className="mt-1 text-sm text-slate-300 leading-relaxed">{careerDetail.description || 'Not available'}</p>
                      </div>
                    </Card>
                  )}
                </>
              )}

              {/* Section 3: 🗺️ Career Roadmap */}
              {!location.search.includes('view=colleges') && roadmap && roadmap.roadmap && (
                <Card className="border border-slate-800 bg-slate-900/60 p-6 space-y-6 shadow-xl">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-cyan-400 text-2xl">🗺️</span> Section 3: Your Career Roadmap
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sequential roadmap stages from your current qualifying examination to final industry career placement.
                  </p>
                  <div className="relative pl-6 border-l border-cyan-500/20 space-y-8 ml-3 pt-2">
                    {roadmap.roadmap.map((stage, sIdx) => (
                      <div key={sIdx} className="relative">
                        <div className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 border border-slate-900 shadow">
                          <span className="h-2 w-2 rounded-full bg-slate-900"></span>
                        </div>
                        
                        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 space-y-3 hover:border-cyan-500/30 transition">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-base font-bold text-white">{stage.title}</h4>
                            <span className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 text-xs text-cyan-300 font-semibold">{stage.duration}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed"><span className="text-slate-400 font-medium">Objective:</span> {stage.objectives}</p>
                          <p className="text-xs text-slate-300 leading-relaxed"><span className="text-slate-400 font-medium">Recommended Activities:</span> {stage.recommendedActivities}</p>
                          <p className="text-xs text-slate-300 leading-relaxed"><span className="text-slate-400 font-medium">Expected Outcome:</span> {stage.expectedOutcome}</p>
                          {stage.skills && stage.skills.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {stage.skills.map((skill, sK) => (
                                <span key={sK} className="rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-400">{skill}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Section 4: 🎓 Recommended Colleges */}
              <Card id="recommended-colleges" className="border border-slate-800 bg-slate-900/60 p-6 space-y-6 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="text-cyan-400 text-2xl">🎓</span> Section 4: Recommended Colleges
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      Top filtered institutions offering relevant courses, mapped deterministically based on your recommended pathway.
                    </p>
                  </div>
                  {user?.preferredLocation && (
                    <div className="text-right text-[11px] text-slate-400">
                      Saved Preference: <span className="text-cyan-400 font-semibold">{user.preferredLocation.city || user.preferredLocation.district || 'All Locations'}, {user.preferredLocation.state || 'All States'}</span>
                    </div>
                  )}
                </div>

                {/* Location Filter Selectors */}
                <div className="grid gap-4 sm:grid-cols-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 mb-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Country</label>
                    <select
                      value={selectedCountry}
                      onChange={(e) => handleLocationChange('country', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-xs rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500/50"
                    >
                      <option value="All Countries">All Countries</option>
                      <option value="India">India</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">City / District</label>
                    <select
                      value={selectedCity}
                      disabled={selectedCountry === 'All Countries'}
                      onChange={(e) => handleLocationChange('city', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-xs rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500/50 disabled:opacity-50"
                    >
                      {cityDistrictOptions.map(ct => (
                        <option key={ct} value={ct}>{ct}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end pb-0.5">
                    <button
                      onClick={() => {
                        setSelectedCountry('All Countries');
                        setSelectedState('All States');
                        setSelectedCity('All Cities / Districts');
                        api.put('/api/profile/preferredLocation', { country: 'All Countries', state: 'All States', city: '' })
                          .catch(err => console.error(err));
                      }}
                      className="w-full text-center rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 py-2 px-3 text-xs font-semibold text-slate-300 transition"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>

                {fetchingDetails ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-2">
                    <LoadingSpinner />
                    <p className="text-xs text-slate-400">Loading recommended colleges...</p>
                  </div>
                ) : collegesError ? (
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 text-center">
                    <p className="text-xs text-rose-400 font-medium">We couldn't load college recommendations right now. Please try again.</p>
                  </div>
                ) : collegesList.length > 0 ? (
                  <div className="space-y-4">
                    <div className="grid gap-6 md:grid-cols-2 pt-2">
                      {collegesList.map((college, cIdx) => (
                        <div key={college.collegeId || college.college_id || cIdx} className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 space-y-4 hover:border-cyan-500/30 transition flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <h4 className="text-base font-bold text-white">{college.collegeName || college.college_name}</h4>
                                <p className="text-xs text-slate-400">
                                  {college.city || college.location}
                                  {college.district && college.district.toLowerCase() !== (college.city || '').toLowerCase() ? `, ${college.district}` : ''}
                                  , {college.state} • <span className="text-cyan-400 font-semibold">{college.collegeType || college.college_type}</span>
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-1.5 self-start">
                                {college.matchScore !== undefined && college.matchScore !== null && (
                                  <span className="rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                                    {college.matchScore}% Match
                                  </span>
                                )}
                                <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                                  Eligible
                                </span>
                                {college.locationMatchLabel && (
                                  <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap border ${
                                    college.locationMatch === 'city' 
                                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                                      : college.locationMatch === 'state'
                                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                        : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                  }`}>
                                    {college.locationMatchLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-800/60 pt-3">
                              <p><span className="text-slate-400 font-medium">Course:</span> {college.courses?.find(x => x.toLowerCase() === selectedCareer.course.toLowerCase()) || college.course || selectedCareer.course}</p>
                              <p><span className="text-slate-400 font-medium">Degree:</span> {college.degree || 'N/A'}</p>
                              <p><span className="text-slate-400 font-medium">Eligibility:</span> {college.eligibility_summary || college.eligibility || 'Eligible'}</p>
                            </div>
                            <div className="rounded-xl bg-slate-950 p-3.5 border border-cyan-500/10 text-xs text-slate-300 leading-relaxed">
                              <span className="font-bold text-cyan-400 block mb-1 text-[10px] uppercase tracking-wider">Why this college</span>
                              {college.whyRecommended || "Offers the recommended course and matches the student's selected career pathway."}
                            </div>
                          </div>
                          {(college.officialWebsite || college.official_website) && (
                            <div className="pt-3 border-t border-slate-800/60 mt-2">
                              <a 
                                href={college.officialWebsite || college.official_website} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-300"
                              >
                                Visit Official Website <FiExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Link
                        to={`/colleges?course=${encodeURIComponent(selectedCareer.course)}`}
                        state={{ course: selectedCareer.course, top3: top3, activeTab }}
                        className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                      >
                        View All Recommended Colleges for {selectedCareer.course} →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 space-y-3 bg-slate-950/30 rounded-2xl border border-dashed border-slate-800/80 p-6">
                    {collegesEmptyReason === 'CAREER_NOT_COLLEGE_BASED' ? (
                      <>
                        <p className="text-xs text-cyan-400 font-semibold uppercase tracking-wider">Professional Certification Pathway</p>
                        <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                          {collegesEmptyMessage || 'This career path follows a professional certification and regulatory licensing pathway rather than traditional undergraduate college degrees.'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Preparation typically involves registering with the professional institute, completing specialized training, and passing credential examinations.
                        </p>
                      </>
                    ) : collegesEmptyReason === 'ACADEMIC_INELIGIBLE' ? (
                      <>
                        <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Academic Eligibility Notice</p>
                        <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                          {collegesEmptyMessage || 'Your current academic marks or stream do not satisfy the minimum eligibility criteria or cutoffs required for institutions offering this course.'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Try reviewing your academic subject marks or explore alternative degree pathways aligned with your 12th stream.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-slate-400 italic">
                          {collegesEmptyMessage || `No eligible colleges were found in ${selectedCity !== 'All Cities' && selectedCity !== 'All Cities / Districts' ? selectedCity : selectedState !== 'All States' ? selectedState : 'the selected location'} for this career.`}
                        </p>
                        <p className="text-xs text-slate-500">Try changing state/city filters or select All Locations to expand options.</p>
                      </>
                    )}
                  </div>
                )}
              </Card>

              {/* Section 5: 🚀 Skills to Develop */}
              {!location.search.includes('view=colleges') && (
                <div className="space-y-8">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-cyan-400 text-2xl">🚀</span> Section 5: Skills to Develop
                  </h3>
                  
                  {careerDetail && careerDetail.skills && (
                    <Card className="border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
                      <h4 className="text-lg font-bold text-white flex items-center gap-2">
                        <FiAward className="text-cyan-400" /> Grouped Skills to Develop
                      </h4>
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 pt-2">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Core Foundations</p>
                          <div className="flex flex-col gap-1.5">
                            {careerDetail.skills.core?.map((skill, idx) => (
                              <span key={idx} className="text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">• {skill}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Technical skills</p>
                          <div className="flex flex-col gap-1.5">
                            {careerDetail.skills.technical?.map((skill, idx) => (
                              <span key={idx} className="text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">• {skill}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Soft skills</p>
                          <div className="flex flex-col gap-1.5">
                            {careerDetail.skills.soft?.map((skill, idx) => (
                              <span key={idx} className="text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">• {skill}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Advanced Skills</p>
                          <div className="flex flex-col gap-1.5">
                            {careerDetail.skills.advanced?.map((skill, idx) => (
                              <span key={idx} className="text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">• {skill}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Personalized Learning Path */}
                  {careerDetail && (
                    <Card className="border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
                      <h4 className="text-lg font-bold text-white flex items-center gap-2">
                        <FiZap className="text-cyan-400" /> Personalized Learning Path
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Customized developmental sequence computed from your actual registered marks, profile skills, and assessment indicators.
                      </p>
                      <div className="grid gap-6 md:grid-cols-2 pt-2">
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Your Current Strengths</p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {(() => {
                                const strengths = [];
                                const ed12 = user?.education12th || {};
                                Object.entries(ed12).forEach(([key, val]) => {
                                  if (typeof val === 'number' && val >= 80) {
                                    strengths.push(`${key.replace('_', ' ').toUpperCase()} (${val}%)`);
                                  }
                                });
                                if (Array.isArray(user?.skills)) {
                                  user.skills.forEach(s => strengths.push(s));
                                }
                                if (strengths.length === 0) return <span className="text-xs text-slate-400 italic">None logged. Update profile marks.</span>;
                                return strengths.map((s, idx) => (
                                  <span key={idx} className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs text-emerald-300">{s}</span>
                                ));
                              })()}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Skills You Should Improve</p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {(() => {
                                const improve = [];
                                const ed12 = user?.education12th || {};
                                Object.entries(ed12).forEach(([key, val]) => {
                                  if (typeof val === 'number' && val > 0 && val < 70 && key !== 'overallPercentage') {
                                    improve.push(`${key.replace('_', ' ').toUpperCase()} (${val}%)`);
                                  }
                                });
                                if (careerDetail.skills?.core) {
                                  const userS = (user?.skills || []).map(s => s.toLowerCase());
                                  careerDetail.skills.core.forEach(s => {
                                    if (!userS.includes(s.toLowerCase()) && improve.length < 4) {
                                      improve.push(s);
                                    }
                                  });
                                }
                                if (improve.length === 0) return <span className="text-xs text-slate-400 italic">None identified.</span>;
                                return improve.map((s, idx) => (
                                  <span key={idx} className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-xs text-amber-300">{s}</span>
                                ));
                              })()}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-800/80 pt-4 md:pt-0 md:pl-6">
                          <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Recommended Learning Sequence</p>
                          <ol className="space-y-2 text-xs text-slate-300 list-decimal pl-4">
                            <li>Strengthen foundation in {careerDetail.subjects?.join(', ') || 'underlying concepts'}.</li>
                            <li>Acquire core skills: {careerDetail.skills?.core?.slice(0, 3).join(', ') || 'core techniques'}.</li>
                            <li>Build projects: {careerDetail.recommendedProjects?.slice(0, 3).join(', ') || 'practice portfolios'}.</li>
                            <li>Pursue internship: focus on {careerDetail.jobRoles?.slice(0, 2).join(' or ') || 'specialist role'}.</li>
                          </ol>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Career Opportunities Section */}
                  {careerDetail && (
                    <Card className="border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
                      <h4 className="text-lg font-bold text-white flex items-center gap-2">
                        <FiBriefcase className="text-cyan-400" /> Career Opportunities & Placement Paths
                      </h4>
                      <div className="grid gap-6 md:grid-cols-2 pt-2">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Key Job Roles</p>
                          <div className="flex flex-wrap gap-2">
                            {careerDetail.jobRoles?.map((role, idx) => (
                              <span key={idx} className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-300 font-medium">{role}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Higher Study Options</p>
                          <div className="flex flex-wrap gap-2">
                            {careerDetail.higherStudies?.map((opt, idx) => (
                              <span key={idx} className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-300 font-medium">{opt}</span>
                            )) || <span className="text-xs text-slate-500">Not available</span>}
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          {isSafetyBlocked ? (
            <Card className="border border-amber-500/30 bg-amber-500/5 p-8 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <FiAlertTriangle className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-white">Evaluation Bypassed (Safety Gate Enforced)</h2>
              <div className="rounded-xl bg-slate-950/80 p-5 text-sm text-slate-300 max-w-2xl mx-auto border border-slate-800">
                <span className="font-bold text-amber-400 uppercase tracking-wider block mb-2 text-xs">Reason ({safetyStatus})</span>
                {safetyReason}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                {['Science', 'PCMCS', 'PCMBZ', 'PCBZCS', 'Biology', 'Pure Science'].includes(user?.education12th?.stream || academicDetails?.stream || '')
                  ? "CareerSyncAI maintains strict academic alignment guidelines. Your stream profile may have unconfigured or incomplete science subject marks."
                  : "CareerSyncAI maintains strict academic alignment guidelines. Please ensure your profile has stream-appropriate subject marks and information."}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                {['Science', 'PCMCS', 'PCMBZ', 'PCBZCS', 'Biology', 'Pure Science'].includes(user?.education12th?.stream || academicDetails?.stream || '') ? (
                  <Link to="/profile">
                    <Button variant="secondary">Update 12th Subject Marks</Button>
                  </Link>
                ) : (
                  <Link to="/profile">
                    <Button variant="secondary">Check Profile Details</Button>
                  </Link>
                )}
                <Link to="/assessment">
                  <Button>Retake Assessment</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="border border-slate-800 p-8 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <FiZap className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-white">No Recommendations Available</h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                The assessment was unable to generate specific course suggestions matching your subject grades and behavioral inputs.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link to="/profile">
                  <Button variant="secondary">Check Profile Details</Button>
                </Link>
                <Link to="/assessment">
                  <Button>Retake Assessment</Button>
                </Link>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
