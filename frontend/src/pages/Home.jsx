import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FiBookOpen, FiCpu, FiMessageCircle, FiTarget, FiUsers } from 'react-icons/fi'
import Hero from '../components/Hero/Hero'
import FeatureCard from '../components/Cards/FeatureCard'
import SectionTitle from '../components/UI/SectionTitle'
import StatCard from '../components/Cards/StatCard'
import Card from '../components/UI/Card'

const features = [
  { icon: FiCpu, title: 'AI Career Matching', description: 'Use machine-guided insights to uncover careers aligned with your profile and preferences.' },
  { icon: FiBookOpen, title: 'Personalized Roadmaps', description: 'Break your future into manageable milestones for learning, certification, and growth.' },
  { icon: FiTarget, title: 'Goal-Oriented Planning', description: 'Measure progress and receive recommendations that keep your plans realistic and motivating.' },
  { icon: FiUsers, title: 'Mentor-Like Guidance', description: 'Explore pathways suited to your strengths, industry trends, and personality traits.' },
]

const testimonials = [
  { name: 'Aarav', role: 'Class 12 Student', quote: 'The assessment felt like a real advisor helping me choose between engineering and design.' },
  { name: 'Meera', role: 'Parent', quote: 'The recommendations gave us confidence about career planning without overwhelming us.' },
]

export default function Home() {
  const [stats, setStats] = useState(null)
  const [domains, setDomains] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await fetch('http://localhost:5000/api/public/stats')
        const statsData = await statsRes.json()
        
        const careersRes = await fetch('http://localhost:5000/api/public/featured-careers?limit=6')
        const careersData = await careersRes.json()
        
        if (statsData.success) {
          setStats(statsData.data)
        }
        
        if (careersData.success) {
          setDomains(careersData.data.categories)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        // Set default values on error
        setStats({
          students: 12000,
          careerPathways: 180,
          accuracy: 94,
          predictions: 45000,
        })
        setDomains(['Software Engineering', 'Design & UX', 'Healthcare', 'Business Strategy', 'Media & Content', 'Research'])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k+'
    }
    return num + '+'
  }

  return (
    <div className="bg-slate-950">
      <Hero />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Why it works" title="Build clarity around your future" description="An elegant blend of psychology-inspired guidance, AI insight, and modern learning strategy." />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-4">
          <StatCard 
            label="Students guided" 
            value={loading ? '...' : formatNumber(stats?.students || 12000)} 
            detail="Active learners" 
          />
          <StatCard 
            label="Career pathways" 
            value={loading ? '...' : (stats?.careerPathways || 180) + '+'} 
            detail="Domains mapped" 
          />
          <StatCard 
            label="Accuracy" 
            value={loading ? '...' : (stats?.accuracy || 94) + '%'} 
            detail="Prediction confidence" 
          />
          <StatCard 
            label="Predictions made" 
            value={loading ? '...' : formatNumber(stats?.predictions || 45000)} 
            detail="Career analyses" 
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Popular domains" title="Pathways spanning tomorrow's industries" description="Explore guidance designed for a wide range of academic interests and ambitions." />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain) => (
            <motion.div key={domain} whileHover={{ y: -3 }} className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 text-slate-300">
              {domain}
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Student voices" title="Loved by students and families" description="A calm, confidence-building experience for people navigating big decisions." />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {testimonials.map((item) => (
            <Card key={item.name}>
              <div className="flex items-center gap-2 text-cyan-400"><FiMessageCircle /></div>
              <p className="mt-4 text-slate-300">"{item.quote}"</p>
              <div className="mt-6">
                <p className="font-semibold text-white">{item.name}</p>
                <p className="text-sm text-slate-400">{item.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
