import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-400 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p>© 2026 CareerSyncAI. AI-guided career planning for modern learners.</p>
        <div className="flex gap-4">
          <Link to="/about" className="transition hover:text-white">About</Link>
          <Link to="/contact" className="transition hover:text-white">Contact</Link>
          <Link to="/privacy" className="transition hover:text-white">Privacy</Link>
        </div>
      </div>
    </footer>
  )
}
