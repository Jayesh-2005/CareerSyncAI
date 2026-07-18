import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight, FiCheckCircle } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAssessment } from '../hooks/useAssessment'

const questions = [
  { id: 'q1', prompt: 'How comfortable are you taking leadership roles in team projects?', options: ['Very comfortable - I enjoy leading', 'Somewhat comfortable', 'Not very comfortable', 'I prefer following others'] },
  { id: 'q2', prompt: 'How do you handle working in teams?', options: ['I thrive in collaborative environments', 'I work well in teams when needed', 'I prefer individual work mostly', 'I find teamwork challenging'] },
  { id: 'q3', prompt: 'How strong are your critical thinking and analytical skills?', options: ['Very strong - I love complex problems', 'Strong - I can handle most challenges', 'Moderate - I prefer simpler problems', 'I need guidance with complex analysis'] },
  { id: 'q4', prompt: 'How interested are you in Artificial Intelligence and machine learning?', options: ['Extremely interested - it fascinates me', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q5', prompt: 'How interested are you in Machine Learning and data analysis?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q6', prompt: 'How interested are you in Data Science and analytics?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q7', prompt: 'How interested are you in Software Development and programming?', options: ['Extremely interested - I love coding', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q8', prompt: 'How interested are you in Cyber Security and network protection?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q9', prompt: 'How interested are you in Web Development and creating websites?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q10', prompt: 'How interested are you in Cloud Computing and distributed systems?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q11', prompt: 'How interested are you in UI/UX Design and user experience?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q12', prompt: 'How interested are you in Robotics and automation?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q13', prompt: 'How interested are you in Embedded Systems and hardware programming?', options: ['Extremely interested', 'Very interested', 'Somewhat interested', 'Not very interested'] },
  { id: 'q14', prompt: 'How do you rate your overall technical aptitude?', options: ['Excellent - I learn technology quickly', 'Good - I can handle most technical concepts', 'Average - I need time with technical topics', 'Below average - I struggle with technical concepts'] },
  { id: 'q15', prompt: 'How motivated are you to learn new technologies continuously?', options: ['Very motivated - I love learning new things', 'Motivated when needed', 'Somewhat motivated', 'Not very motivated'] },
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
