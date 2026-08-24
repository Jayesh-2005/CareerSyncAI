import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiArrowRight, FiUser, FiShield, FiEye, FiEyeOff } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    await login({ email: form.email, password: form.password, role: 'student' })
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl overflow-hidden p-0">
        <div className="grid lg:grid-cols-[1fr_1fr]">
          <div className="bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
              <FiUser className="h-3.5 w-3.5" /> Student Portal
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-white">Log in to your student account.</h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">Access your academic profile, AI career predictions, and personalized learning roadmaps.</p>
          </div>

          <div className="p-8">
            {/* Role Switcher Tabs */}
            <div className="mb-6 flex rounded-2xl bg-slate-900/90 p-1 border border-slate-800">
              <button
                type="button"
                className="flex-1 rounded-xl bg-cyan-500/15 py-2 text-center text-xs font-semibold text-cyan-300 shadow"
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                className="flex-1 rounded-xl py-2 text-center text-xs font-medium text-slate-400 transition hover:text-white"
              >
                Admin Login
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Student Email</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiMail className="text-slate-400" />
                  <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full bg-transparent outline-none" placeholder="student@example.com" required />
                </div>
              </label>

              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Password</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiLock className="text-slate-400 shrink-0" />
                  <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full bg-transparent outline-none" placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-200 focus:outline-none">
                    {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {error ? <Toast message={error} tone="error" /> : null}

              <Button type="submit" className="w-full justify-center" disabled={loading}>
                {loading ? 'Signing in...' : <>Student Sign In <FiArrowRight className="ml-2 inline" /></>}
              </Button>
            </form>

            <div className="mt-6 flex flex-col gap-2 text-xs text-slate-400">
              <p>
                New student? <Link to="/signup" className="text-cyan-400 font-medium hover:underline">Create an account</Link>
              </p>
              <p>
                Are you an administrator? <Link to="/admin/login" className="text-cyan-400 font-medium hover:underline flex items-center gap-1 mt-1"><FiShield className="h-3 w-3 inline" /> Go to Admin Portal</Link>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
