export default function StatCard({ label, value, detail }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-center shadow-xl shadow-black/20">
      <p className="text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-xs uppercase tracking-[0.3em] text-cyan-400">{detail}</p>
    </div>
  )
}
