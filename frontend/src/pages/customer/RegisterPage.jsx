import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/formatters'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (form.password.length < 10) {
      setError('Password must be at least 10 characters long.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete registration.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-amber-200 p-8 shadow-xs">
        <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
          Join Aurum
        </p>
        <h1 className="font-display text-3xl text-maroon font-semibold mb-6">
          Create Your Account
        </h1>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-neutral-700 mb-1">
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ananya Rao"
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-neutral-700 mb-1">
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ananya@example.com"
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-neutral-700 mb-1">
              Phone Number
            </label>
            <input
              id="reg-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-neutral-700 mb-1">
              Password (min 10 characters)
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              minLength={6}
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-maroon text-ivory font-semibold text-sm hover:bg-maroon/90 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-sm text-center text-neutral-600">
          Already have an account?{' '}
          <Link to="/login" className="text-maroon font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
