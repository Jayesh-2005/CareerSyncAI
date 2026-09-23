import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  FiUsers,
  FiBookOpen,
  FiAward,
  FiSearch,
  FiRefreshCw,
  FiShield,
  FiTrendingUp,
  FiMessageSquare,
  FiStar,
  FiCheck,
  FiFilter
} from 'react-icons/fi'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export default function AdminDashboard() {
  const { user } = useAppContext()
  const [activeTab, setActiveTab] = useState('students') // 'students' | 'feedbacks'

  // Students state
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [streamFilter, setStreamFilter] = useState('All')

  // Feedbacks state
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackSearch, setFeedbackSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [ratingFilter, setRatingFilter] = useState('All')
  const [statusMessage, setStatusMessage] = useState(null)

  const fetchStudents = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/api/auth/students')
      if (response.data?.students) {
        setStudents(response.data.students)
      }
    } catch (err) {
      console.error('Failed to fetch students:', err)
      if (err.response?.status === 403) {
        setError('Admin authorization required. Please log in through the Admin Portal with an admin account.')
      } else {
        setError(err.response?.data?.message || 'Failed to load student data.')
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchFeedbacks = async () => {
    setFeedbackLoading(true)
    try {
      const response = await api.get('/api/feedback')
      if (response.data?.feedbacks) {
        setFeedbacks(response.data.feedbacks)
      }
    } catch (err) {
      console.error('Failed to fetch feedbacks:', err)
    } finally {
      setFeedbackLoading(false)
    }
  }

  const refreshAll = () => {
    fetchStudents()
    fetchFeedbacks()
  }

  useEffect(() => {
    fetchStudents()
    fetchFeedbacks()
  }, [])

  const toggleFeedbackStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Reviewed' ? 'New' : 'Reviewed'
    try {
      const res = await api.patch(`/api/feedback/${id}/status`, { status: newStatus })
      if (res.data?.feedback) {
        setFeedbacks((prev) =>
          prev.map((fb) => (fb._id === id ? { ...fb, status: newStatus } : fb))
        )
        setStatusMessage({ message: `Feedback marked as ${newStatus}`, tone: 'success' })
        setTimeout(() => setStatusMessage(null), 3000)
      }
    } catch (err) {
      console.error('Failed to update status:', err)
      setStatusMessage({ message: 'Failed to update feedback status', tone: 'error' })
    }
  }

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.education12th?.schoolName || '').toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStream =
      streamFilter === 'All' || s.education12th?.stream === streamFilter

    return matchesSearch && matchesStream
  })

  // Filtered Feedbacks
  const filteredFeedbacks = feedbacks.filter((fb) => {
    const matchesSearch =
      (fb.userName || '').toLowerCase().includes(feedbackSearch.toLowerCase()) ||
      (fb.userEmail || '').toLowerCase().includes(feedbackSearch.toLowerCase()) ||
      (fb.message || '').toLowerCase().includes(feedbackSearch.toLowerCase())

    const matchesCategory =
      categoryFilter === 'All' || fb.category === categoryFilter

    const matchesRating =
      ratingFilter === 'All' || String(fb.rating) === ratingFilter

    return matchesSearch && matchesCategory && matchesRating
  })

  const totalStudents = students.length
  const avgScore =
    totalStudents > 0
      ? Math.round(
          students.reduce((acc, curr) => acc + (Number(curr.education12th?.overallPercentage) || 0), 0) /
            totalStudents
        )
      : 0

  const streamCounts = students.reduce((acc, curr) => {
    const str = curr.education12th?.stream || 'Unspecified'
    acc[str] = (acc[str] || 0) + 1
    return acc
  }, {})

  const totalFeedbacks = feedbacks.length
  const newFeedbacksCount = feedbacks.filter((f) => f.status === 'New').length
  const avgFeedbackRating =
    totalFeedbacks > 0
      ? (feedbacks.reduce((acc, curr) => acc + (Number(curr.rating) || 0), 0) / totalFeedbacks).toFixed(1)
      : 'N/A'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
            <FiShield className="h-3.5 w-3.5" /> Admin Control Console
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Welcome, {user?.name || 'Administrator'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage student registrations, academic parameters, and platform insights.
          </p>
        </div>
        <button
          onClick={refreshAll}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white cursor-pointer"
        >
          <FiRefreshCw className={`h-4 w-4 ${loading || feedbackLoading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      {error ? <Toast message={error} tone="error" /> : null}
      {statusMessage ? <Toast message={statusMessage.message} tone={statusMessage.tone} /> : null}

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="rounded-2xl bg-cyan-500/10 p-3 text-cyan-400">
            <FiUsers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Registered Students</p>
            <p className="text-2xl font-bold text-white">{totalStudents}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-2xl bg-indigo-500/10 p-3 text-indigo-400">
            <FiAward className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Average 12th Score</p>
            <p className="text-2xl font-bold text-white">{avgScore}%</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-400">
            <FiMessageSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">User Feedbacks</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{totalFeedbacks}</span>
              {avgFeedbackRating !== 'N/A' && (
                <span className="text-xs text-amber-400 font-semibold flex items-center gap-0.5">
                  ★ {avgFeedbackRating}
                </span>
              )}
            </div>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-400">
            <FiBookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Top Active Stream</p>
            <p className="text-lg font-bold text-white">
              {Object.keys(streamCounts).length > 0
                ? Object.entries(streamCounts).sort((a, b) => b[1] - a[1])[0][0]
                : 'N/A'}
            </p>
          </div>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'students'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <FiUsers className="h-4 w-4" /> Students Roster
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300 font-normal">
            {totalStudents}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('feedbacks')}
          className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${
            activeTab === 'feedbacks'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <FiMessageSquare className="h-4 w-4" /> User Feedbacks
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300 font-normal">
            {totalFeedbacks}
          </span>
          {newFeedbacksCount > 0 && (
            <span className="rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 px-2 py-0.5 text-[11px] font-semibold">
              {newFeedbacksCount} New
            </span>
          )}
        </button>
      </div>

      {/* Student List Section */}
      {activeTab === 'students' && (
        <Card hover={false}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <h3 className="text-xl font-semibold text-white">Student Management Roster</h3>
              <p className="text-xs text-slate-400">View and manage registered student accounts and academic data.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm">
                <FiSearch className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white placeholder-slate-500 outline-none text-xs w-48"
                />
              </div>

              <select
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
                className="rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="All">All Streams</option>
                <option value="Science">Science</option>
                <option value="Arts">Arts</option>
                <option value="Business Maths">Business Maths</option>
                <option value="Biology">Biology</option>
                <option value="Pure Science">Pure Science</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading student records...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No student records found matching your filters.
            </div>
          ) : (
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400 bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">12th Stream</th>
                    <th className="px-4 py-3">School Name</th>
                    <th className="px-4 py-3">12th Score</th>
                    <th className="px-4 py-3">Profile Completion</th>
                    <th className="px-4 py-3">Registered On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredStudents.map((s) => (
                    <motion.tr key={s._id || s.email} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-slate-900/40">
                      <td className="px-4 py-3.5 font-medium text-white">
                        <div>{s.name || 'N/A'}</div>
                        <div className="text-xs text-slate-400 font-normal">{s.email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                          {s.education12th?.stream || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-300">
                        {s.education12th?.schoolName || 'Not specified'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-indigo-300">
                        {s.education12th?.overallPercentage !== undefined && s.education12th?.overallPercentage !== ''
                          ? `${s.education12th.overallPercentage}%`
                          : 'N/A'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-slate-800">
                            <div
                              className="h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                              style={{ width: `${s.profileCompletion || 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-400">{s.profileCompletion || 0}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">
                        {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* User Feedbacks Section */}
      {activeTab === 'feedbacks' && (
        <Card hover={false}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <h3 className="text-xl font-semibold text-white">User Feedbacks & Suggestions</h3>
              <p className="text-xs text-slate-400">Read what students think about CareerSyncAI and platform recommendations.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm">
                <FiSearch className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search feedback..."
                  value={feedbackSearch}
                  onChange={(e) => setFeedbackSearch(e.target.value)}
                  className="bg-transparent text-white placeholder-slate-500 outline-none text-xs w-44"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Career Recommendations">Career Recommendations</option>
                <option value="UI/UX Experience">UI/UX Experience</option>
                <option value="General">General</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Bug Report">Bug Report</option>
              </select>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 outline-none"
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>

          {feedbackLoading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading user feedbacks...</div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No feedbacks found matching your filters.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredFeedbacks.map((fb) => (
                <div
                  key={fb._id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 transition hover:border-slate-700 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                        {fb.userName ? fb.userName.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-sm">{fb.userName}</div>
                        <div className="text-xs text-slate-400">{fb.userEmail}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Star Rating */}
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <FiStar
                            key={s}
                            className={`h-4 w-4 ${s <= fb.rating ? 'fill-amber-400' : 'text-slate-600'}`}
                          />
                        ))}
                      </div>

                      {/* Category Tag */}
                      <span className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1 text-xs font-medium text-indigo-300">
                        {fb.category}
                      </span>

                      {/* Status Button */}
                      <button
                        onClick={() => toggleFeedbackStatus(fb._id, fb.status)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                          fb.status === 'Reviewed'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                        }`}
                        title="Click to toggle status"
                      >
                        {fb.status === 'Reviewed' ? <FiCheck className="h-3 w-3" /> : null}
                        {fb.status}
                      </button>

                      <span className="text-xs text-slate-500">
                        {fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line pl-1">
                    "{fb.message}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
