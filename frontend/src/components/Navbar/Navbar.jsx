import { Link, NavLink } from 'react-router-dom'
import { FiMenu, FiZap, FiShield, FiUser, FiLogOut } from 'react-icons/fi'
import { motion } from 'framer-motion'
import Button from '../UI/Button'
import { useAppContext } from '../../context/AppContext'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const { isAuthenticated, user } = useAppContext()
  const { logout } = useAuth()

  const isStudent = isAuthenticated && user?.role !== 'admin'

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to={isAuthenticated ? (user?.role === 'admin' ? '/admin/dashboard' : '/dashboard') : '/'}
          className="flex items-center gap-3 text-lg font-semibold text-white"
        >
          <div className="rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 p-2">
            <FiZap className="h-5 w-5" />
          </div>
          CareerSyncAI
        </Link>

        {!isStudent && (
          <nav className="hidden items-center gap-6 md:flex">
            {!isAuthenticated && links.map((link) => (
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
            {isAuthenticated && user?.role === 'admin' && (
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `text-sm font-medium transition flex items-center gap-1.5 ${isActive ? 'text-indigo-400' : 'text-indigo-300 hover:text-white'}`
                }
              >
                <FiShield className="h-4 w-4" /> Admin Console
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5">
                {user?.role === 'admin' ? <FiShield className="text-indigo-400" /> : <FiUser className="text-cyan-400" />}
                {user?.name || user?.email}
              </span>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-400 transition cursor-pointer"
              >
                <FiLogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-3 md:flex">
              <NavLink to="/login" className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition flex items-center gap-1">
                <FiUser className="h-3.5 w-3.5" /> Student Login
              </NavLink>
              <NavLink to="/admin/login" className="text-sm font-medium text-indigo-300 hover:text-indigo-200 transition flex items-center gap-1 border border-indigo-500/30 rounded-full px-3 py-1 bg-indigo-500/10">
                <FiShield className="h-3.5 w-3.5" /> Admin Login
              </NavLink>
              <Button variant="primary" className="px-4 py-2 text-sm">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          )}

          {!isStudent && (
            <motion.button whileTap={{ scale: 0.95 }} className="rounded-full border border-slate-700 p-2 text-slate-200 md:hidden">
              <FiMenu className="h-5 w-5" />
            </motion.button>
          )}
        </div>
      </div>
    </header>
  )
}
