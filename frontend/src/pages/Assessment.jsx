import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight, FiCheckCircle } from 'react-icons/fi'
import Button from '../components/UI/Button'
import Card from '../components/UI/Card'
import Toast from '../components/UI/Toast'
import { useAssessment } from '../hooks/useAssessment'
import { useAppContext } from '../context/AppContext'
import api from '../services/api'

export default function Assessment() {
  const { user } = useAppContext()
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [questionsList, setQuestionsList] = useState([])
  const [assessmentId, setAssessmentId] = useState(null)
  const [questionsLoading, setQuestionsLoading] = useState(true)
  const [questionsError, setQuestionsError] = useState('')
  const { submitAssessment, loading, error } = useAssessment()
  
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

    try {
      // 1. Save answers to database
      const submittedAnswers = questionsList.map((q, idx) => ({
        questionId: q.id,
        selectedOption: answers[idx]
      }));
      await api.put(`/api/assessment/${assessmentId}/answers`, { answers: submittedAnswers });

      // 2. Submit assessment to calculate scores
      await api.post(`/api/assessment/${assessmentId}/submit`);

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
        // Model expects q1-q15, pass neutral baseline value 3
        q1: 3, q2: 3, q3: 3, q4: 3, q5: 3,
        q6: 3, q7: 3, q8: 3, q9: 3, q10: 3,
        q11: 3, q12: 3, q13: 3, q14: 3, q15: 3,
        eligibility_metadata,
        assessmentId
      }

      await submitAssessment(payload)
    } catch (err) {
      console.error("Assessment submission failed:", err);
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-white/10 bg-slate-900/70 px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Assessment</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Career aptitude evaluation</h2>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">{current + 1}/{questionsList.length}</div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-800">
            <motion.div initial={false} animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600" />
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-white">{questionsList[current].question}</h3>
          <div className="mt-8 grid gap-3">
            {questionsList[current].options.map((option) => (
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
            {current < questionsList.length - 1 ? (
              <Button onClick={() => setCurrent((value) => Math.min(questionsList.length - 1, value + 1))} className="flex items-center gap-2">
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
