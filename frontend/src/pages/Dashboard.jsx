import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import { FiBookOpen, FiClock, FiRotateCcw, FiAward, FiZap, FiHeart, FiEdit3, FiCheckCircle, FiExternalLink } from 'react-icons/fi'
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

  const recommendation = data?.latestPrediction?.topPrediction?.course || 'Awaiting prediction'
  const confidence = data?.latestPrediction?.confidence || 0
  const predictionHistory = data?.predictionHistory || []

  useEffect(() => {
    if (recommendation && recommendation !== 'Awaiting prediction') {
      setCollegesLoading(true)
      setCollegesError(false)
      api.get(`/api/careers/${encodeURIComponent(recommendation)}/colleges`)
        .then(res => {
          if (res.data?.success) {
            setCollegesList(res.data.colleges || [])
          } else {
            setCollegesError(true)
          }
        })
        .catch(err => {
          console.error("Failed to load colleges in dashboard:", err)
          setCollegesError(true)
        })
        .finally(() => {
          setCollegesLoading(false)
        })
    }
  }, [recommendation])

  if (loading) return <LoadingSpinner />
  if (error) return <div className="p-6"><Toast message={error} tone="error" /></div>

  // Compute live updated interests from dashboard response or AppContext user
  const userInterests = (data?.profile?.areasOfInterest?.length > 0)
    ? data.profile.areasOfInterest
    : (data?.profile?.careerInterests?.length > 0 
        ? data.profile.careerInterests 
        : (user?.areasOfInterest || user?.careerInterests || []))

  const userName = user?.name || data?.profile?.name || 'Student'

  return (
    <div className="space-y-8">
      {/* Welcome & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, {userName}!</h1>
          <p className="mt-1 text-sm text-slate-400">Here's your latest career development progress & evaluation history</p>
        </div>
        <Link to="/assessment">
          <Button className="flex items-center gap-2 shrink-0">
            <FiRotateCcw className="h-4 w-4" /> Retake Assessment Test
          </Button>
        </Link>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">Latest Recommendation</p>
          <p className="mt-2 text-xl font-bold text-white line-clamp-1">{recommendation}</p>
          <p className="mt-2 text-xs text-slate-400">Updated from your latest test</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">Academic Strength</p>
          <p className="mt-2 text-xl font-bold text-white">{data?.profile?.education12th?.overallPercentage ?? 'N/A'}%</p>
          <p className="mt-2 text-xs text-slate-400">Class 12 overall aggregate</p>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">Selected Interests</p>
            <Link to="/profile" className="text-xs text-cyan-400 hover:underline flex items-center gap-1">
              <FiEdit3 className="h-3 w-3" /> Edit
            </Link>
          </div>
          <p className="mt-2 text-xl font-bold text-white">{userInterests.length}</p>
          <p className="mt-2 text-xs text-slate-400">Career & domain areas of interest</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">Saved Attempts</p>
          <p className="mt-2 text-xl font-bold text-white">{predictionHistory.length}</p>
          <p className="mt-2 text-xs text-slate-400">Total assessment evaluations saved</p>
        </Card>
      </div>

      {/* User Selected Interests Chips Card */}
      {userInterests.length > 0 && (
        <Card className="border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
              <FiHeart className="h-4 w-4" /> Your Declared Career & Skill Interests
            </div>
            <Link to="/profile" className="text-xs text-cyan-400 hover:underline">
              Update in Profile
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {userInterests.map((interest, idx) => (
              <span key={idx} className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                {interest}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Latest AI Recommendation Focus Card */}
      <Card className="border border-cyan-500/30">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
            <FiBookOpen /> Current Top 3 AI Recommendations
          </div>
          {data?.latestPrediction && (
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
              {confidence}% Match
            </span>
          )}
        </div>

        {data?.latestPrediction ? (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {data.latestPrediction.top3Suggestions?.map((s, idx) => (
                <Link
                  to="/career-result"
                  state={{ activeTab: idx }}
                  key={idx}
                  className="block text-left rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2 hover:border-cyan-500/40 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-xs font-bold">
                      #{s.rank} Suggestion
                    </span>
                    <span className="text-xs font-bold text-emerald-400">{s.probability}% Match</span>
                  </div>
                  <h4 className="text-base font-bold text-white line-clamp-1">{s.course}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{s.whyChoose}</p>
                </Link>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <Link to="/career-result" state={{ activeTab: 0 }}>
                <Button variant="outline" className="text-xs py-2 px-4">
                  View Full Top 3 Analysis & Future Scope →
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-3">
            <p className="text-xs text-slate-400">No predictions recorded yet.</p>
            <Link to="/assessment">
              <Button className="text-xs">Take Assessment Now</Button>
            </Link>
          </div>
        )}
      </Card>

      {/* Recommended Colleges Section */}
      {recommendation !== 'Awaiting prediction' && (
        <Card className="space-y-4 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-lg">
              <span className="text-cyan-400 text-xl">🎓</span> Recommended Colleges for Your Top Path
            </div>
            <span className="text-xs text-slate-400 font-medium">Top Mapped Institutions</span>
          </div>

          {collegesLoading ? (
            <div className="flex flex-col items-center justify-center py-6 space-y-2">
              <LoadingSpinner />
              <p className="text-xs text-slate-400">Loading recommended colleges...</p>
            </div>
          ) : collegesError ? (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-center">
              <p className="text-xs text-rose-400 font-medium">We couldn't load college recommendations right now.</p>
            </div>
          ) : collegesList.length > 0 ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {collegesList.slice(0, 2).map((college, cIdx) => (
                  <div key={cIdx} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 hover:border-cyan-500/40 transition flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-white leading-tight">{college.collegeName}</h4>
                          <p className="text-[11px] text-slate-400">{college.city || college.location}, {college.state} • <span className="text-cyan-400">{college.collegeType}</span></p>
                        </div>
                        <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap">
                          Eligible
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 space-y-0.5">
                        <p><span className="text-slate-500">Course:</span> {college.courses?.find(x => x.toLowerCase() === recommendation.toLowerCase()) || college.course || recommendation}</p>
                        <p><span className="text-slate-500">Degree:</span> {college.degree || 'N/A'}</p>
                      </div>
                    </div>
                    {(college.officialWebsite || college.official_website) && (
                      <div className="pt-2 border-t border-slate-800/80 mt-1">
                        <a 
                          href={college.officialWebsite || college.official_website} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                        >
                          Visit Official Website <FiExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="pt-1 flex justify-end">
                <Link to="/career-result" state={{ activeTab: 0 }}>
                  <Button variant="outline" className="text-xs py-2 px-4">
                    Explore All College Options & Requirements →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic py-4 text-center">No eligible colleges were found for this career path based on your profile.</p>
          )}
        </Card>
      )}

      {/* Saved Predictions & Assessment History */}
      <Card className="space-y-4 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-lg">
            <FiClock /> Saved Predictions & Assessment History
          </div>
          <span className="text-xs text-slate-400 font-medium">{predictionHistory.length} Attempt{predictionHistory.length !== 1 ? 's' : ''} Saved</span>
        </div>

        {predictionHistory.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {predictionHistory.map((item, idx) => (
              <div key={item.id || idx} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 hover:border-cyan-500/40 transition">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-full">
                    <FiAward className="h-3 w-3" /> Attempt #{item.attemptNumber} {idx === 0 ? '(Latest)' : ''}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">{item.topCourse}</h4>
                  <p className="text-xs text-slate-400">Stream: <span className="text-slate-300 font-medium">{item.stream}</span> • Confidence: <span className="text-emerald-400 font-bold">{item.confidence}%</span></p>
                </div>

                {item.top3Suggestions && item.top3Suggestions.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Recommended Options:</p>
                    {item.top3Suggestions.map((s, sIdx) => (
                      <div key={sIdx} className="flex items-center justify-between text-xs text-slate-300">
                        <span className="truncate max-w-[220px]">• #{s.rank} {s.course}</span>
                        <span className="text-cyan-400 font-medium">{s.probability}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-6">No previous attempts saved. Complete an assessment test to save your first prediction!</p>
        )}
      </Card>
    </div>
  )
}
