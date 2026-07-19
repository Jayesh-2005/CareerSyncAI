import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi'

export default function Contact() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Contact</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Let’s talk about your next career milestone.</h2>
          <div className="mt-6 space-y-4 text-sm text-slate-400">
            <p className="flex items-center gap-3"><FiMail className="text-cyan-400" /> support@careersyncai.com</p>
            <p className="flex items-center gap-3"><FiPhone className="text-cyan-400" /> +91 98765 43210</p>
            <p className="flex items-center gap-3"><FiMapPin className="text-cyan-400" /> Erode, Tamil Nadu, India</p>
          </div>
        </Card>
        <Card>
          <form className="space-y-4">
            <input className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none" placeholder="Your name" />
            <input className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none" placeholder="Email address" />
            <textarea className="min-h-[140px] w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none" placeholder="Tell us what you need help with" />
            <Button type="button">Send Message</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
