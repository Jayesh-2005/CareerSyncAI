import { useState, useEffect, useMemo } from 'react'
import { useLocation, useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiAward,
  FiSearch,
  FiMapPin,
  FiExternalLink,
  FiBookOpen,
  FiCheckCircle,
  FiFilter,
  FiX,
  FiCheck,
  FiAlertCircle
} from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export default function Colleges() {
  const { user } = useAppContext()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  // 1. Initial course determination from URL query params or route state
  const queryCourse = searchParams.get('course') || null
  const stateCourse = location.state?.course ||
    location.state?.prediction?.topPrediction?.course ||
    (typeof location.state?.prediction?.topPrediction === 'string' ? location.state.prediction.topPrediction : null) ||
    location.state?.prediction?.prediction ||
    null

  const [activeCourse, setActiveCourse] = useState(queryCourse || stateCourse || null)
  const [recommendedList, setRecommendedList] = useState(
    location.state?.top3 || location.state?.prediction?.top3Suggestions || []
  )
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [emptyReason, setEmptyReason] = useState(null)
  const [emptyMessage, setEmptyMessage] = useState(null)
  const [search, setSearch] = useState('')
  const [selectedCity, setSelectedCity] = useState('All Locations')
  const [selectedType, setSelectedType] = useState('All Types')

  // 2. If no course in URL or state (e.g. direct access or refresh), fetch latest prediction from backend
  useEffect(() => {
    if (!activeCourse) {
      api.get('/api/dashboard')
        .then((res) => {
          const latest = res.data?.latestPrediction
          if (latest) {
            const topCourse = latest.topPrediction?.course ||
              (typeof latest.topPrediction === 'string' ? latest.topPrediction : null) ||
              latest.prediction
            if (topCourse) {
              setActiveCourse(topCourse)
              if (latest.top3Suggestions && latest.top3Suggestions.length > 0) {
                setRecommendedList(latest.top3Suggestions)
              }
            }
          }
        })
        .catch((err) => {
          console.error('Failed to load student prediction for colleges:', err)
        })
        .finally(() => {
          // If still no course after dashboard check, finish initial loading
          if (!activeCourse) setLoading(false)
        })
    }
  }, [activeCourse])

  // 3. Whenever activeCourse changes, fetch course-filtered colleges
  useEffect(() => {
    if (activeCourse) {
      setLoading(true)
      setEmptyReason(null)
      setEmptyMessage(null)

      // Query colleges specifically for this canonical recommended course
      api.get(`/api/careers/${encodeURIComponent(activeCourse)}/colleges?limit=all`)
        .then((res) => {
          if (res.data?.success && res.data?.colleges) {
            setColleges(res.data.colleges)
            setEmptyReason(res.data.emptyReason || null)
            setEmptyMessage(res.data.message || null)
          } else {
            setColleges([])
            setEmptyReason(res.data?.emptyReason || 'NO_MATCH')
            setEmptyMessage(res.data?.message || 'No matching colleges found for this course.')
          }
        })
        .catch((err) => {
          console.error('Failed to load colleges for course:', err)
          setColleges([])
          setEmptyReason('FETCH_ERROR')
          setEmptyMessage('Unable to load colleges for this course at this moment.')
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setColleges([])
      setLoading(false)
    }
  }, [activeCourse])

  // Handle switching recommended courses if student received multiple predictions
  const handleSelectCourse = (newCourse) => {
    setActiveCourse(newCourse)
    setSearchParams({ course: newCourse })
    clearFilters()
  }

  const cityDistrictList = useMemo(() => {
    const locs = new Set()
    colleges.forEach((c) => {
      if (c.city) locs.add(c.city)
      if (c.district) locs.add(c.district)
    })
    return ['All Locations', ...Array.from(locs).sort((a, b) => a.localeCompare(b))]
  }, [colleges])

  const typesList = useMemo(() => {
    const types = new Set(colleges.map((c) => c.collegeType || c.college_type).filter(Boolean))
    if (types.size === 0) return ['All Types', 'Government', 'Government-aided', 'Private']
    return ['All Types', ...Array.from(types).sort((a, b) => a.localeCompare(b))]
  }, [colleges])

  // Filter in-memory for instant, responsive UI experience
  const filteredColleges = useMemo(() => {
    return colleges.filter((c) => {
      const name = (c.collegeName || c.college_name || '').toLowerCase()
      const city = (c.city || c.location || '').toLowerCase()
      const district = (c.district || '').toLowerCase()
      const type = (c.collegeType || c.college_type || '').toLowerCase()
      const degree = (c.degree || '').toLowerCase()

      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        name.includes(q) ||
        city.includes(q) ||
        district.includes(q) ||
        degree.includes(q) ||
        (c.courses || []).some((x) => x.toLowerCase().includes(q))

      const matchesCity =
        selectedCity === 'All Locations' ||
        city === selectedCity.toLowerCase() ||
        district === selectedCity.toLowerCase()

      const matchesType =
        selectedType === 'All Types' || type === selectedType.toLowerCase()

      return matchesSearch && matchesCity && matchesType
    })
  }, [colleges, search, selectedCity, selectedType])

  const clearFilters = () => {
    setSearch('')
    setSelectedCity('All Locations')
    setSelectedType('All Types')
  }

  const hasActiveFilters =
    search !== '' ||
    selectedCity !== 'All Locations' ||
    selectedType !== 'All Types'

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl border border-cyan-500/20 bg-gradient-to-r from-slate-900 via-slate-900/90 to-indigo-950/40 p-6 sm:p-8 backdrop-blur-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
          <FiAward className="h-3.5 w-3.5" /> Accredited Institution Directory
        </div>
        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          Recommended Colleges & Universities
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-2xl">
          {activeCourse ? (
            <>
              Showing accredited Tamil Nadu institutions offering verified degrees aligned with your recommended course{' '}
              <strong className="text-cyan-300">{activeCourse}</strong> ({user?.education12th?.stream || 'Science'} stream).
            </>
          ) : (
            <>
              Explore top-tier accredited institutions across Tamil Nadu aligned with your academic profile and career recommendations.
            </>
          )}
        </p>

        {/* Multi-Recommendation Tabs */}
        {recommendedList && recommendedList.length > 0 && (
          <div className="mt-5 border-t border-slate-800/80 pt-4 space-y-2">
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
              Your Recommended Career Pathways:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {recommendedList.map((item, idx) => {
                const courseName = typeof item === 'string' ? item : item.course
                const prob = item.probability ? `${item.probability}% Match` : null
                const isActive = courseName?.toLowerCase() === activeCourse?.toLowerCase()
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectCourse(courseName)}
                    className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer border ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60 shadow-lg shadow-cyan-950/50'
                        : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <span>{courseName}</span>
                    {prob && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-cyan-400/20 text-cyan-200' : 'bg-slate-800 text-slate-400'}`}>
                        {prob}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card hover={false} className="border-slate-800 bg-slate-900/60 p-5">
        <div className="grid gap-4 md:grid-cols-4 items-center">
          {/* Search Input - spans 2 columns */}
          <div className="md:col-span-2 relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search by college name, city, course, or degree..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          {/* City / District Filter */}
          <div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 text-xs text-slate-200 outline-none transition focus:border-cyan-400 cursor-pointer"
            >
              {cityDistrictList.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 text-xs text-slate-200 outline-none transition focus:border-cyan-400 cursor-pointer"
            >
              {typesList.map((tp) => (
                <option key={tp} value={tp}>
                  {tp}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span>
              Filtered results: <strong className="text-white">{filteredColleges.length}</strong> institutions
            </span>
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition cursor-pointer font-medium"
            >
              <FiX className="h-3.5 w-3.5" /> Clear Filters
            </button>
          </div>
        )}
      </Card>

      {/* College Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400">🏛️</span> Available Institutions ({filteredColleges.length})
          </h2>
          <span className="text-xs text-slate-400">Verified official pathways</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">
            <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent mb-3" />
            <p>Loading course-matched institutions...</p>
          </div>
        ) : filteredColleges.length === 0 ? (
          <Card hover={false} className="py-16 text-center space-y-4 border-dashed border-slate-800 p-6">
            <div className="inline-flex p-3 rounded-full bg-slate-800/60 text-cyan-400 mx-auto">
              <FiAlertCircle className="h-6 w-6" />
            </div>

            {emptyReason === 'CAREER_NOT_COLLEGE_BASED' ? (
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-base font-bold text-white">Professional Certification Pathway</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {emptyMessage || 'This career path follows a professional certification and regulatory licensing pathway rather than traditional undergraduate college degrees.'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Preparation typically involves registering with the professional institute, completing specialized training, and passing credential examinations.
                </p>
              </div>
            ) : emptyReason === 'ACADEMIC_INELIGIBLE' ? (
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-base font-bold text-amber-300">Academic Eligibility Notice</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {emptyMessage || 'Your current academic marks or stream do not satisfy the minimum eligibility criteria or cutoffs required for institutions offering this course.'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Try reviewing your academic subject marks or explore alternative degree pathways aligned with your 12th stream.
                </p>
              </div>
            ) : !activeCourse ? (
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-base font-bold text-white">No Career Prediction Found</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Please complete the assessment to generate personalized career recommendations and view institutions tailored to your profile.
                </p>
                <div className="pt-2">
                  <Link to="/assessment">
                    <Button variant="primary" className="px-5 py-2 text-xs">
                      Take Career Assessment
                    </Button>
                  </Link>
                </div>
              </div>
            ) : hasActiveFilters ? (
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-base font-bold text-white">No Matching Colleges for Active Filters</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  No institutions offering <strong className="text-cyan-300">{activeCourse}</strong> match your current location, type, or search filters.
                </p>
                <div className="pt-2">
                  <Button onClick={clearFilters} variant="secondary" className="px-5 py-2 text-xs">
                    Reset All Filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-base font-bold text-white">No Matching Colleges Found for This Course</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {emptyMessage || `No verified institutions currently match the selected course (${activeCourse}).`}
                </p>
              </div>
            )}
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredColleges.map((college, idx) => {
              const isGov =
                (college.collegeType || college.college_type || '').toLowerCase() === 'government'

              return (
                <motion.div
                  key={college.collegeId || college.college_id || idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card hover={false} className="h-full flex flex-col justify-between border-slate-800/80 bg-slate-900/60 p-6 space-y-5 transition hover:border-slate-700 shadow-xl">
                    <div className="space-y-4">
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h3 className="text-base font-bold text-white leading-snug">
                            {college.collegeName || college.college_name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <FiMapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                            <span>
                              {college.city || college.location}
                              {college.district && college.district.toLowerCase() !== (college.city || '').toLowerCase() ? `, ${college.district}` : ''}
                              , {college.state}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {college.matchScore !== undefined && college.matchScore !== null && (
                            <span className="rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                              {college.matchScore}% Match
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shrink-0 border ${
                              isGov
                                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                                : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                            }`}
                          >
                            {college.collegeType || college.college_type || 'Institution'}
                          </span>
                        </div>
                      </div>

                      {/* Course / Degree Offerings */}
                      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-300">Degree Offered:</span>
                          <span className="text-cyan-300 font-bold">{college.degree || 'B.Tech / B.Sc'}</span>
                        </div>
                        <div className="space-y-1 pt-1 border-t border-slate-800/60">
                          <span className="font-semibold text-slate-400 block text-[11px]">Approved Courses:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {(college.courses || []).map((crs, cIdx) => (
                              <span
                                key={cIdx}
                                className={`rounded-lg px-2 py-0.5 text-[11px] font-medium border ${
                                  crs.toLowerCase() === activeCourse?.toLowerCase()
                                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                                    : 'bg-slate-900 border-slate-800 text-slate-300'
                                }`}
                              >
                                {crs}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Eligibility */}
                      <div className="space-y-1 text-xs text-slate-300">
                        <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">
                          Eligibility Criteria:
                        </span>
                        <p className="leading-relaxed bg-slate-950/40 border border-slate-800/60 p-2.5 rounded-xl text-slate-300">
                          {college.eligibility || college.eligibility_summary || '12th standard pass with relevant subjects.'}
                        </p>
                      </div>

                      {/* Entrance Exams */}
                      {college.entranceExams && college.entranceExams.length > 0 && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-400 font-semibold text-[11px]">Exams Accepted:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {college.entranceExams.map((exam, eIdx) => (
                              <span
                                key={eIdx}
                                className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300"
                              >
                                {exam}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Why Recommended / Location Match */}
                      {college.whyRecommended && (
                        <div className="rounded-xl bg-slate-950/80 p-3 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                          <span className="font-semibold text-cyan-400 block mb-0.5 uppercase tracking-wider text-[10px]">
                            Recommendation Insight
                          </span>
                          {college.whyRecommended}
                        </div>
                      )}
                    </div>

                    {/* Official Website Button */}
                    {(college.officialWebsite || college.official_website) && (
                      <div className="pt-3 border-t border-slate-800/80 mt-2">
                        <a
                          href={college.officialWebsite || college.official_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-900/20 transition cursor-pointer"
                        >
                          Visit Official Website <FiExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
