import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const { login, loading, error } = useAuth()

  const handleSubmit = async (event) => {
    event.preventDefault()
    await login({ email: form.email, password: form.password })
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl overflow-hidden p-0">
        <div className="grid lg:grid-cols-[1fr_0.95fr]">
          <div className="bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 p-8">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Welcome back</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Log in to continue your career journey.</h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">Access your profile, assessment history, and AI-guided roadmap in one place.</p>
          </div>
          <div className="p-8">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Email</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiMail className="text-slate-400" />
                  <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full bg-transparent outline-none" placeholder="you@example.com" required />
                </div>
              </label>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Password</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiLock className="text-slate-400" />
                  <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full bg-transparent outline-none" placeholder="••••••••" required />
                </div>
              </label>
              {error ? <Toast message={error} tone="error" /> : null}
              <Button type="submit" className="w-full justify-center" disabled={loading}>
                {loading ? 'Signing in...' : <>Sign In <FiArrowRight className="ml-2 inline" /></>}
              </Button>
            </form>
            <p className="mt-6 text-sm text-slate-400">
              New here? <Link to="/signup" className="text-cyan-400">Create an account</Link>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
