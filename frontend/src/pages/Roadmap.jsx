import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import { FiCompass, FiClock, FiZap, FiArrowRight, FiCheckCircle } from 'react-icons/fi'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'


export default function Roadmap() {
  const { user } = useAppContext()
  const [prediction, setPrediction] = useState(null)
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [roadmapData, setRoadmapData] = useState(null)
  const [fetchingRoadmap, setFetchingRoadmap] = useState(false)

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

  useEffect(() => {
    if (activeCourseName) {
      setFetchingRoadmap(true)
      api.get(`/api/careers/${encodeURIComponent(activeCourseName)}/roadmap`)
        .then(res => {
          if (res.data?.success) {
            setRoadmapData({
              courseTitle: res.data.displayName || activeCourseName,
              duration: res.data.duration,
              milestones: res.data.roadmap.map(stage => ({
                stage: stage.title,
                title: stage.objectives,
                desc: `${stage.recommendedActivities} | Expected outcome: ${stage.expectedOutcome}`,
                duration: stage.duration
              }))
            })
          }
        })
        .catch(err => {
          console.error("Failed to load dynamic roadmap:", err)
        })
        .finally(() => setFetchingRoadmap(false))
    }
  }, [activeCourseName])

  if (loading || (activeCourseName && !roadmapData)) return <LoadingSpinner />
  if (!activeCourseName) return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <FiZap className="h-3.5 w-3.5" /> AI Custom Career Roadmap
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Personalized AI Career Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Complete your assessment test to generate your custom AI career milestone plan
          </p>
        </div>
        <Link to="/assessment">
          <Button className="shrink-0 text-xs">Take Assessment Test</Button>
        </Link>
      </div>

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
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <FiZap className="h-3.5 w-3.5" /> AI Custom Career Roadmap
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            {activeCourseName ? roadmapData?.courseTitle : 'Personalized AI Career Roadmap'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {activeCourseName 
              ? `Tailored 5-step milestone progression for your predicted career pathway • ${roadmapData?.duration}`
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
            {roadmapData?.milestones?.map((m, idx) => (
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
