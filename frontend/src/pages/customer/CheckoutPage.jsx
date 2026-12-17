import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { formatInr, getErrorMessage } from '../../utils/formatters'

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve()
      return
    }
    const existing = document.querySelector('script[data-aurum-razorpay]')
    if (existing) {
      existing.addEventListener('load', resolve, { once: true })
      existing.addEventListener('error', () => reject(new Error('Razorpay script failed to load')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.dataset.aurumRazorpay = 'true'
    script.onload = resolve
    script.onerror = () => reject(new Error('Razorpay script failed to load'))
    document.head.appendChild(script)
  })
}

export default function CheckoutPage() {
  const { user } = useAuth()
  const { cart, refreshCart } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    shipName: user?.name || '',
    shipPhone: user?.phone || '',
    shipAddress: '',
    shipCity: '',
    shipPincode: '',
  })
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState([])

  useEffect(() => {
    let active = true
    axiosClient.get('/addresses')
      .then((res) => {
        if (active) setSavedAddresses(res.data)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const items = cart?.items || []

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const validateForm = () => {
    if (!form.shipName.trim()) return 'Recipient name is required.'
    if (!/^[0-9+\-\s]{10,15}$/.test(form.shipPhone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.'
    }
    if (form.shipAddress.trim().length < 5) return 'Please enter your complete street address.'
    if (!form.shipCity.trim()) return 'City is required.'
    if (!/^[0-9]{6}$/.test(form.shipPincode.trim())) return 'Pincode must be a 6-digit number.'
    return ''
  }

  const applyAddress = (event) => {
    const address = savedAddresses.find((item) => String(item.id) === event.target.value)
    if (!address) return
    setForm({
      shipName: address.recipientName,
      shipPhone: address.phone,
      shipAddress: address.addressLine,
      shipCity: address.city,
      shipPincode: address.pincode,
    })
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    setError('')
    setStatusMessage('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    try {
      await loadRazorpayScript()
    } catch (scriptError) {
      setError(getErrorMessage(scriptError, 'Razorpay Checkout script failed to load.'))
      return
    }
    if (typeof window.Razorpay !== 'function') {
      setError('Razorpay Checkout script failed to load. Please refresh the page and try again.')
      return
    }

    setSubmitting(true)
    try {
      const { data: checkoutData } = await axiosClient.post('/orders/checkout', {
        shipName: form.shipName.trim(),
        shipPhone: form.shipPhone.trim(),
        shipAddress: form.shipAddress.trim(),
        shipCity: form.shipCity.trim(),
        shipPincode: form.shipPincode.trim(),
      })

      const options = {
        key: checkoutData.razorpayKeyId,
        amount: checkoutData.amountPaise,
        currency: checkoutData.currency,
        name: 'Aurum Jewellery Store',
        description: `Order #${checkoutData.order.id}`,
        order_id: checkoutData.razorpayOrderId,
        prefill: {
          name: form.shipName.trim(),
          email: user?.email || '',
          contact: form.shipPhone.trim(),
        },
        theme: {
          color: '#5A1020',
        },
        handler: async (paymentResult) => {
          setStatusMessage('Verifying your payment securely...')
          try {
            const verifyRes = await axiosClient.post('/orders/verify-payment', {
              orderId: checkoutData.order.id,
              razorpayOrderId: paymentResult.razorpay_order_id,
              razorpayPaymentId: paymentResult.razorpay_payment_id,
              razorpaySignature: paymentResult.razorpay_signature,
            })
            await refreshCart()
            navigate(`/orders/${verifyRes.data.id}?confirmed=1`, { replace: true })
          } catch (verifyErr) {
            setError(getErrorMessage(verifyErr, 'Payment verification failed.'))
            setSubmitting(false)
          }
        },
        modal: {
          ondismiss: () => {
            setStatusMessage(
              `Payment window closed before completion (Order #${checkoutData.order.id}). You can retry or view status under Orders.`
            )
            setSubmitting(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', async (response) => {
        try {
          await axiosClient.post(`/orders/${checkoutData.order.id}/payment-failed`)
        } catch {
          // Best-effort status update
        }
        const reason = response?.error?.description || 'Payment failed. Please try another test method.'
        setError(reason)
        setSubmitting(false)
      })
      rzp.open()
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to start checkout.'))
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl text-maroon font-semibold">Nothing to Checkout</h1>
        <p className="text-sm text-neutral-600">Add an ornament to your cart before proceeding.</p>
        <Link
          to="/products"
          className="inline-block px-6 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold"
        >
          Browse Jewellery
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
          Secure Insured Delivery
        </p>
        <h1 className="font-display text-3xl text-maroon font-semibold">Checkout</h1>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-maroon">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <form
          onSubmit={handleCheckout}
          className="lg:col-span-2 bg-white rounded-2xl border border-amber-200 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-xl text-maroon font-semibold mb-2">
            Shipping Details
          </h2>

          {savedAddresses.length > 0 ? (
            <label className="block text-xs font-semibold text-neutral-700">
              Use a saved address
              <select
                defaultValue=""
                onChange={applyAddress}
                className="mt-1 w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm"
              >
                <option value="">Enter manually</option>
                {savedAddresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.label} - {address.addressLine}, {address.city}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ship-name" className="block text-xs font-semibold text-neutral-700 mb-1">
                Recipient Full Name
              </label>
              <input
                id="ship-name"
                name="shipName"
                type="text"
                value={form.shipName}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label htmlFor="ship-phone" className="block text-xs font-semibold text-neutral-700 mb-1">
                Mobile Number
              </label>
              <input
                id="ship-phone"
                name="shipPhone"
                type="tel"
                value={form.shipPhone}
                onChange={handleChange}
                placeholder="9876543210"
                required
                className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ship-address" className="block text-xs font-semibold text-neutral-700 mb-1">
              Street Address / Landmark
            </label>
            <textarea
              id="ship-address"
              name="shipAddress"
              rows={3}
              value={form.shipAddress}
              onChange={handleChange}
              placeholder="House/Flat no., Street, Locality"
              required
              className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ship-city" className="block text-xs font-semibold text-neutral-700 mb-1">
                City
              </label>
              <input
                id="ship-city"
                name="shipCity"
                type="text"
                value={form.shipCity}
                onChange={handleChange}
                placeholder="Bengaluru"
                required
                className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label htmlFor="ship-pincode" className="block text-xs font-semibold text-neutral-700 mb-1">
                Pincode (6 digits)
              </label>
              <input
                id="ship-pincode"
                name="shipPincode"
                type="text"
                value={form.shipPincode}
                onChange={handleChange}
                placeholder="560079"
                maxLength={6}
                required
                className="w-full rounded-lg border border-amber-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-maroon text-ivory font-semibold text-sm hover:bg-maroon/90 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Opening Razorpay Test Checkout...' : `Pay ${formatInr(cart.totalAmount)} with Razorpay`}
            </button>
            <p className="text-[11px] text-neutral-500 mt-2 text-center">
              Test mode: use UPI <code>success@razorpay</code> or Visa test card.
            </p>
          </div>
        </form>

        <aside className="bg-white rounded-2xl border border-amber-200 p-6 space-y-4">
          <h2 className="font-display text-xl text-maroon font-semibold">Bag Summary</h2>
          <div className="divide-y divide-amber-100 max-h-80 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-neutral-900 truncate">{item.productName}</p>
                  <p className="text-xs text-neutral-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-maroon shrink-0">
                  {formatInr(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-amber-200 flex justify-between items-baseline">
            <span className="font-semibold text-neutral-800">Total</span>
            <span className="text-xl font-semibold text-maroon">{formatInr(cart.totalAmount)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
