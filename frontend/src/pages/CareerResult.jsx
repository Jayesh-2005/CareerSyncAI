import { useLocation } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import { FiAward, FiBookOpen, FiBriefcase, FiDownload, FiTrendingUp } from 'react-icons/fi'

export default function CareerResult() {
  const location = useLocation()
  const prediction = location.state?.prediction
  const topPrediction = prediction?.prediction?.[0] || null
  const strengths = ['Analytical thinking', 'Communication', 'Design intuition']
  const weaknesses = ['Time management', 'Public speaking confidence']
  const skills = prediction?.topRecommendations?.slice(0, 3).map((item) => item.career) || ['Python', 'Data visualization', 'Product thinking']
  const certifications = ['Google Data Analytics', 'AWS Cloud Practitioner']
  const colleges = ['IIT Delhi', 'NIT Trichy', 'BITS Pilani']

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Prediction</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">{topPrediction?.course || 'Career Match'}</h2>
            </div>
            <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">Confidence {topPrediction?.probability || 0}%</div>
          </div>
          <p className="text-slate-400">Your profile aligns strongly with roles that blend problem-solving, logic, and communication.</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-cyan-400"><FiAward /> Strengths</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {strengths.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-amber-400"><FiBriefcase /> Growth areas</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {weaknesses.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </div>
          </div>
          <Button className="flex items-center gap-2">
            <FiDownload /> Download Report
          </Button>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-2 text-cyan-400"><FiBookOpen /> Suggested skills</div>
            <div className="mt-4 flex flex-wrap gap-3">
              {skills.map((skill) => <span key={skill} className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">{skill}</span>)}
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-cyan-400"><FiTrendingUp /> Suggested certifications</div>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {certifications.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-cyan-400"><FiBriefcase /> Top colleges</div>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {colleges.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
