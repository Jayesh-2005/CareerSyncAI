export default function Card({ children, className = '', hover = true }) {
  return (
    <div
      className={`rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl ${hover ? 'transition hover:-translate-y-1 hover:border-cyan-400/40' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
