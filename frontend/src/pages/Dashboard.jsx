import { Link } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import { FiBookOpen, FiClock, FiRotateCcw, FiAward, FiZap, FiHeart, FiEdit3 } from 'react-icons/fi'
import { useDashboard } from '../hooks/useDashboard'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Toast from '../components/UI/Toast'
import { useAppContext } from '../context/AppContext'

export default function Dashboard() {
  const { data, loading, error } = useDashboard()
  const { user } = useAppContext()

  if (loading) return <LoadingSpinner />
  if (error) return <div className="p-6"><Toast message={error} tone="error" /></div>

  const recommendation = data?.latestPrediction?.topPrediction?.course || 'Awaiting prediction'
  const confidence = data?.latestPrediction?.confidence || 0
  const predictionHistory = data?.predictionHistory || []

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
                <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-xs font-bold">
                      #{s.rank} Suggestion
                    </span>
                    <span className="text-xs font-bold text-emerald-400">{s.probability}% Match</span>
                  </div>
                  <h4 className="text-base font-bold text-white line-clamp-1">{s.course}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{s.whyChoose}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <Link to="/career-result">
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
