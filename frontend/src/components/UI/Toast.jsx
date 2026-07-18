export default function Toast({ message, tone = 'info' }) {
  const toneClasses = {
    info: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-100',
    success: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100',
    warning: 'border-amber-400/30 bg-amber-500/10 text-amber-100',
    error: 'border-red-400/30 bg-red-500/10 text-red-100',
  }

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur ${toneClasses[tone]}`}>
      {message}
    </div>
  )
}
