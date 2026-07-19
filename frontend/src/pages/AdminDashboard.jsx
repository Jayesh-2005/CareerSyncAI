import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiUsers, FiBookOpen, FiAward, FiSearch, FiRefreshCw, FiShield, FiTrendingUp } from 'react-icons/fi'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export default function AdminDashboard() {
  const { user } = useAppContext()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [streamFilter, setStreamFilter] = useState('All')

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

  useEffect(() => {
    fetchStudents()
  }, [])

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.education12th?.schoolName || '').toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStream =
      streamFilter === 'All' || s.education12th?.stream === streamFilter

    return matchesSearch && matchesStream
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
          onClick={fetchStudents}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
        >
          <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      {error ? <Toast message={error} tone="error" /> : null}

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

        <Card className="flex items-center gap-4">
          <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-400">
            <FiTrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">System Status</p>
            <p className="text-lg font-bold text-emerald-400">Optimal</p>
          </div>
        </Card>
      </div>

      {/* Student List Section */}
      <Card>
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
    </div>
  )
}
