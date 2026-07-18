import Card from '../components/UI/Card'

const stages = [
  { title: 'Foundation', description: 'Build strong fundamentals in math, communication, and logical reasoning.', focus: 'Core skills and confidence' },
  { title: 'Beginner', description: 'Explore introductory projects and basic tools relevant to your chosen pathway.', focus: 'Hands-on exposure' },
  { title: 'Intermediate', description: 'Move into deeper practical work and begin building an impressive portfolio.', focus: 'Projects and evidence' },
  { title: 'Advanced', description: 'Develop expertise through specialization, mentorship, and high-value skill blocks.', focus: 'Competitive edge' },
  { title: 'Job Ready', description: 'Prepare for interviews, internships, and a polished professional presentation.', focus: 'Career entry' },
]

export default function Roadmap() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Roadmap</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">A step-by-step plan to move from curiosity to confidence</h2>
      </div>
      <div className="space-y-4">
        {stages.map((stage) => (
          <Card key={stage.title} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-white">{stage.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{stage.description}</p>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">{stage.focus}</div>
          </Card>
        ))}
      </div>
    </div>
  )
}
