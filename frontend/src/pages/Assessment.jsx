import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiAward,
  FiTarget,
  FiZap,
  FiBarChart2,
  FiRefreshCw
} from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAssessment } from '../hooks/useAssessment'
import { useAppContext } from '../context/AppContext'
import api from '../services/api'

export default function Assessment() {
  const navigate = useNavigate()
  const { user } = useAppContext()
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [questionsList, setQuestionsList] = useState([])
  const [assessmentId, setAssessmentId] = useState(null)
  const [questionsLoading, setQuestionsLoading] = useState(true)
  const [questionsError, setQuestionsError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [scoreResult, setScoreResult] = useState(null)

  const { getPrediction, loading: mlLoading, error: mlError } = useAssessment()
  
  const progress = useMemo(() => {
    if (questionsList.length === 0) return 0;
    return (((current + 1) / questionsList.length) * 100);
  }, [current, questionsList])

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.post('/api/assessment/generate');
        if (res.data && res.data.success && res.data.assessment) {
          setQuestionsList(res.data.assessment.questions);
          setAssessmentId(res.data.assessment.id);
        } else {
          setQuestionsError(res.data?.message || 'Failed to load assessment questions.');
        }
      } catch (err) {
        console.error("Failed to load questions:", err);
        setQuestionsError(
          err.response?.data?.message || 
          err.message || 
          'Failed to load assessment questions.'
        );
      } finally {
        setQuestionsLoading(false);
      }
    };
    if (user) {
      fetchQuestions();
    }
  }, [user]);

  const handleSelect = (value) => {
    const nextAnswers = [...answers]
    nextAnswers[current] = value
    setAnswers(nextAnswers)
  }

  const handleSubmit = async () => {
    if (answers.length < questionsList.length || answers.some(a => a === undefined)) {
      alert("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true)
    setSubmitError('')

    try {
      // 1. Save answers to database
      const submittedAnswers = questionsList.map((q, idx) => ({
        questionId: q.id,
        selectedOption: answers[idx]
      }));
      await api.put(`/api/assessment/${assessmentId}/answers`, { answers: submittedAnswers });

      // 2. Submit assessment to calculate scores
      const submitRes = await api.post(`/api/assessment/${assessmentId}/submit`);
      const scoreData = submitRes.data?.result || {};

      // 3. Prepare payload for ML prediction
      const edu = user?.education12th || {}
      const tenth = user?.education10th || {}
      const scoreOrDefault = (val) => {
        const num = Number(val)
        return Number.isFinite(num) && num >= 0 && num <= 100 ? num : 0
      }

      const english = scoreOrDefault(edu.english || tenth.english)
      const tamil_regional_language = scoreOrDefault(edu.tamilOrElective || edu.regionalLanguage || tenth.regionalLanguage)
      const physics = scoreOrDefault(edu.physics)
      const chemistry = scoreOrDefault(edu.chemistry)
      const mathematics = scoreOrDefault(edu.mathematics || edu.businessMaths)
      const computer_science = scoreOrDefault(edu.computerScience || edu.computerApplications)
      const biology = scoreOrDefault(edu.biology || edu.botany || edu.zoology)
      const economics = scoreOrDefault(edu.economics)
      const accountancy = scoreOrDefault(edu.accountancy)
      const business_studies = scoreOrDefault(edu.businessStudies)
      const history = scoreOrDefault(edu.history)
      const commerce = scoreOrDefault(edu.commerce)

      const skillsList = user?.skills || []
      const hasSkill = (term) => skillsList.some(s => s.toLowerCase().includes(term.toLowerCase()))
      const communication = (hasSkill('communication') || hasSkill('speaking')) ? 5 : 3
      const problem_solving = (hasSkill('problem solving') || hasSkill('logic') || hasSkill('mathematics')) ? 5 : 3

      const subjectsList = [
        'english', 'physics', 'chemistry', 'mathematics', 'computer_science',
        'biology', 'tamil_regional_language', 'economics', 'accountancy',
        'business_studies', 'history', 'commerce'
      ]
      const subject_availability = {}
      for (const subj of subjectsList) {
        let hasSubj = false
        if (subj === 'mathematics') {
          hasSubj = edu.mathematics !== undefined || edu.businessMaths !== undefined
        } else if (subj === 'computer_science') {
          hasSubj = edu.computerScience !== undefined || edu.computerApplications !== undefined
        } else if (subj === 'biology') {
          hasSubj = edu.biology !== undefined || edu.botany !== undefined || edu.zoology !== undefined
        } else if (subj === 'tamil_regional_language') {
          hasSubj = edu.regionalLanguage !== undefined || edu.tamilOrElective !== undefined || tenth.regionalLanguage !== undefined
        } else if (subj === 'english') {
          hasSubj = edu.english !== undefined || tenth.english !== undefined
        } else if (subj === 'business_studies') {
          hasSubj = edu.businessStudies !== undefined
        } else {
          hasSubj = edu[subj] !== undefined
        }
        subject_availability[subj] = hasSubj ? 'STUDIED_NONZERO' : 'NOT_STUDIED'
      }

      let biology_original_subject = 'Biology'
      if ((edu.botany > 0 || edu.zoology > 0) && !edu.biology) {
        if (edu.botany > 0) {
          biology_original_subject = 'Botany'
        } else {
          biology_original_subject = 'Zoology'
        }
      }

      const eligibility_metadata = {
        biology_original_subject,
        biology_equivalence_status: (edu.botany > 0 || edu.zoology > 0) ? 'UNKNOWN' : 'KNOWN',
        subject_availability,
        mode: 'normal',
        final_dataset_status: 'CONFIRMED_TARGET'
      }

      const payload = {
        board: edu.board || tenth.board || 'CBSE',
        stream: edu.stream || 'Science',
        english,
        physics,
        chemistry,
        mathematics,
        computer_science,
        biology,
        tamil_regional_language,
        economics,
        accountancy,
        business_studies,
        history,
        commerce,
        problem_solving,
        communication,
        eligibility_metadata,
        assessmentId,
        scorePercentage: scoreData.percentage,
        assessmentScore: scoreData.score,
        subjectScores: scoreData.subjectScores || {}
      }

      // 4. Fetch predictions
      const predictionResponse = await getPrediction(payload)

      // 5. Store result to show score screen
      setScoreResult({
        score: scoreData.score ?? 0,
        totalQuestions: scoreData.totalQuestions || questionsList.length,
        percentage: scoreData.percentage ?? 0,
        answers: scoreData.answers || submittedAnswers,
        prediction: predictionResponse
      })
    } catch (err) {
      console.error("Assessment submission failed:", err);
      setSubmitError(err.response?.data?.message || err.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false)
    }
  }

  if (questionsLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <p className="text-slate-400">Loading assessment questions...</p>
      </div>
    );
  }

  if (questionsError || questionsList.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-20 px-4">
        <Card className="p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-white">Error Loading Questions</h2>
          <p className="text-sm text-slate-400">{questionsError || 'No questions available.'}</p>
        </Card>
      </div>
    );
  }

  // --- SCORE RESULT SCREEN ---
  if (scoreResult) {
    const pct = scoreResult.percentage || 0;
    const isHigh = pct >= 80;
    const isMedium = pct >= 60 && pct < 80;

    return (
      <div className="mx-auto max-w-4xl py-12 px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 sm:p-10 text-center shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
            <FiCheckCircle className="h-4 w-4" /> Assessment Submitted Successfully
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Your Aptitude Assessment Score
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-xl mx-auto">
            Great job! Your answers have been evaluated and your performance score is computed below.
          </p>

          {/* Central Score Circle */}
          <div className="mt-8 flex flex-col items-center justify-center">
            <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-cyan-500/40 bg-slate-950/90 shadow-2xl shadow-cyan-500/25">
              <div className="text-center">
                <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-indigo-500">
                  {pct}%
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                  Overall Score
                </span>
              </div>
            </div>

            <div className="mt-5">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                isHigh
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : isMedium
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                <FiAward className="h-4 w-4" />
                {isHigh ? '🌟 High Proficiency' : isMedium ? '👍 Solid Aptitude' : '📚 Foundation Readiness'}
              </span>
            </div>
          </div>

          {/* Metric Breakdown Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3 text-left">
            <Card hover={false} className="bg-slate-950/70 border-slate-800 p-4">
              <p className="text-xs text-slate-400 font-medium">Questions Correct</p>
              <p className="text-2xl font-bold text-white mt-1">
                {scoreResult.score} <span className="text-xs font-normal text-slate-400">/ {scoreResult.totalQuestions}</span>
              </p>
            </Card>

            <Card hover={false} className="bg-slate-950/70 border-slate-800 p-4">
              <p className="text-xs text-slate-400 font-medium">Accuracy Score</p>
              <p className="text-2xl font-bold text-cyan-400 mt-1">
                {pct}%
              </p>
            </Card>

            <Card hover={false} className="bg-slate-950/70 border-slate-800 p-4">
              <p className="text-xs text-slate-400 font-medium">Performance Level</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">
                {isHigh ? 'Advanced' : isMedium ? 'Intermediate' : 'Foundational'}
              </p>
            </Card>
          </div>

          {/* AI Synthesis Notice */}
          <div className="mt-8 rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-5 text-left">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-indigo-500/20 p-2 text-indigo-400 mt-0.5 shrink-0">
                <FiTarget className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Your AI Career Predictions are Ready</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  We've integrated your aptitude score of {pct}% along with your 12th stream preparation ({user?.education12th?.stream || 'Science'}) to predict your top 3 career pathways and matching degree options.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button to View Predictions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              onClick={() => {
                navigate('/career-result', {
                  state: {
                    prediction: scoreResult.prediction,
                    scoreData: {
                      score: scoreResult.score,
                      totalQuestions: scoreResult.totalQuestions,
                      percentage: scoreResult.percentage,
                    }
                  }
                })
              }}
              className="w-full sm:w-auto px-8 py-3.5 text-base font-semibold shadow-xl shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              View Career Predictions <FiArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- QUESTION ASSESSMENT WIZARD ---
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-white/10 bg-slate-900/70 px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Assessment</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Career aptitude evaluation</h2>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
              {current + 1} / {questionsList.length}
            </div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-800">
            <motion.div initial={false} animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600" />
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-white">{questionsList[current].question}</h3>
          <div className="mt-8 grid gap-3">
            {questionsList[current].options.map((option) => (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                className={`rounded-2xl border px-4 py-4 text-left text-sm transition cursor-pointer ${
                  answers[current] === option
                    ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {submitError || mlError ? (
            <div className="mt-6">
              <Toast message={submitError || mlError} tone="error" />
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              onClick={() => setCurrent((value) => Math.max(0, value - 1))}
              disabled={current === 0 || submitting}
              className="flex items-center gap-2 cursor-pointer"
            >
              <FiArrowLeft /> Previous
            </Button>
            {current < questionsList.length - 1 ? (
              <Button
                onClick={() => setCurrent((value) => Math.min(questionsList.length - 1, value + 1))}
                className="flex items-center gap-2 cursor-pointer"
              >
                Next <FiArrowRight />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                className="flex items-center gap-2 cursor-pointer"
                disabled={submitting || mlLoading}
              >
                {submitting || mlLoading ? 'Evaluating Score...' : <>Submit Assessment <FiCheckCircle /></>}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
