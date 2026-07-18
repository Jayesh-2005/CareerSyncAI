import Card from '../components/UI/Card'
import { FiBookOpen, FiCpu, FiTrendingUp } from 'react-icons/fi'
import { useDashboard } from '../hooks/useDashboard'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import Toast from '../components/UI/Toast'
import { useAppContext } from '../context/AppContext'

export default function Dashboard() {
  const { data, loading, error } = useDashboard()
  const { user } = useAppContext()

  if (loading) return <LoadingSpinner />
  if (error) return <div className="p-6"><Toast message={error} tone="error" /></div>

  const roadmapStages = data?.roadmap?.completedModules?.length > 0 
    ? data.roadmap.completedModules 
    : ['Foundation', 'Beginner', 'Intermediate', 'Advanced', 'Job Ready']
  const recommendation = data?.latestPrediction?.topPrediction?.course || 'Awaiting prediction'
  const confidence = data?.latestPrediction?.confidence || 0
  const userName = user?.name || data?.profile?.name || 'Student'

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Welcome back, {userName}!</h1>
        <p className="mt-2 text-slate-400">Here's your career development progress</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <p className="text-sm text-cyan-400">Career Recommendation</p>
          <p className="mt-3 text-2xl font-semibold text-white">{recommendation}</p>
          <p className="mt-2 text-sm text-slate-400">Most aligned with your learning profile</p>
        </Card>
        <Card>
          <p className="text-sm text-cyan-400">Academic Strength</p>
          <p className="mt-3 text-2xl font-semibold text-white">{data?.profile?.education12th?.overallPercentage ?? 'N/A'}%</p>
          <p className="mt-2 text-sm text-slate-400">Class 12 aggregate</p>
        </Card>
        <Card>
          <p className="text-sm text-cyan-400">Selected Interests</p>
          <p className="mt-3 text-2xl font-semibold text-white">{data?.profile?.areasOfInterest?.length || 0}</p>
          <p className="mt-2 text-sm text-slate-400">Areas you want to explore</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="flex items-center gap-2 text-cyan-400"><FiTrendingUp /> Career roadmap</div>
          <div className="mt-6 space-y-4">
            {roadmapStages.map((stage, index) => (
              <div key={stage} className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">0{index + 1}</div>
                <div>
                  <p className="font-semibold text-white">{stage}</p>
                  <p className="text-sm text-slate-400">{data?.roadmap?.recommendedPath || 'Build capability with focused projects and checkpoints.'}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-2 text-cyan-400"><FiBookOpen /> Latest prediction</div>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>• {recommendation}</li>
              <li>• Confidence {confidence}%</li>
              {data?.latestPrediction?.colleges && data.latestPrediction.colleges.length > 0 && (
                <li>• Colleges: {data.latestPrediction.colleges.join(', ')}</li>
              )}
              {data?.latestPrediction?.certifications && data.latestPrediction.certifications.length > 0 && (
                <li>• Certifications: {data.latestPrediction.certifications.join(', ')}</li>
              )}
            </ul>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-cyan-400"><FiCpu /> AI assistant</div>
            <p className="mt-4 text-sm text-slate-400">Your AI companion recommends weekly focus areas and keeps your progress visible.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
