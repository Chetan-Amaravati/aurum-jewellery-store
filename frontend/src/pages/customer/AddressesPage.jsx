import { useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { getErrorMessage } from '../../utils/formatters'

const EMPTY = { label: 'Home', recipientName: '', phone: '', addressLine: '', city: '', state: '', pincode: '', defaultAddress: false }

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const load = async () => {
    const res = await axiosClient.get('/addresses')
    setAddresses(res.data)
  }

  useEffect(() => { load().catch((err) => setError(getErrorMessage(err, 'Could not load addresses'))) }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await axiosClient.post('/addresses', form)
      setForm(EMPTY)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save address'))
    }
  }

  const remove = async (id) => {
    await axiosClient.delete(`/addresses/${id}`)
    await load()
  }

  const setDefault = async (id) => {
    await axiosClient.put(`/addresses/${id}/default`)
    await load()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 grid gap-8 lg:grid-cols-2">
      <section>
        <h1 className="font-display text-3xl text-maroon">Saved addresses</h1>
        {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <div className="mt-5 space-y-3">
          {addresses.map((address) => (
            <article key={address.id} className="rounded-xl border border-amber-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-maroon">{address.label}{address.defaultAddress ? ' · Default' : ''}</p>
                  <p className="mt-1 text-sm">{address.recipientName} · {address.phone}</p>
                  <p className="text-sm text-neutral-600">{address.addressLine}, {address.city}, {address.state} {address.pincode}</p>
                </div>
                <button onClick={() => remove(address.id)} className="text-xs text-red-700">Delete</button>
              </div>
              {!address.defaultAddress ? <button onClick={() => setDefault(address.id)} className="mt-3 text-xs font-semibold text-maroon">Set as default</button> : null}
            </article>
          ))}
        </div>
      </section>
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-amber-200 bg-white p-5">
        <h2 className="font-display text-xl text-maroon">Add address</h2>
        {[
          ['label', 'Label'], ['recipientName', 'Recipient name'], ['phone', 'Phone'],
          ['addressLine', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'],
        ].map(([key, label]) => (
          <label key={key} className="block text-xs font-semibold text-neutral-700">
            {label}
            <input required value={form[key]} onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 text-sm" />
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.defaultAddress} onChange={(e) => setForm((current) => ({ ...current, defaultAddress: e.target.checked }))} /> Default address</label>
        <button className="w-full rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Save address</button>
      </form>
    </div>
  )
}
