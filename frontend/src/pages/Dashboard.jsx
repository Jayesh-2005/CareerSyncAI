import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import {
  FiBookOpen,
  FiClock,
  FiRotateCcw,
  FiAward,
  FiZap,
  FiHeart,
  FiEdit3,
  FiCheckCircle,
  FiExternalLink,
  FiUser,
  FiBarChart2
} from 'react-icons/fi'
import { useDashboard } from '../hooks/useDashboard'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Toast from '../components/UI/Toast'
import { useAppContext } from '../context/AppContext'
import api from '../services/api'

export default function Dashboard() {
  const { data, loading, error } = useDashboard()
  const { user } = useAppContext()

  const [collegesList, setCollegesList] = useState([])
  const [collegesLoading, setCollegesLoading] = useState(false)
  const [collegesError, setCollegesError] = useState(false)

  // Strictly use current student's latest prediction
  const recommendation = data?.latestPrediction?.topPrediction?.course || null
  const confidence = data?.latestPrediction?.confidence || 0
  const predictionHistory = data?.predictionHistory || []

  // Current student's profile data
  const studentProfile = data?.profile || user || {}
  const edu12 = studentProfile?.education12th || {}
  const edu10 = studentProfile?.education10th || {}

  // Compute overall percentage safely and truthfully
  const has12thAggregate =
    edu12.overallPercentage !== undefined && edu12.overallPercentage !== '' && edu12.overallPercentage !== null
  const has10thAggregate =
    edu10.overallPercentage !== undefined && edu10.overallPercentage !== '' && edu10.overallPercentage !== null
  const aggregateScore = has12thAggregate ? edu12.overallPercentage : has10thAggregate ? edu10.overallPercentage : null
  const aggregateLabel = has12thAggregate
    ? (edu12.stream ? `${edu12.stream} (Class 12)` : 'Class 12 Overall Marks')
    : has10thAggregate
    ? 'Class 10 Overall Marks'
    : 'Add marks in Profile'

  // Assessment score - strictly authentic student evaluation score
  const isAssessmentCompleted =
    studentProfile?.assessmentStatus === 'completed' ||
    user?.assessmentStatus === 'completed' ||
    (studentProfile?.assessmentScore !== undefined && studentProfile?.assessmentScore !== null && studentProfile.assessmentScore > 0) ||
    Boolean(data?.latestPrediction)

  const assessmentScore = isAssessmentCompleted
    ? (studentProfile?.assessmentScore ?? user?.assessmentScore ?? null)
    : null

  const hasTakenAssessment = Boolean(isAssessmentCompleted)

  // Student's declared interests & skills
  const userInterests =
    studentProfile?.areasOfInterest?.length > 0
      ? studentProfile.areasOfInterest
      : studentProfile?.careerInterests?.length > 0
      ? studentProfile.careerInterests
      : user?.areasOfInterest || user?.careerInterests || []

  const userSkills = studentProfile?.skills?.length > 0 ? studentProfile.skills : user?.skills || []

  const userName = studentProfile?.name || user?.name || 'Student'
  const userEmail = studentProfile?.email || user?.email || ''

  // Subject marks breakdown from actual entered student data
  const subjectScores = [
    { name: 'Mathematics', score: edu12.mathematics || edu12.mathsMark || edu12.businessMaths || edu10.mathematics },
    { name: 'Physics', score: edu12.physics || edu12.physicsMark },
    { name: 'Chemistry', score: edu12.chemistry || edu12.chemistryMark },
    { name: 'Biology', score: edu12.biology || edu12.biologyMark || edu12.botany || edu12.zoology },
    { name: 'Computer Science', score: edu12.computerScience || edu12.computerScienceMark || edu12.computerApplications },
    { name: 'English', score: edu12.english || edu12.englishMark || edu10.english },
    { name: 'Economics', score: edu12.economics || edu12.economicsMark },
    { name: 'Accountancy', score: edu12.accountancy || edu12.accountancyMark },
    { name: 'Business Studies', score: edu12.businessStudies || edu12.businessStudiesMark },
    { name: 'Commerce', score: edu12.commerce || edu12.commerceMark },
    { name: 'Regional Language', score: edu12.tamilOrElective || edu12.regionalLanguage || edu12.regionalLanguageMark || edu10.regionalLanguage },
  ].filter((s) => s.score !== undefined && s.score !== null && s.score !== '' && Number(s.score) > 0)

  useEffect(() => {
    if (recommendation) {
      setCollegesLoading(true)
      setCollegesError(false)
      api.get(`/api/careers/${encodeURIComponent(recommendation)}/colleges`)
        .then((res) => {
          if (res.data?.success) {
            setCollegesList(res.data.colleges || [])
          } else {
            setCollegesError(true)
          }
        })
        .catch((err) => {
          console.error('Failed to load colleges in dashboard:', err)
          setCollegesError(true)
        })
        .finally(() => {
          setCollegesLoading(false)
        })
    }
  }, [recommendation])

  if (loading) return <LoadingSpinner />
  if (error) return <div className="p-6"><Toast message={error} tone="error" /></div>

  return (
    <div className="space-y-8">
      {/* Welcome & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Active Student Portal</span>
          </div>
          <h1 className="text-3xl font-bold text-white mt-1">Welcome back, {userName}!</h1>
          <p className="mt-1 text-sm text-slate-400">
            {userEmail ? <span className="text-slate-300 font-medium">{userEmail} • </span> : null}
            Here is your verified academic foundation and evaluation history
          </p>
        </div>
        <Link to="/assessment">
          <Button className="flex items-center gap-2 shrink-0 cursor-pointer">
            <FiRotateCcw className="h-4 w-4" />
            {hasTakenAssessment ? 'Retake Assessment Test' : 'Take Assessment Test'}
          </Button>
        </Link>
      </div>

      {/* Verified Overview Metric Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        {/* Metric 1: Latest AI Recommendation */}
        <Card hover={false} className="border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-cyan-400 font-bold">Latest Recommended Path</p>
            <p className="mt-2 text-lg font-bold text-white line-clamp-2">
              {recommendation || 'Awaiting Assessment'}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {recommendation ? `${confidence}% Confidence Match` : 'Take test to unlock matches'}
          </p>
        </Card>

        {/* Metric 2: Academic Aggregate */}
        <Card hover={false} className="border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-indigo-400 font-bold">Academic Aggregate</p>
              <Link to="/profile" className="text-xs text-indigo-400 hover:underline flex items-center gap-1">
                <FiEdit3 className="h-3 w-3" />
              </Link>
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {aggregateScore !== null ? `${aggregateScore}%` : 'Not Provided'}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {aggregateLabel}
          </p>
        </Card>

        {/* Metric 3: Assessment Score */}
        <Card hover={false} className="border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-400 font-bold">Aptitude Score</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {assessmentScore !== null ? `${assessmentScore}%` : 'Not Evaluated'}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {assessmentScore !== null ? 'Calibrated Aptitude Score' : 'Complete assessment test'}
          </p>
        </Card>

        {/* Metric 4: Saved Evaluation Attempts */}
        <Card hover={false} className="border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-amber-400 font-bold">Saved Attempts</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {predictionHistory.length}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {predictionHistory.length === 1 ? '1 Evaluation Saved' : `${predictionHistory.length} Evaluations Saved`}
          </p>
        </Card>
      </div>

      {/* Verified Academic Profile Details */}
      <Card hover={false} className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
            <FiAward className="h-5 w-5" /> Your Verified Academic Background
          </div>
          <Link to="/profile" className="text-xs text-cyan-400 hover:underline flex items-center gap-1">
            <FiEdit3 className="h-3 w-3" /> Edit Profile Details
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs pt-1">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <span className="text-slate-400 font-medium block">12th Stream</span>
            <span className="font-bold text-white text-sm">
              {edu12.stream || edu10.stream || 'Not specified'}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <span className="text-slate-400 font-medium block">School Name</span>
            <span className="font-bold text-white text-sm truncate block" title={edu12.schoolName || edu10.schoolName || 'Not specified'}>
              {edu12.schoolName || edu10.schoolName || 'Not specified'}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <span className="text-slate-400 font-medium block">Board of Examination</span>
            <span className="font-bold text-white text-sm">
              {edu12.board || edu10.board || 'Not specified'}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
            <span className="text-slate-400 font-medium block">Profile Completion</span>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-1.5 flex-1 rounded-full bg-slate-800">
                <div
                  className="h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                  style={{ width: `${studentProfile.profileCompletion ?? 0}%` }}
                />
              </div>
              <span className="font-bold text-cyan-300">{studentProfile.profileCompletion ?? 0}%</span>
            </div>
          </div>
        </div>

        {/* Subject Marks Breakdown */}
        {subjectScores.length > 0 ? (
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-400 block mb-2">Subject Performance Scores:</span>
            <div className="flex flex-wrap gap-2">
              {subjectScores.map((subj, idx) => (
                <span
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 font-medium"
                >
                  <span className="text-slate-400">{subj.name}:</span> <strong className="text-cyan-400">{subj.score}%</strong>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
            <span>No individual subject marks recorded yet.</span>
            <Link to="/profile" className="text-cyan-400 hover:underline font-semibold">
              Enter subject scores in Profile →
            </Link>
          </div>
        )}
      </Card>

      {/* Student's Declared Interests & Skills */}
      <Card hover={false} className="border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <FiHeart className="h-4 w-4" /> Your Declared Career Interests & Skills
          </div>
          <Link to="/profile" className="text-xs text-cyan-400 hover:underline">
            Update in Profile
          </Link>
        </div>

        {userInterests.length > 0 || userSkills.length > 0 ? (
          <div className="space-y-3">
            {userInterests.length > 0 && (
              <div>
                <span className="text-xs text-slate-400 font-semibold block mb-2">Areas of Interest:</span>
                <div className="flex flex-wrap gap-2">
                  {userInterests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {userSkills.length > 0 && (
              <div className={userInterests.length > 0 ? "pt-2 border-t border-slate-800/60" : ""}>
                <span className="text-xs text-slate-400 font-semibold block mb-2">Demonstrated Skills:</span>
                <div className="flex flex-wrap gap-2">
                  {userSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-2 text-center text-xs text-slate-400">
            <span>No career interests or skills added to your profile yet. </span>
            <Link to="/profile" className="text-cyan-400 hover:underline font-medium ml-1">
              Add them in Profile to personalize recommendations →
            </Link>
          </div>
        )}
      </Card>

      {/* Latest AI Recommendation Focus Card */}
      <Card hover={false} className="border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
            <FiBookOpen /> Your Top 3 AI Career Matches
          </div>
          {data?.latestPrediction && (
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
              {confidence}% Top Match
            </span>
          )}
        </div>

        {data?.latestPrediction ? (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {(data.latestPrediction.top3Suggestions?.length > 0
                ? data.latestPrediction.top3Suggestions
                : data.latestPrediction.topRecommendations?.length > 0
                ? data.latestPrediction.topRecommendations
                : []
              ).map((s, idx) => (
                <Link
                  to="/career-result"
                  state={{ activeTab: idx }}
                  key={idx}
                  className="block text-left rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2 hover:border-cyan-500/40 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-xs font-bold">
                      #{s.rank || idx + 1} Suggestion
                    </span>
                    <span className="text-xs font-bold text-emerald-400">{s.probability || s.matchScore || s.confidence}% Match</span>
                  </div>
                  <h4 className="text-base font-bold text-white line-clamp-1">{s.course || s.careerName || s.career}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{s.whyChoose || s.description || 'Recommended based on your academic profile.'}</p>
                </Link>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <Link to="/career-result" state={{ activeTab: 0 }}>
                <Button variant="outline" className="text-xs py-2 px-4 cursor-pointer">
                  View Full Top 3 Analysis & Future Scope →
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-slate-300 font-medium">No career predictions recorded yet for your account.</p>
            <p className="text-xs text-slate-500">
              Take the quick 10-question aptitude assessment to generate customized career recommendations.
            </p>
            <div className="pt-2">
              <Link to="/assessment">
                <Button className="text-xs px-6 py-2.5 cursor-pointer">Start Assessment Test</Button>
              </Link>
            </div>
          </div>
        )}
      </Card>

      {/* Recommended Colleges Section */}
      {recommendation && (
        <Card hover={false} className="space-y-4 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="text-cyan-400">🎓</span> Institutions for {recommendation}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Top verified colleges offering your recommended degree</p>
            </div>
            <Link
              to={recommendation ? `/colleges?course=${encodeURIComponent(recommendation)}` : '/colleges'}
              state={{ course: recommendation, top3: data?.latestPrediction?.top3Suggestions }}
              className="text-xs text-cyan-400 hover:underline font-semibold"
            >
              Explore College Recommendations →
            </Link>
          </div>

          {collegesLoading ? (
            <div className="flex flex-col items-center justify-center py-6 space-y-2">
              <LoadingSpinner />
              <p className="text-xs text-slate-400">Loading recommended colleges...</p>
            </div>
          ) : collegesError ? (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-center">
              <p className="text-xs text-rose-400 font-medium">We couldn't load specific colleges for this course right now.</p>
            </div>
          ) : collegesList.length > 0 ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {collegesList.slice(0, 2).map((college, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 hover:border-cyan-500/40 transition flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-white leading-tight">{college.collegeName}</h4>
                          <p className="text-[11px] text-slate-400">
                            {college.city || college.location}
                            {college.district && college.district.toLowerCase() !== (college.city || '').toLowerCase() ? `, ${college.district}` : ''}
                            , {college.state} • <span className="text-cyan-400">{college.collegeType}</span>
                          </p>
                        </div>
                        <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap">
                          {college.matchScore ? `${college.matchScore}% Match` : 'Recommended'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 space-y-0.5">
                        <p>
                          <span className="text-slate-500">Degree:</span> {college.degree || 'N/A'}
                        </p>
                        <p>
                          <span className="text-slate-500">Eligibility:</span> {college.eligibility_summary || college.eligibility || '12th standard pass'}
                        </p>
                      </div>
                    </div>
                    {(college.officialWebsite || college.official_website) && (
                      <div className="pt-2 border-t border-slate-800/80 mt-1">
                        <a
                          href={college.officialWebsite || college.official_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline font-semibold cursor-pointer"
                        >
                          Visit Official Website <FiExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-1 flex justify-end">
                <Link
                  to={recommendation ? `/colleges?course=${encodeURIComponent(recommendation)}` : '/colleges'}
                  state={{ course: recommendation, top3: data?.latestPrediction?.top3Suggestions }}
                >
                  <Button variant="outline" className="text-xs py-2 px-4 cursor-pointer">
                    Explore All College Recommendations →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic py-4 text-center">
              No eligible colleges were found for this career path based on your profile.
            </p>
          )}
        </Card>
      )}

      {/* Saved Predictions & Assessment History */}
      <Card hover={false} className="space-y-4 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-lg">
            <FiClock /> Saved Predictions & Assessment History
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {predictionHistory.length} Attempt{predictionHistory.length !== 1 ? 's' : ''} Saved
          </span>
        </div>

        {predictionHistory.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {predictionHistory.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 hover:border-cyan-500/40 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-full">
                    <FiAward className="h-3 w-3" /> Attempt #{item.attemptNumber} {idx === 0 ? '(Latest)' : ''}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">{item.topCourse}</h4>
                  <p className="text-xs text-slate-400">
                    Stream: <span className="text-slate-300 font-medium">{item.stream}</span> • Confidence:{' '}
                    <span className="text-emerald-400 font-bold">{item.confidence}%</span>
                  </p>
                </div>

                {item.top3Suggestions && item.top3Suggestions.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Recommended Options:
                    </p>
                    {item.top3Suggestions.map((s, sIdx) => (
                      <div key={sIdx} className="flex items-center justify-between text-xs text-slate-300">
                        <span className="truncate max-w-[220px]">
                          • #{s.rank} {s.course}
                        </span>
                        <span className="text-cyan-400 font-medium">{s.probability}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-6">
            No previous attempts saved. Complete an assessment test to save your first prediction!
          </p>
        )}
      </Card>
    </div>
  )
}
