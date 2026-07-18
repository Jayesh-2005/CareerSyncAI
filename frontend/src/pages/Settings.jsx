import Card from '../components/UI/Card'
import Button from '../components/UI/Button'

export default function Settings() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="text-xl font-semibold text-white">Preferences</h3>
          <div className="mt-4 space-y-4 text-sm text-slate-400">
            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <span>Dark theme</span>
              <span className="text-cyan-300">Enabled</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <span>Notifications</span>
              <span className="text-cyan-300">On</span>
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="text-xl font-semibold text-white">Security</h3>
          <div className="mt-4 space-y-4">
            <input className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none" placeholder="Current password" />
            <input className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none" placeholder="New password" />
            <Button>Change Password</Button>
          </div>
        </Card>
      </div>
      <Card className="mt-6 border-red-400/30 bg-red-500/5">
        <h3 className="text-xl font-semibold text-red-300">Delete account</h3>
        <p className="mt-2 text-sm text-slate-400">This action is permanent and cannot be undone.</p>
        <Button variant="secondary" className="mt-4">Delete Account</Button>
      </Card>
    </div>
  )
}
