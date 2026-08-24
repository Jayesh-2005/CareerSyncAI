import { motion } from 'framer-motion'

const variants = {
  primary: 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20',
  secondary: 'bg-slate-800/80 text-slate-100 border border-slate-700',
  ghost: 'bg-transparent text-slate-300 hover:bg-slate-800/70',
}

export default function Button({ children, variant = 'primary', className = '', disabled, ...props }) {
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02, y: -1 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled}
      className={`rounded-full px-5 py-3 font-medium transition disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none disabled:border-slate-800 disabled:bg-slate-800/40 disabled:text-slate-500 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
