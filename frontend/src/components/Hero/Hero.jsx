import { motion } from 'framer-motion'
import { FiArrowRight, FiCpu, FiShield, FiTrendingUp } from 'react-icons/fi'
import Button from '../UI/Button'
import { Link } from 'react-router-dom'

const highlights = [
  { icon: FiCpu, title: 'AI Predictions', text: 'Map your strengths to high-potential careers.' },
  { icon: FiShield, title: 'Trusted Insights', text: 'Actionable guidance built for students and parents.' },
  { icon: FiTrendingUp, title: 'Career Growth', text: 'Plan learning milestones with measurable progress.' },
]

export default function Hero() {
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
            <Button variant="primary" className="px-6">
              <Link to="/signup">Start Assessment</Link>
            </Button>
            <Button variant="secondary" className="px-6">
              <Link to="/about">Explore Platform</Link>
            </Button>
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
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-cyan-400">Next best step</p>
                <h3 className="text-xl font-semibold text-white">Data Science Career Path</h3>
              </div>
              <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">94% match</div>
            </div>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-sm text-slate-400">Recommended focus</p>
                <p className="mt-1 text-lg font-medium text-white">Python, ML, Analytics, and Communication</p>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <span className="text-sm text-slate-400">Estimated Growth</span>
                <span className="text-sm font-semibold text-cyan-300">+32% by 2030</span>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">
              <FiArrowRight className="h-4 w-4" />
              Continue assessment to unlock your roadmap.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
