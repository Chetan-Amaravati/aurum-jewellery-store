import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">404</p>
      <h1 className="mt-3 font-display text-4xl text-maroon">Page not found</h1>
      <p className="mt-4 text-neutral-600">The page you requested may have moved or no longer exists.</p>
      <Link to="/" className="inline-block mt-7 rounded-lg bg-maroon px-6 py-3 font-semibold text-ivory">
        Browse the store
      </Link>
    </section>
  )
}
