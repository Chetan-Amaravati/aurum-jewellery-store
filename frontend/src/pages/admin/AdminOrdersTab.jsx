import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage } from '../../utils/formatters'

const NEXT_STATUS_OPTIONS = {
  PLACED: ['CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

export default function AdminOrdersTab({ onOrdersChanged }) {
  const [orders, setOrders] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await axiosClient.get('/admin/orders', {
        params: statusFilter ? { status: statusFilter } : {},
      })
      setOrders(res.data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load orders.'))
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId)
    setError('')
    try {
      await axiosClient.put(`/admin/orders/${orderId}/status`, { status: nextStatus })
      await loadOrders()
      onOrdersChanged?.()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update order status.'))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="admin-order-filter" className="text-xs font-semibold text-neutral-700">
            Filter Status:
          </label>
          <select
            id="admin-order-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All Orders</option>
            <option value="PLACED">PLACED</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>

        <p className="text-xs text-neutral-500">Showing {orders.length} order(s)</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-amber-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory text-xs uppercase tracking-wider text-neutral-600 border-b border-amber-200">
            <tr>
              <th className="py-3 px-4">Order</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Status &amp; Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  No orders match this filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const transitions = NEXT_STATUS_OPTIONS[order.status] || []
                return (
                  <tr key={order.id} className="align-top">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-maroon">#{order.id}</p>
                      <p className="text-xs text-neutral-500">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-neutral-900">{order.customerName}</p>
                      <p className="text-xs text-neutral-500">{order.customerEmail}</p>
                      <p className="text-xs text-neutral-500">
                        {order.shipCity} - {order.shipPincode}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-700 space-y-0.5">
                      {order.items.map((item) => (
                        <div key={item.id}>
                          {item.productName} × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="py-3 px-4 font-semibold text-maroon">
                      {formatInr(order.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          order.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.paymentStatus === 'FAILED'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 space-y-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-ivory border border-amber-200 text-xs font-semibold text-maroon">
                        {order.status}
                      </span>
                      {transitions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {transitions.map((next) => (
                            <button
                              key={next}
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleStatusChange(order.id, next)}
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                next === 'CANCELLED'
                                  ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                  : 'bg-maroon text-ivory hover:bg-maroon/90'
                              }`}
                            >
                              Mark {next}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
