import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiBookOpen, FiAward, FiEdit3, FiSave, FiCheckCircle, FiStar, FiClock, FiZap, FiArrowRight } from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Toast from '../components/UI/Toast'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export default function Profile() {
  const { user, setUser } = useAppContext()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [profileData, setProfileData] = useState(null)
  const [toast, setToast] = useState({ message: '', tone: '' })

  const [form, setForm] = useState({
    name: '',
    school10th: '',
    board10th: '',
    percentage10th: '',
    school12th: '',
    board12th: '',
    stream12th: '',
    overallPercentage12th: '',
    skills: '',
    areasOfInterest: '',
  })

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get('/api/profile')
      if (response.data?.profile) {
        const p = response.data.profile
        setProfileData(p)
        setUser(p)
        localStorage.setItem('user', JSON.stringify(p))

        setForm({
          name: p.name || '',
          school10th: p.education10th?.schoolName || '',
          board10th: p.education10th?.board || '',
          percentage10th: p.education10th?.percentage || p.education10th?.overallPercentage || '',
          school12th: p.education12th?.schoolName || '',
          board12th: p.education12th?.board || '',
          stream12th: p.education12th?.stream || '',
          overallPercentage12th: p.education12th?.overallPercentage || '',
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : '',
          areasOfInterest: Array.isArray(p.areasOfInterest) ? p.areasOfInterest.join(', ') : '',
        })
      }
    } catch (err) {
      console.error('Failed to load profile:', err)
      setToast({ message: 'Failed to load user profile.', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [setUser])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setToast({ message: '', tone: '' })

    try {
      const payload = {
        name: form.name,
        education10th: {
          schoolName: form.school10th,
          board: form.board10th,
          overallPercentage: Number(form.percentage10th) || 0,
          percentage: Number(form.percentage10th) || 0,
        },
        education12th: {
          schoolName: form.school12th,
          board: form.board12th,
          stream: form.stream12th,
          overallPercentage: Number(form.overallPercentage12th) || 0,
        },
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        areasOfInterest: form.areasOfInterest.split(',').map((a) => a.trim()).filter(Boolean),
      }

      const response = await api.post('/api/profile', payload)
      if (response.data?.profile) {
        setProfileData(response.data.profile)
        setUser(response.data.profile)
        localStorage.setItem('user', JSON.stringify(response.data.profile))
        setToast({ message: 'Profile & Academic details updated successfully!', tone: 'success' })
        setEditing(false)
      }
    } catch (err) {
      console.error('Failed to save profile:', err)
      setToast({ message: err.response?.data?.message || 'Failed to save profile changes.', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const p = profileData || user || {}
  const ed10 = p.education10th || {}
  const ed12 = p.education12th || {}
  const latestPrediction = p.latestPrediction || null

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-2xl font-bold text-white shadow-lg">
            {p.name ? p.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{p.name || 'User Profile'}</h1>
              <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/20 capitalize">
                {p.role || 'Student'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400 flex items-center gap-2">
              <FiMail className="h-4 w-4 text-cyan-400" /> {p.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-400">Profile Status</p>
            <p className="text-lg font-bold text-cyan-300 capitalize">{p.assessmentStatus || 'Registered'}</p>
          </div>
          <Button
            type="button"
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-2"
          >
            {editing ? <FiCheckCircle /> : <FiEdit3 />}
            {editing ? 'Cancel Editing' : 'Edit Profile'}
          </Button>
        </div>
      </div>

      {toast.message ? <Toast message={toast.message} tone={toast.tone} /> : null}

      {/* Main Profile Grid */}
      {editing ? (
        <Card>
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <FiEdit3 className="text-cyan-400" /> Edit Your Academic & Career Profile
          </h3>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">12th Stream</label>
                <select
                  value={form.stream12th}
                  onChange={(e) => setForm({ ...form, stream12th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
                >
                  <option value="Science">Science</option>
                  <option value="Arts">Arts</option>
                  <option value="Business Maths">Business Maths</option>
                  <option value="Biology">Biology</option>
                  <option value="Pure Science">Pure Science</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">10th School Name</label>
                <input
                  type="text"
                  value={form.school10th}
                  onChange={(e) => setForm({ ...form, school10th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">10th Board</label>
                <input
                  type="text"
                  value={form.board10th}
                  onChange={(e) => setForm({ ...form, board10th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">10th Percentage (%)</label>
                <input
                  type="number"
                  value={form.percentage10th}
                  onChange={(e) => setForm({ ...form, percentage10th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">12th School Name</label>
                <input
                  type="text"
                  value={form.school12th}
                  onChange={(e) => setForm({ ...form, school12th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">12th Board</label>
                <input
                  type="text"
                  value={form.board12th}
                  onChange={(e) => setForm({ ...form, board12th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">12th Percentage (%)</label>
                <input
                  type="number"
                  value={form.overallPercentage12th}
                  onChange={(e) => setForm({ ...form, overallPercentage12th: e.target.value })}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="Python, Problem Solving, Analytics..."
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Areas of Interest (comma separated)</label>
                <input
                  type="text"
                  value={form.areasOfInterest}
                  onChange={(e) => setForm({ ...form, areasOfInterest: e.target.value })}
                  placeholder="AI, Software Engineering, Data Science..."
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-2xl border border-slate-700 px-4 py-2.5 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <Button type="submit" disabled={saving} className="flex items-center gap-2">
                <FiSave /> {saving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Latest AI Career Prediction Card */}
          <Card className="border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  <FiZap className="h-4 w-4" /> Latest AI Career Prediction
                </div>
                <h2 className="mt-1 text-2xl font-bold text-white">
                  {latestPrediction?.topPrediction?.course || 'Assessment Awaiting'}
                </h2>
              </div>
              {latestPrediction && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-base font-bold text-emerald-300">
                  {latestPrediction.confidence || latestPrediction.topPrediction?.probability || 0}% Match
                </div>
              )}
            </div>

            {latestPrediction?.top3Suggestions && latestPrediction.top3Suggestions.length > 0 ? (
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Top 3 Recommended Pathways:</p>
                <div className="grid gap-3 md:grid-cols-3">
                  {latestPrediction.top3Suggestions.map((s, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 text-xs font-bold">
                          #{s.rank} Option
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
                    <Button className="flex items-center gap-2 text-xs">
                      View Detailed Prediction Analysis <FiArrowRight />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-400">
                  No prediction evaluation recorded yet. Take your assessment test to generate your AI recommendation report.
                </p>
                <Link to="/assessment">
                  <Button className="text-xs">Take Assessment Test</Button>
                </Link>
              </div>
            )}
          </Card>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            {/* Academic Information */}
            <Card className="space-y-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-4">
                <FiBookOpen className="text-cyan-400" /> Class 10th & 12th Academic Details
              </h3>

              <div>
                <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-2">Secondary Education (10th Standard)</p>
                <div className="grid grid-cols-2 gap-3 text-sm text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <p><span className="text-slate-400">School:</span> {ed10.schoolName || 'Not specified'}</p>
                  <p><span className="text-slate-400">Board:</span> {ed10.board || 'State Board / CBSE'}</p>
                  <p><span className="text-slate-400">Percentage:</span> <strong className="text-emerald-400">{ed10.overallPercentage || ed10.percentage || ed10.marks || 'N/A'}%</strong></p>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-indigo-400 font-semibold mb-2">Higher Secondary Education (12th Standard)</p>
                <div className="grid grid-cols-2 gap-3 text-sm text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <p><span className="text-slate-400">Stream:</span> <strong className="text-cyan-300">{ed12.stream || 'Science'}</strong></p>
                  <p><span className="text-slate-400">School:</span> {ed12.schoolName || 'Not specified'}</p>
                  <p><span className="text-slate-400">Board:</span> {ed12.board || 'State Board / CBSE'}</p>
                  <p><span className="text-slate-400">Overall Aggregate:</span> <strong className="text-emerald-400">{ed12.overallPercentage || ed12.percentage || 'N/A'}%</strong></p>
                </div>

                {/* Subject Marks Grid */}
                {(ed12.englishMark || ed12.physicsMark || ed12.chemistryMark || ed12.mathsMark || ed12.computerScienceMark || ed12.biologyMark || ed12.economicsMark || ed12.accountancyMark || ed12.historyMark || ed12.commerceMark || ed12.regionalLanguageMark) ? (
                  <div className="mt-3">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Submitted Assessment Subject Marks:</p>
                    <div className="grid grid-cols-3 gap-2 text-xs bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-slate-300">
                      {ed12.englishMark ? <p><span className="text-slate-400">English:</span> <strong className="text-white">{ed12.englishMark}</strong></p> : null}
                      {ed12.physicsMark ? <p><span className="text-slate-400">Physics:</span> <strong className="text-white">{ed12.physicsMark}</strong></p> : null}
                      {ed12.chemistryMark ? <p><span className="text-slate-400">Chemistry:</span> <strong className="text-white">{ed12.chemistryMark}</strong></p> : null}
                      {ed12.mathsMark ? <p><span className="text-slate-400">Maths:</span> <strong className="text-white">{ed12.mathsMark}</strong></p> : null}
                      {ed12.computerScienceMark ? <p><span className="text-slate-400">CS:</span> <strong className="text-white">{ed12.computerScienceMark}</strong></p> : null}
                      {ed12.biologyMark ? <p><span className="text-slate-400">Biology:</span> <strong className="text-white">{ed12.biologyMark}</strong></p> : null}
                      {ed12.economicsMark ? <p><span className="text-slate-400">Economics:</span> <strong className="text-white">{ed12.economicsMark}</strong></p> : null}
                      {ed12.accountancyMark ? <p><span className="text-slate-400">Accountancy:</span> <strong className="text-white">{ed12.accountancyMark}</strong></p> : null}
                      {ed12.commerceMark ? <p><span className="text-slate-400">Commerce:</span> <strong className="text-white">{ed12.commerceMark}</strong></p> : null}
                      {ed12.historyMark ? <p><span className="text-slate-400">History:</span> <strong className="text-white">{ed12.historyMark}</strong></p> : null}
                      {ed12.regionalLanguageMark ? <p><span className="text-slate-400">Tamil/Elective:</span> <strong className="text-white">{ed12.regionalLanguageMark}</strong></p> : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </Card>

            {/* Skills & Assessment Overview */}
            <div className="space-y-6">
              <Card>
                <h3 className="text-xl font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-4 mb-4">
                  <FiStar className="text-amber-400" /> Declared Skills & Interests
                </h3>

                <div>
                  <p className="text-xs text-slate-400 mb-2 font-medium">Acquired Skills</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {p.skills && p.skills.length > 0 ? (
                      p.skills.map((s, idx) => (
                        <span key={idx} className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 border border-cyan-500/20">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No skills added yet.</span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mb-2 font-medium">Areas of Interest</p>
                  <div className="flex flex-wrap gap-2">
                    {p.areasOfInterest && p.areasOfInterest.length > 0 ? (
                      p.areasOfInterest.map((a, idx) => (
                        <span key={idx} className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300 border border-indigo-500/20">
                          {a}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No interests selected yet.</span>
                    )}
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-4 mb-4">
                  <FiAward className="text-emerald-400" /> Assessment Status & Progress
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assessment Status:</span>
                    <span className="font-semibold text-white capitalize">{p.assessmentStatus || 'Completed'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Latest Top Match Score:</span>
                    <span className="font-bold text-emerald-400">{p.assessmentScore || latestPrediction?.confidence || 0}%</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                    <span><FiClock className="inline mr-1" /> Last Activity:</span>
                    <span>{p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
