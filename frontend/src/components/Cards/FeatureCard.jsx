import { motion } from 'framer-motion'

export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/20">
      <div className="mb-4 inline-flex rounded-2xl bg-cyan-500/10 p-3 text-cyan-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
      <p className="text-sm leading-6 text-slate-400">{description}</p>
    </motion.div>
  )
}
