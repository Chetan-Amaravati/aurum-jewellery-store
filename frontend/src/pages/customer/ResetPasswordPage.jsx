import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { getErrorMessage } from '../../utils/formatters'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const submitReset = async (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 10) {
      setError('Password must be at least 10 characters.')
      return
    }
    try {
      await axiosClient.post('/auth/reset-password', { token: params.get('token') || '', password })
      setDone(true)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset password.'))
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-2xl border border-amber-200 bg-white p-8">
        <h1 className="font-display text-3xl text-maroon">Choose a new password</h1>
        {done ? (
          <p className="mt-5 text-sm text-neutral-700">Password updated. <Link className="font-semibold text-maroon" to="/login">Sign in</Link>.</p>
        ) : (
          <form onSubmit={submitReset} className="mt-6 space-y-4">
            {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <label htmlFor="reset-password" className="block text-xs font-semibold text-neutral-700">New password</label>
            <input id="reset-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm" />
            <button className="w-full rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Update password</button>
          </form>
        )}
      </div>
    </div>
  )
}
