import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage } from '../../utils/formatters'

const STATUS_BADGES = {
  PLACED: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  SHIPPED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-900',
  CANCELLED: 'bg-red-100 text-red-800',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axiosClient
      .get('/orders')
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Could not load order history.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
          Purchase History
        </p>
        <h1 className="font-display text-3xl text-maroon font-semibold">My Orders</h1>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-amber-100 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-12 text-center space-y-3">
          <h2 className="font-display text-2xl text-maroon font-semibold">No orders yet</h2>
          <p className="text-sm text-neutral-600">
            Your confirmed jewellery orders and payment receipts will appear here.
          </p>
          <Link
            to="/products"
            className="inline-block mt-2 px-6 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold"
          >
            Browse Collections
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-100">
                <div>
                  <p className="font-display text-lg text-maroon font-semibold">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-neutral-500">
                    Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      STATUS_BADGES[order.status] || 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      order.paymentStatus === 'PAID'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : order.paymentStatus === 'FAILED'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    Payment: {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-neutral-700">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-medium">{formatInr(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-amber-100">
                <p className="text-sm font-semibold text-maroon">
                  Total: {formatInr(order.totalAmount)}
                </p>
                <Link
                  to={`/orders/${order.id}`}
                  className="text-xs font-semibold text-maroon hover:underline"
                >
                  View Order Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
