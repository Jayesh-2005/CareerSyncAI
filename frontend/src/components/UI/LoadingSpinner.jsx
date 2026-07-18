export default function LoadingSpinner() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-full border border-cyan-400/30 bg-slate-900/70 px-6 py-4 text-sm text-slate-300 shadow-lg shadow-cyan-500/10">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
        Preparing your AI career insight...
      </div>
    </div>
  )
}
