import Card from '../components/UI/Card'
import Button from '../components/UI/Button'

export default function Profile() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Profile</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Aarav Sharma</h2>
            </div>
            <div className="rounded-full bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">Student</div>
          </div>
          <div className="mt-6 space-y-3 text-sm text-slate-400">
            <p><span className="font-semibold text-slate-200">Email:</span> aarav@email.com</p>
            <p><span className="font-semibold text-slate-200">Board:</span> CBSE</p>
            <p><span className="font-semibold text-slate-200">Stream:</span> Science</p>
            <p><span className="font-semibold text-slate-200">Focus:</span> AI, Data Science, Product</p>
          </div>
          <Button className="mt-6">Edit Profile</Button>
        </Card>
        <div className="space-y-6">
          <Card>
            <h3 className="text-xl font-semibold text-white">Academic information</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-slate-400">
              <p>English: 89</p>
              <p>Physics: 91</p>
              <p>Chemistry: 88</p>
              <p>Maths: 94</p>
            </div>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold text-white">Assessment history</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>• Aptitude test — 28 June 2026</li>
              <li>• Interest mapping — 15 June 2026</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
