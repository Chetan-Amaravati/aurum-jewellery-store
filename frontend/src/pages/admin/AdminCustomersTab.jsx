import { useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage } from '../../utils/formatters'

export default function AdminCustomersTab() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axiosClient
      .get('/admin/customers')
      .then((res) => setCustomers(res.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Could not load customers.')))
      .finally(() => setLoading(false))
  }, [])

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-amber-200 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-ivory text-xs uppercase tracking-wider text-neutral-600 border-b border-amber-200">
          <tr>
            <th className="py-3 px-4">Customer</th>
            <th className="py-3 px-4">Email</th>
            <th className="py-3 px-4">Phone</th>
            <th className="py-3 px-4">Joined</th>
            <th className="py-3 px-4">Orders</th>
            <th className="py-3 px-4 text-right">Total Spent</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-amber-100">
          {loading ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-neutral-500">
                Loading customers...
              </td>
            </tr>
          ) : customers.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-neutral-500">
                No registered customers yet.
              </td>
            </tr>
          ) : (
            customers.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-semibold text-maroon">{c.name}</td>
                <td className="py-3 px-4 text-neutral-700">{c.email}</td>
                <td className="py-3 px-4 text-neutral-600">{c.phone || '—'}</td>
                <td className="py-3 px-4 text-xs text-neutral-500">
                  {new Date(c.createdAt).toLocaleDateString('en-IN')}
                </td>
                <td className="py-3 px-4 font-medium">{c.orderCount}</td>
                <td className="py-3 px-4 text-right font-semibold text-maroon">
                  {formatInr(c.totalSpent)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
