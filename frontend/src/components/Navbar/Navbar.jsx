import { Link, NavLink } from 'react-router-dom'
import { FiMenu, FiZap } from 'react-icons/fi'
import { motion } from 'framer-motion'
import Button from '../UI/Button'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-lg font-semibold text-white">
          <div className="rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 p-2">
            <FiZap className="h-5 w-5" />
          </div>
          CareerSyncAI
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${isActive ? 'text-cyan-400' : 'text-slate-300 hover:text-white'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <NavLink to="/login" className="text-sm font-medium text-slate-300 hover:text-white">
            Login
          </NavLink>
          <Button variant="primary" className="px-4 py-2 text-sm">
            <Link to="/signup">Get Started</Link>
          </Button>
        </div>

        <motion.button whileTap={{ scale: 0.95 }} className="rounded-full border border-slate-700 p-2 text-slate-200 md:hidden">
          <FiMenu className="h-5 w-5" />
        </motion.button>
      </div>
    </header>
  )
}
