import { NavLink, useLocation } from 'react-router-dom'
import {
  FiBarChart2,
  FiBookOpen,
  FiCompass,
  FiCpu,
  FiHome,
  FiLogOut,
  FiSettings,
  FiUser,
  FiBookmark,
  FiAward,
  FiMessageSquare
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'

const items = [
  { label: 'Dashboard', to: '/dashboard', icon: FiHome },
  { label: 'Assessment', to: '/assessment', icon: FiBookOpen },
  { label: 'Career Prediction', to: '/career-result', icon: FiCpu },
  { label: 'Roadmap', to: '/roadmap', icon: FiCompass },
  { label: 'College Recommendations', to: '/colleges', icon: FiAward },
  { label: 'Saved Careers', to: '/saved-careers', icon: FiBookmark },
  { label: 'Profile', to: '/profile', icon: FiUser },
  { label: 'Settings', to: '/settings', icon: FiSettings },
  { label: 'Feedback', to: '/feedback', icon: FiMessageSquare },
]

export default function Sidebar() {
  const location = useLocation()
  const { logout } = useAuth()

  return (
    <aside className="hidden min-h-screen w-72 border-r border-white/10 bg-slate-950/80 p-6 lg:block">
      <div className="mb-8 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 p-4">
        <p className="text-sm text-cyan-300">AI Career Studio</p>
        <h2 className="mt-2 text-xl font-semibold text-white">Your personalized path</h2>
      </div>

      <nav className="space-y-2">
        {items.map(({ label, to, icon: Icon }) => {
          const path = typeof to === 'object' ? to.pathname : to;
          
          return (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) => {
                let active = isActive;
                if (path === '/career-result') {
                  if (label === 'College Recommendations') {
                    active = isActive && location.search.includes('view=colleges');
                  } else if (label === 'Career Prediction') {
                    active = isActive && !location.search.includes('view=colleges');
                  }
                }
                return `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${active ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'}`;
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="mt-8 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
      >
        <FiLogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  )
}
