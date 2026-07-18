import { NavLink } from 'react-router-dom'
import { FiBarChart2, FiBookOpen, FiCompass, FiCpu, FiHome, FiLogOut, FiSettings, FiUser, FiBookmark } from 'react-icons/fi'

const items = [
  { label: 'Dashboard', to: '/dashboard', icon: FiHome },
  { label: 'Assessment', to: '/assessment', icon: FiBookOpen },
  { label: 'Career Prediction', to: '/career-result', icon: FiCpu },
  { label: 'Roadmap', to: '/roadmap', icon: FiCompass },
  { label: 'Saved Careers', to: '/saved-careers', icon: FiBookmark },
  { label: 'Profile', to: '/profile', icon: FiUser },
  { label: 'Settings', to: '/settings', icon: FiSettings },
]

export default function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-white/10 bg-slate-950/80 p-6 lg:block">
      <div className="mb-8 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 p-4">
        <p className="text-sm text-cyan-300">AI Career Studio</p>
        <h2 className="mt-2 text-xl font-semibold text-white">Your personalized path</h2>
      </div>

      <nav className="space-y-2">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'}`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 p-2">
            <FiBarChart2 className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Momentum</p>
            <p className="text-xs text-slate-400">78% readiness</p>
          </div>
        </div>
      </div>

      <button className="mt-8 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800/80 hover:text-white">
        <FiLogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  )
}
