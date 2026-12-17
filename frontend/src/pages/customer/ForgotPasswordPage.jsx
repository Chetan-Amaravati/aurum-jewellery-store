import { useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { getErrorMessage } from '../../utils/formatters'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await axiosClient.post('/auth/forgot-password', { email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not request a password reset.'))
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-2xl border border-amber-200 bg-white p-8">
        <h1 className="font-display text-3xl text-maroon">Reset your password</h1>
        {sent ? (
          <p className="mt-5 text-sm text-neutral-700">If an account exists for that email, reset instructions have been sent.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <label htmlFor="forgot-email" className="block text-xs font-semibold text-neutral-700">Email address</label>
            <input id="forgot-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm" />
            <button className="w-full rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Send reset link</button>
          </form>
        )}
        <Link to="/login" className="mt-5 block text-center text-sm font-semibold text-maroon hover:underline">Back to sign in</Link>
      </div>
    </div>
  )
}
