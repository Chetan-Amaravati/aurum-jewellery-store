import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage, resolveAssetUrl } from '../../utils/formatters'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isConfirmed = searchParams.get('confirmed') === '1'

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axiosClient
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Could not load order details.')))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-12 text-sm text-neutral-600">Loading order...</div>
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl text-maroon font-semibold">Order Not Found</h1>
        <p className="text-sm text-neutral-600">{error}</p>
        <Link to="/orders" className="inline-block px-5 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold">
          Back to Orders
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {isConfirmed && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-900">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-emerald-700 mb-1">
            Payment Verified
          </p>
          <h1 className="font-display text-2xl font-semibold">
            Thank you! Order #{order.id} is confirmed.
          </h1>
          <p className="text-sm mt-1">
            Our master jewellers are preparing your pieces for insured dispatch.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-amber-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-100 pb-4">
          <div>
            <h2 className="font-display text-2xl text-maroon font-semibold">Order #{order.id}</h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="flex gap-2 text-xs font-semibold">
            <span className="px-3 py-1 rounded-full bg-ivory border border-amber-200 text-maroon">
              Status: {order.status}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-ivory rounded-xl p-4 space-y-1">
            <p className="text-xs uppercase tracking-wider text-gold font-semibold mb-2">
              Shipping Address
            </p>
            <p className="font-semibold text-neutral-900">{order.shipName}</p>
            <p className="text-neutral-700">{order.shipAddress}</p>
            <p className="text-neutral-700">
              {order.shipCity} - {order.shipPincode}
            </p>
            <p className="text-neutral-600">Phone: {order.shipPhone}</p>
          </div>

          <div className="bg-ivory rounded-xl p-4 space-y-1">
            <p className="text-xs uppercase tracking-wider text-gold font-semibold mb-2">
              Payment Reference
            </p>
            <p className="text-neutral-700">
              Razorpay Order: <span className="font-mono text-xs">{order.razorpayOrderId || '—'}</span>
            </p>
            <p className="text-neutral-700">
              Razorpay Payment: <span className="font-mono text-xs">{order.razorpayPaymentId || '—'}</span>
            </p>
            <p className="text-neutral-900 font-semibold pt-2">
              Total Paid: {formatInr(order.totalAmount)}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-gold font-semibold">
            Purchased Ornaments (Snapshot at Order Time)
          </h3>
          <div className="divide-y divide-amber-100 border border-amber-100 rounded-xl">
            {order.items.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {item.imageUrl && (
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={item.productName}
                      className="w-14 h-14 rounded-lg object-cover border border-amber-100 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-900 truncate">{item.productName}</p>
                    <p className="text-xs text-neutral-500">
                      {formatInr(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-maroon shrink-0">
                  {formatInr(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <Link to="/orders" className="text-sm font-semibold text-maroon hover:underline">
            ← All Orders
          </Link>
          <Link
            to="/products"
            className="px-5 py-2 rounded-lg bg-maroon text-ivory text-sm font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
