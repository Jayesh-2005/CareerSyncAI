import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiArrowRight, FiShield, FiUser } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAuth } from '../hooks/useAuth'

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' })
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    await login({ email: form.email, password: form.password, role: 'admin' })
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl overflow-hidden p-0 border border-indigo-500/20 shadow-indigo-500/10">
        <div className="grid lg:grid-cols-[1fr_1fr]">
          <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
              <FiShield className="h-3.5 w-3.5" /> Admin Portal
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-white">Management & System Console.</h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Log in to view registered student profiles, monitor AI model predictions, and manage platform data.
            </p>
          </div>

          <div className="p-8">
            {/* Role Switcher Tabs */}
            <div className="mb-6 flex rounded-2xl bg-slate-900/90 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex-1 rounded-xl py-2 text-center text-xs font-medium text-slate-400 transition hover:text-white"
              >
                Student Login
              </button>
              <button
                type="button"
                className="flex-1 rounded-xl bg-indigo-500/20 py-2 text-center text-xs font-semibold text-indigo-300 shadow"
              >
                Admin Login
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Admin Email</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiMail className="text-slate-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="w-full bg-transparent outline-none text-white"
                    placeholder="admin@example.com"
                    required
                  />
                </div>
              </label>

              <label className="block text-sm text-slate-300">
                <span className="mb-2 block">Admin Password</span>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                  <FiLock className="text-slate-400" />
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    className="w-full bg-transparent outline-none text-white"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </label>

              {error ? <Toast message={error} tone="error" /> : null}

              <Button type="submit" className="w-full justify-center bg-indigo-600 hover:bg-indigo-500" disabled={loading}>
                {loading ? 'Authenticating Admin...' : <>Admin Sign In <FiArrowRight className="ml-2 inline" /></>}
              </Button>
            </form>

            <div className="mt-6 flex flex-col gap-2 text-xs text-slate-400">
              <p>
                Not an admin? <Link to="/login" className="text-cyan-400 font-medium hover:underline flex items-center gap-1 mt-1"><FiUser className="h-3 w-3 inline" /> Go to Student Login</Link>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
