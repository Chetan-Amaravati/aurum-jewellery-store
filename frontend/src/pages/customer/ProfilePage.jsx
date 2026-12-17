import { useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { useAuth } from '../../context/AuthContext'
import { useFeedback } from '../../context/FeedbackContext'
import { getErrorMessage } from '../../utils/formatters'

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { notify } = useFeedback()
  const [form, setForm] = useState({ name: '', phone: '' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '' })
  }, [user])

  const saveProfile = async (event) => {
    event.preventDefault()
    try {
      await updateProfile(form)
      notify('Profile updated.')
    } catch (err) {
      notify(getErrorMessage(err, 'Could not update profile.'), 'error')
    }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    try {
      await axiosClient.post('/auth/change-password', passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      notify('Password changed.')
    } catch (err) {
      notify(getErrorMessage(err, 'Could not change password.'), 'error')
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 grid gap-6 md:grid-cols-2">
      <form onSubmit={saveProfile} className="rounded-2xl border border-amber-200 bg-white p-6 space-y-4">
        <h1 className="font-display text-2xl text-maroon">Profile</h1>
        <label className="block text-xs font-semibold">Name<input required value={form.name} onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2" /></label>
        <label className="block text-xs font-semibold">Phone<input value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2" /></label>
        <button className="w-full rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Save profile</button>
      </form>
      <form onSubmit={submitPassword} className="rounded-2xl border border-amber-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-2xl text-maroon">Change password</h2>
        <label className="block text-xs font-semibold">Current password<input type="password" required value={passwords.currentPassword} onChange={(e) => setPasswords((c) => ({ ...c, currentPassword: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2" /></label>
        <label className="block text-xs font-semibold">New password<input type="password" required minLength={10} value={passwords.newPassword} onChange={(e) => setPasswords((c) => ({ ...c, newPassword: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2" /></label>
        <button className="w-full rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Change password</button>
      </form>
    </div>
  )
}
