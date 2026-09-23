import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiMessageSquare,
  FiStar,
  FiSend,
  FiCheckCircle,
  FiHeart,
  FiCompass,
  FiX
} from 'react-icons/fi'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Toast from '../components/UI/Toast'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export default function Feedback() {
  const { user } = useAppContext()

  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [category, setCategory] = useState('Career Recommendations')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault()
    setToast(null)

    if (!message.trim()) {
      setToast({ message: 'Please enter a feedback message.', tone: 'error' })
      return
    }

    setLoading(true)
    try {
      const res = await api.post('/api/feedback', {
        rating,
        category,
        message: message.trim(),
      })
      setMessage('')
      setRating(5)
      setShowSuccessModal(true)
    } catch (err) {
      console.error('Feedback submit error:', err)
      setToast({
        message: err.response?.data?.message || 'Failed to submit feedback. Please try again.',
        tone: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative">
      {/* Header */}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-slate-900 via-slate-900/90 to-indigo-950/40 p-6 sm:p-8 backdrop-blur-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
          <FiMessageSquare className="h-3.5 w-3.5" /> Feedback & Suggestions
        </div>
        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          Share Your Experience, {user?.name?.split(' ')[0] || 'Student'}!
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Your feedback helps us refine AI career recommendations, roadmaps, and overall platform features.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Feedback Form */}
        <div className="lg:col-span-2">
          <Card hover={false} className="h-full">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="rounded-2xl bg-indigo-500/10 p-2.5 text-indigo-400">
                <FiMessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Feedback Form</h3>
                <p className="text-xs text-slate-400">Tell us what you liked or how we can improve</p>
              </div>
            </div>

            {toast && (
              <div className="mt-4">
                <Toast message={toast.message} tone={toast.tone} />
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit} className="mt-6 space-y-5">
              {/* Star Rating */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Overall Rating
                </label>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-1 transition hover:scale-125 focus:outline-none cursor-pointer"
                    >
                      <FiStar
                        className={`h-7 w-7 transition ${
                          (hoverRating || rating) >= star
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-700 hover:text-slate-500'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-3 text-xs font-medium text-slate-400">
                    {rating === 5 && '🌟 Excellent (5/5)'}
                    {rating === 4 && '👍 Great (4/5)'}
                    {rating === 3 && '👌 Good (3/5)'}
                    {rating === 2 && '😐 Needs Improvement (2/5)'}
                    {rating === 1 && '👎 Poor (1/5)'}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Feedback Topic
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 cursor-pointer"
                >
                  <option value="Career Recommendations">Career Recommendations</option>
                  <option value="UI/UX Experience">UI/UX Experience</option>
                  <option value="General">General Experience</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Your Comments & Suggestions
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your experience, which career recommendations resonated with you, or any features you would love to see..."
                  className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950/80 p-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                  required
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 flex items-center justify-center gap-2 cursor-pointer text-sm font-semibold"
                >
                  <FiSend className="h-4 w-4" />
                  {loading ? 'Submitting Feedback...' : 'Submit Feedback'}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Side Info Card */}
        <div className="space-y-6">
          <Card hover={false} className="border-indigo-500/20 bg-indigo-950/10">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <FiHeart className="text-pink-400 h-4 w-4" /> Why We Value Your Voice
            </h4>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Every piece of feedback goes directly to our team to tune the machine learning algorithms, expand course pathways, and make guidance more personalized for students like you.
            </p>
          </Card>

          <Card hover={false} className="border-cyan-500/20 bg-cyan-950/10">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <FiCompass className="text-cyan-400 h-4 w-4" /> What Happens Next?
            </h4>
            <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-400 h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>Reviewed by platform administrators.</span>
              </li>
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-400 h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>Incorporated into next release milestones.</span>
              </li>
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-400 h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>Helps future students discover the right careers!</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Success Popup Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSuccessModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8 text-center shadow-2xl shadow-emerald-500/10 z-10"
            >
              <button
                onClick={() => setShowSuccessModal(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/20">
                <FiCheckCircle className="h-8 w-8" />
              </div>

              <h3 className="mt-4 text-xl font-bold text-white sm:text-2xl">
                Feedback Submitted!
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Thank you for your valuable feedback! It has been submitted successfully and delivered directly to the administration team.
              </p>

              <div className="mt-6">
                <Button
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-3 text-sm font-semibold cursor-pointer"
                >
                  Awesome, Got It!
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
