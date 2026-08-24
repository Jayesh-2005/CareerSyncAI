import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiBookOpen, FiCheckCircle, FiLock, FiMail, FiUser, FiX, FiEye, FiEyeOff } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAuth } from '../hooks/useAuth'

const steps = [
  { id: 1, title: 'Personal Information' },
  { id: 2, title: 'Class 10 Details' },
  { id: 3, title: 'Class 12 Details' },
  { id: 4, title: 'Skills' },
  { id: 5, title: 'Areas of Interest' },
]

const skillOptions = [
  'Problem Solving & Logic',
  'Communication & Public Speaking',
  'Critical Thinking & Research',
  'Programming & Software Engineering',
  'Data Analysis & Mathematics',
  'Clinical Diagnosis & Patient Care',
  'Financial Management & Accounting',
  'Creative Design & Content Strategy',
  'Team Leadership & Management',
  'Strategic Planning & Operations'
]

const interestOptions = [
  'Artificial Intelligence & Machine Learning',
  'Software Development & Cloud Computing',
  'Data Science & Analytics',
  'Cyber Security & Networking',
  'Medicine, Surgery & Clinical Practice',
  'Biotechnology, Genetics & Research',
  'Pharmacy & Pharmaceutical Sciences',
  'Nursing, Healthcare & Patient Care',
  'Corporate Finance, CA & Accounting',
  'Business Administration & Entrepreneurship',
  'Digital Marketing & E-Commerce',
  'Financial Analysis & Banking',
  'Economics, Public Policy & Analytics',
  'Corporate Law, Cyber Law & Judiciary',
  'Journalism, Media & Digital Content',
  'Psychology, HR & Human Behavior'
]
const streamSubjectMap = {
  Science: [
    { key: 'tamilOrElective', label: 'Tamil / Elective' },
    { key: 'english', label: 'English' },
    { key: 'physics', label: 'Physics' },
    { key: 'mathematics', label: 'Mathematics' },
    { key: 'chemistry', label: 'Chemistry' },
    { key: 'computerScience', label: 'Computer Science' },
  ],
  Arts: [
    { key: 'tamilOrElective', label: 'Tamil / Elective' },
    { key: 'english', label: 'English' },
    { key: 'accountancy', label: 'Accountancy' },
    { key: 'commerce', label: 'Commerce' },
    { key: 'computerApplications', label: 'Computer Applications' },
    { key: 'economics', label: 'Economics' },
  ],
  'Business Maths': [
    { key: 'tamilOrElective', label: 'Tamil / Elective' },
    { key: 'english', label: 'English' },
    { key: 'businessMaths', label: 'Business Mathematics' },
    { key: 'economics', label: 'Economics' },
    { key: 'commerce', label: 'Commerce' },
    { key: 'accountancy', label: 'Accountancy' },
  ],
  Biology: [
    { key: 'tamilOrElective', label: 'Tamil / Elective' },
    { key: 'english', label: 'English' },
    { key: 'mathematics', label: 'Mathematics' },
    { key: 'physics', label: 'Physics' },
    { key: 'chemistry', label: 'Chemistry' },
    { key: 'biology', label: 'Biology' },
  ],
  'Pure Science': [
    { key: 'tamilOrElective', label: 'Tamil / Elective' },
    { key: 'english', label: 'English' },
    { key: 'physics', label: 'Physics' },
    { key: 'chemistry', label: 'Chemistry' },
    { key: 'zoology', label: 'Zoology' },
    { key: 'botany', label: 'Botany' },
  ],
}

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  education10th: {
    board: '',
    schoolName: '',
    medium: '',
    overallPercentage: '',
    english: '',
    mathematics: '',
    science: '',
    socialScience: '',
    regionalLanguage: '',
  },
  education12th: {
    stream: 'Science',
    schoolName: '',
    medium: '',
    overallPercentage: '',
    tamilOrElective: '',
    english: '',
    physics: '',
    mathematics: '',
    chemistry: '',
    computerScience: '',
    accountancy: '',
    commerce: '',
    computerApplications: '',
    economics: '',
    businessMaths: '',
    biology: '',
    zoology: '',
    botany: '',
  },
  skills: [],
  areasOfInterest: [],
}

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email)
}

export default function Signup() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(initialForm)
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const { signup, loading, error } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleNestedChange = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }))
  }

  const validateStep = () => {
    if (step === 1) {
      if (!form.name.trim()) return 'Please enter your full name.'
      if (!isValidEmail(form.email)) return 'Please enter a valid email address.'
      if (form.password.length < 6) return 'Password must be at least 6 characters long.'
      if (form.password !== form.confirmPassword) return 'Passwords do not match.'
      return ''
    }

    if (step === 2) {
      if (!form.education10th.board) return 'Please select your Class 10 board.'
      if (!form.education10th.schoolName.trim()) return 'Please enter your Class 10 school name.'
      if (!form.education10th.medium) return 'Please select your Class 10 medium of study.'
      if (form.education10th.overallPercentage === '') return 'Please enter your Class 10 overall percentage.'
      const subjects = ['english', 'mathematics', 'science', 'socialScience', 'regionalLanguage']
      const missing = subjects.find((field) => form.education10th[field] === '')
      if (missing) return 'Please fill all Class 10 subject marks.'
      return ''
    }

    if (step === 3) {
      if (!form.education12th.stream) return 'Please select your Class 12 stream.'
      if (!form.education12th.schoolName.trim()) return 'Please enter your Class 12 school name.'
      if (!form.education12th.medium) return 'Please select your Class 12 medium of study.'
      if (form.education12th.overallPercentage === '') return 'Please enter your Class 12 overall percentage.'
      const currentSubjects = streamSubjectMap[form.education12th.stream] || streamSubjectMap['Science']
      const missing = currentSubjects.find(
        (subj) => form.education12th[subj.key] === '' || form.education12th[subj.key] === undefined || form.education12th[subj.key] === null
      )
      if (missing) return `Please fill all subject marks (${missing.label}).`
      return ''
    }

    if (step === 4) {
      if (form.skills.length === 0) return 'Please select at least one skill.'
      return ''
    }

    if (step === 5) {
      if (form.areasOfInterest.length === 0) return 'Please select at least one area of interest.'
      return ''
    }

    return ''
  }

  const toggleSelection = (field, value) => {
    setLocalError('')
    setForm((prev) => {
      const current = prev[field]
      const exists = current.includes(value)
      return {
        ...prev,
        [field]: exists ? current.filter((item) => item !== value) : [...current, value],
      }
    })
  }

  const handleNext = () => {
    const validationError = validateStep()
    if (validationError) {
      setLocalError(validationError)
      return
    }

    setLocalError('')
    setStep((prev) => Math.min(prev + 1, steps.length))
  }

  const handlePrevious = () => {
    if (step <= 1) return
    setLocalError('')
    setStep((prev) => Math.max(prev - 1, 1))
  }

  const handleStepClick = (targetStep) => {
    if (targetStep === step) return
    if (targetStep > step) {
      const validationError = validateStep()
      if (validationError) {
        setLocalError(validationError)
        return
      }
    }
    setLocalError('')
    setStep(targetStep)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    
    // Prevent submitting registration before reaching the final step
    if (step < steps.length) {
      handleNext()
      return
    }

    const validationError = validateStep()
    if (validationError) {
      setLocalError(validationError)
      return
    }

    setLocalError('')
    setSuccessMessage('')

    const response = await signup({
      name: form.name,
      email: form.email,
      password: form.password,
      confirmPassword: form.confirmPassword,
      education10th: form.education10th,
      education12th: form.education12th,
      skills: form.skills,
      areasOfInterest: form.areasOfInterest,
    })

    if (response?.success) {
      setSuccessMessage(response.message || 'Registration completed successfully.')
      setTimeout(() => navigate('/login'), 1200)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
      <Card className="w-full max-w-4xl overflow-hidden p-0">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 p-8">
            <div className="flex items-center gap-2 text-cyan-400">
              <FiBookOpen />
              <span className="text-sm uppercase tracking-[0.3em]">Create account</span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold text-white">Build your personalized guidance profile.</h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">Complete each step to share your academic background, strengths, and interests so CareerSyncAI can guide you better.</p>
            <div className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-sm text-cyan-300">
                <FiBookOpen />
                <span>Registration progress</span>
              </div>
              <div className="mt-4 h-2 rounded-full bg-slate-800">
                <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600" style={{ width: `${(step / steps.length) * 100}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.25em] text-slate-400">
                <span>Step {step}</span>
                <span>{steps[step - 1].title}</span>
              </div>
            </div>
          </div>

          <div className="relative p-8">
            {step === 1 && (
              <button
                type="button"
                onClick={() => navigate('/')}
                className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-red-500/50 hover:bg-slate-700 hover:text-white"
                aria-label="Close registration"
                title="Close registration"
              >
                <FiX className="text-sm" />
                <span>Close</span>
              </button>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="flex flex-wrap gap-2 pr-16">
                {steps.map((item) => {
                  const isActive = item.id === step
                  const isPassed = item.id < step
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleStepClick(item.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                        isActive
                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 shadow-sm shadow-cyan-500/20'
                          : isPassed
                          ? 'bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                          : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {item.title}
                    </button>
                  )
                })}
              </div>

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h3 className="text-sm font-semibold text-slate-200">1. Personal Information</h3>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Full Name</span>
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                        <FiUser className="text-slate-400" />
                        <input value={form.name} onChange={(event) => handleInputChange('name', event.target.value)} className="w-full bg-transparent outline-none" placeholder="Arya Sharma" />
                      </div>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Email</span>
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                        <FiMail className="text-slate-400" />
                        <input type="email" value={form.email} onChange={(event) => handleInputChange('email', event.target.value)} className="w-full bg-transparent outline-none" placeholder="you@example.com" />
                      </div>
                    </label>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Password</span>
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                        <FiLock className="text-slate-400 shrink-0" />
                        <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => handleInputChange('password', event.target.value)} className="w-full bg-transparent outline-none" placeholder="••••••••" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-200 focus:outline-none">
                          {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                        </button>
                      </div>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Confirm Password</span>
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3">
                        <FiLock className="text-slate-400 shrink-0" />
                        <input type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(event) => handleInputChange('confirmPassword', event.target.value)} className="w-full bg-transparent outline-none" placeholder="••••••••" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-200 focus:outline-none">
                          {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                        </button>
                      </div>
                    </label>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Board</span>
                      <select value={form.education10th.board} onChange={(event) => handleNestedChange('education10th', 'board', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none">
                        <option value="">Select board</option>
                        <option value="State Board">State Board</option>
                        <option value="CBSE">CBSE</option>
                        <option value="ICSE">ICSE</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">School Name</span>
                      <input value={form.education10th.schoolName} onChange={(event) => handleNestedChange('education10th', 'schoolName', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="Green Valley School" />
                    </label>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Medium of Study</span>
                      <select value={form.education10th.medium} onChange={(event) => handleNestedChange('education10th', 'medium', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none">
                        <option value="">Select medium</option>
                        <option value="English">English</option>
                        <option value="Tamil">Tamil</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Overall Percentage</span>
                      <input type="number" min="0" max="100" value={form.education10th.overallPercentage} onChange={(event) => handleNestedChange('education10th', 'overallPercentage', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="92" />
                    </label>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {['english', 'mathematics', 'science', 'socialScience', 'regionalLanguage'].map((field) => (
                      <label key={field} className="block text-sm text-slate-300">
                        <span className="mb-2 block">{field === 'socialScience' ? 'Social Science' : field.charAt(0).toUpperCase() + field.slice(1)}</span>
                        <input type="number" min="0" max="100" value={form.education10th[field]} onChange={(event) => handleNestedChange('education10th', field, event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="90" />
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Stream</span>
                      <select value={form.education12th.stream} onChange={(event) => handleNestedChange('education12th', 'stream', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none">
                        <option value="Science">Science</option>
                        <option value="Arts">Arts</option>
                        <option value="Business Maths">Business Maths</option>
                        <option value="Biology">Biology</option>
                        <option value="Pure Science">Pure Science</option>
                      </select>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">School Name</span>
                      <input value={form.education12th.schoolName} onChange={(event) => handleNestedChange('education12th', 'schoolName', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="Bright Future College" />
                    </label>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Medium of Study</span>
                      <select value={form.education12th.medium} onChange={(event) => handleNestedChange('education12th', 'medium', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none">
                        <option value="">Select medium</option>
                        <option value="English">English</option>
                        <option value="Tamil">Tamil</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label className="block text-sm text-slate-300">
                      <span className="mb-2 block">Overall Percentage</span>
                      <input type="number" min="0" max="100" value={form.education12th.overallPercentage} onChange={(event) => handleNestedChange('education12th', 'overallPercentage', event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="89" />
                    </label>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {(streamSubjectMap[form.education12th.stream] || streamSubjectMap['Science']).map((subject) => (
                      <label key={subject.key} className="block text-sm text-slate-300">
                        <span className="mb-2 block">{subject.label}</span>
                        <input type="number" min="0" max="100" value={form.education12th[subject.key] ?? ''} onChange={(event) => handleNestedChange('education12th', subject.key, event.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 outline-none" placeholder="90" />
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-400">Choose the skills that best describe you.</p>
                  <div className="flex flex-wrap gap-3">
                    {skillOptions.map((skill) => {
                      const selected = form.skills.includes(skill)
                      return (
                        <button key={skill} type="button" onClick={() => toggleSelection('skills', skill)} className={`rounded-full border px-4 py-2 text-sm transition ${selected ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'}`}>
                          {skill}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : null}

              {step === 5 ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-400">Select the areas you want to explore further.</p>
                  <div className="flex flex-wrap gap-3">
                    {interestOptions.map((interest) => {
                      const selected = form.areasOfInterest.includes(interest)
                      return (
                        <button key={interest} type="button" onClick={() => toggleSelection('areasOfInterest', interest)} className={`rounded-full border px-4 py-2 text-sm transition ${selected ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'}`}>
                          {interest}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : null}

              {(localError || error || successMessage) ? (
                <div className="space-y-2">
                  {localError ? <Toast message={localError} tone="error" /> : null}
                  {error ? <Toast message={error} tone="error" /> : null}
                  {successMessage ? <Toast message={successMessage} tone="success" /> : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <Button type="button" variant="secondary" onClick={handlePrevious} className="flex items-center gap-2" disabled={step === 1}>
                  <FiArrowLeft /> Previous
                </Button>

                {step < steps.length ? (
                  <Button type="button" onClick={handleNext} className="flex items-center gap-2">
                    Next <FiArrowRight />
                  </Button>
                ) : (
                  <Button type="submit" className="flex items-center gap-2" disabled={loading}>
                    {loading ? 'Creating account...' : <>Register <FiCheckCircle /></>}
                  </Button>
                )}
              </div>
            </form>
            <p className="mt-6 text-sm text-slate-400">
              Already registered? <Link to="/login" className="text-cyan-400">Log in</Link>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
