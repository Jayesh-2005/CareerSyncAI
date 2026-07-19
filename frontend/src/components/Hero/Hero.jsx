import { motion } from 'framer-motion'
import { FiArrowRight, FiCpu, FiShield, FiTrendingUp, FiLock } from 'react-icons/fi'
import Button from '../UI/Button'
import { Link } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'

const highlights = [
  { icon: FiCpu, title: 'AI Predictions', text: 'Map your strengths to high-potential careers.' },
  { icon: FiShield, title: 'Trusted Insights', text: 'Actionable guidance built for students and parents.' },
  { icon: FiTrendingUp, title: 'Career Growth', text: 'Plan learning milestones with measurable progress.' },
]

const steps = [
  { step: '01', title: 'Take Strengths Assessment', desc: 'Share your skills, academic background, and interests.' },
  { step: '02', title: 'AI Prediction & Matching', desc: 'Receive data-driven career recommendations after sign in.' },
  { step: '03', title: 'Unlock Personal Roadmap', desc: 'Follow step-by-step milestones tailored to your goals.' },
]

export default function Hero() {
  const { isAuthenticated } = useAppContext()

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_40%)]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-28">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
            AI-powered career guidance for your next milestone
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover your future with <span className="text-cyan-400">CareerSyncAI</span>.
            </h1>
            <p className="max-w-2xl text-lg text-slate-400">
              Turn your academic strengths, interests, and goals into a clear roadmap for college, skills, and careers.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            {isAuthenticated ? (
              <Button variant="primary" className="px-6">
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="primary" className="px-6">
                  <Link to="/signup">Start Assessment</Link>
                </Button>
                <Button variant="secondary" className="px-6">
                  <Link to="/about">Explore Platform</Link>
                </Button>
              </>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <Icon className="mb-3 h-5 w-5 text-cyan-400" />
                <h3 className="mb-2 font-semibold text-white">{title}</h3>
                <p className="text-sm text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-800/90 p-6 shadow-2xl shadow-cyan-500/10">
          <div className="rounded-[1.5rem] border border-cyan-400/20 bg-slate-950/70 p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-sm font-medium text-cyan-400">Platform Overview</p>
                <h3 className="text-xl font-semibold text-white">How CareerSyncAI Works</h3>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs text-cyan-300">
                <FiLock className="h-3 w-3" /> Login Required
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {steps.map((item) => (
                <div key={item.step} className="flex items-start gap-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 transition hover:border-slate-700">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-xs font-semibold text-cyan-400">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">{item.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="text-xs text-slate-400">
                Sign in to take your assessment and unlock predictions.
              </div>
              <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300">
                Log In <FiArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

