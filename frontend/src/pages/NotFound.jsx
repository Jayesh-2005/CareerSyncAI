import { Link } from 'react-router-dom'
import Button from '../components/UI/Button'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">404</p>
        <h2 className="mt-3 text-4xl font-semibold text-white">The page you are looking for is missing.</h2>
        <p className="mt-4 text-lg text-slate-400">Return home to keep exploring your future with CareerSyncAI.</p>
        <Link to="/">
          <Button className="mt-8">Back to Home</Button>
        </Link>
      </div>
    </div>
  )
}
