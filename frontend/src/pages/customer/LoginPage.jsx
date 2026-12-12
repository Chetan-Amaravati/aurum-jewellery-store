import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/formatters'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setSubmitting(true)
    try {
      const user = await login({ email: email.trim(), password })
      if (user.role === 'ADMIN' && redirectTo === '/') {
        navigate('/admin', { replace: true })
      } else {
        navigate(redirectTo, { replace: true })
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-amber-200 p-8 shadow-xs">
        <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
          Welcome Back
        </p>
        <h1 className="font-display text-3xl text-maroon font-semibold mb-6">
          Sign in to Aurum
        </h1>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-neutral-700 mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@aurum.com"
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-neutral-700 mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-maroon text-ivory font-semibold text-sm hover:bg-maroon/90 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-amber-100 text-xs text-neutral-600 space-y-1.5">
          <p className="font-semibold text-neutral-700">Demo Credentials:</p>
          <p>Customer: customer@aurum.com / Customer@123</p>
          <p>Admin: admin@aurum.com / Admin@123</p>
        </div>

        <p className="mt-5 text-sm text-center text-neutral-600">
          New to Aurum?{' '}
          <Link to="/register" className="text-maroon font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
