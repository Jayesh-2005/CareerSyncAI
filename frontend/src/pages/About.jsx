import SectionTitle from '../components/UI/SectionTitle'
import Card from '../components/UI/Card'
import { FiCompass, FiCpu, FiZap } from 'react-icons/fi'

const pillars = [
  { icon: FiCpu, title: 'Smart Recommendations', text: 'The platform blends your academic profile with adaptive AI models to surface better next steps.' },
  { icon: FiCompass, title: 'Clear Direction', text: 'Every assessment result becomes a visual roadmap that helps you focus your learning.' },
  { icon: FiZap, title: 'Confident Growth', text: 'The experience is designed to feel supportive, polished, and motivating at every stage.' },
]

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle eyebrow="About CareerSyncAI" title="Built to make career planning feel clear and human" description="We combine modern UX design with AI guidance so students can make confident decisions." />
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {pillars.map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <div className="mb-4 inline-flex rounded-2xl bg-cyan-500/10 p-3 text-cyan-400"><Icon className="h-5 w-5" /></div>
            <h3 className="mb-2 text-xl font-semibold text-white">{title}</h3>
            <p className="text-sm leading-6 text-slate-400">{text}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
