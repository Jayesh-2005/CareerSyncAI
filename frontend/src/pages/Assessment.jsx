import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight, FiCheckCircle } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAssessment } from '../hooks/useAssessment'

const questions = [
  { id: 'q1', prompt: 'How comfortable are you taking leadership roles in team projects?', options: ['Very comfortable - I enjoy leading', 'Somewhat comfortable', 'Not very comfortable', 'I prefer following others'] },
  { id: 'q2', prompt: 'How do you handle working in collaborative team environments?', options: ['I thrive in collaborative environments', 'I work well in teams when needed', 'I prefer individual work mostly', 'I find teamwork challenging'] },
  { id: 'q3', prompt: 'How strong are your critical thinking, research, and analytical skills?', options: ['Very strong - I love complex problems', 'Strong - I can handle most challenges', 'Moderate - I prefer simpler problems', 'I need guidance with complex analysis'] },
  { id: 'q4', prompt: 'How interested are you in Software Engineering, Coding, and Computer Systems?', options: ['Extremely interested - I love software & coding', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q5', prompt: 'How interested are you in Artificial Intelligence, Machine Learning & Data Analytics?', options: ['Extremely interested - AI fascinates me', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q6', prompt: 'How interested are you in Human Anatomy, Clinical Medicine & Patient Healthcare?', options: ['Extremely interested - Medical care is my passion', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q7', prompt: 'How interested are you in Biotechnology, Life Sciences & Genetic Research?', options: ['Extremely interested - Life sciences fascinate me', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q8', prompt: 'How interested are you in Business Administration, Marketing & Entrepreneurship?', options: ['Extremely interested - I want to manage/lead business', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q9', prompt: 'How interested are you in Corporate Finance, Accounting & Financial Analysis?', options: ['Extremely interested - I love finance & auditing', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q10', prompt: 'How interested are you in Economics, Public Policy & Social Governance?', options: ['Extremely interested - Policy & economics intrigue me', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q11', prompt: 'How interested are you in Corporate Law, Legal Reasoning & Justice?', options: ['Extremely interested - I love legal analysis & debate', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q12', prompt: 'How interested are you in Creative Design, Journalism, Media & Digital Content?', options: ['Extremely interested - Creative expression is my passion', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q13', prompt: 'How interested are you in Quantitative Problem Solving & Advanced Mathematics?', options: ['Extremely interested - Math & logic are my strength', 'Very interested', 'Somewhat interested', 'Not interested'] },
  { id: 'q14', prompt: 'How do you rate your overall problem-solving and domain learning aptitude?', options: ['Excellent - I pick up complex concepts quickly', 'Good - I handle most new topics well', 'Average - I need time with new concepts', 'Below average'] },
  { id: 'q15', prompt: 'How motivated are you to continuously develop professional skills in your domain?', options: ['Very motivated - Always striving to grow', 'Motivated when required', 'Somewhat motivated', 'Not very motivated'] },
]

export default function Assessment() {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const { submitAssessment, loading, error } = useAssessment()
  const progress = useMemo(() => (((current + 1) / questions.length) * 100), [current])

  const handleSelect = (value) => {
    const nextAnswers = [...answers]
    nextAnswers[current] = value
    setAnswers(nextAnswers)
  }

  const handleSubmit = async () => {
    // Convert answers to numeric values (5 for first option, 4 for second, 3 for third, 2 for fourth)
    const answerToScore = (answer, questionIndex) => {
      if (!answer) return 3 // default to neutral if no answer
      const optionIndex = questions[questionIndex].options.indexOf(answer)
      return 5 - optionIndex // 5 for first option, 4 for second, etc.
    }

    const payload = {
      board: 'CBSE',
      stream: 'PCMCS',
      english: 85,
      physics: 80,
      chemistry: 78,
      mathematics: 90,
      computer_science: 88,
      biology: 60,
      tamil_regional_language: 75,
      economics: 70,
      accountancy: 65,
      business_studies: 68,
      history: 72,
      commerce: 74,
      problem_solving: 4,
      communication: 4,
      q1: answerToScore(answers[0], 0),
      q2: answerToScore(answers[1], 1),
      q3: answerToScore(answers[2], 2),
      q4: answerToScore(answers[3], 3),
      q5: answerToScore(answers[4], 4),
      q6: answerToScore(answers[5], 5),
      q7: answerToScore(answers[6], 6),
      q8: answerToScore(answers[7], 7),
      q9: answerToScore(answers[8], 8),
      q10: answerToScore(answers[9], 9),
      q11: answerToScore(answers[10], 10),
      q12: answerToScore(answers[11], 11),
      q13: answerToScore(answers[12], 12),
      q14: answerToScore(answers[13], 13),
      q15: answerToScore(answers[14], 14),
    }

    await submitAssessment(payload)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-white/10 bg-slate-900/70 px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Assessment</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Career aptitude evaluation</h2>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">{current + 1}/{questions.length}</div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-800">
            <motion.div initial={false} animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600" />
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-white">{questions[current].prompt}</h3>
          <div className="mt-8 grid gap-3">
            {questions[current].options.map((option) => (
              <button key={option} onClick={() => handleSelect(option)} className={`rounded-2xl border px-4 py-4 text-left text-sm transition ${answers[current] === option ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'}`}>
                {option}
              </button>
            ))}
          </div>
          {error ? <div className="mt-6"><Toast message={error} tone="error" /></div> : null}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => setCurrent((value) => Math.max(0, value - 1))} className="flex items-center gap-2">
              <FiArrowLeft /> Previous
            </Button>
            {current < questions.length - 1 ? (
              <Button onClick={() => setCurrent((value) => Math.min(questions.length - 1, value + 1))} className="flex items-center gap-2">
                Next <FiArrowRight />
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="flex items-center gap-2" disabled={loading}>
                {loading ? 'Submitting...' : <>Submit <FiCheckCircle /></>}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
