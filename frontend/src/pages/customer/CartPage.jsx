import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatInr, getErrorMessage, resolveAssetUrl } from '../../utils/formatters'

export default function CartPage() {
  const { cart, cartLoading, updateCartQuantity, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const items = cart?.items || []

  const handleQtyChange = async (item, nextQty) => {
    if (nextQty < 1 || nextQty > item.stock) return
    setError('')
    setBusyId(item.id)
    try {
      await updateCartQuantity(item.id, nextQty)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleRemove = async (itemId) => {
    setError('')
    setBusyId(itemId)
    try {
      await removeFromCart(itemId)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleClear = async () => {
    setError('')
    try {
      await clearCart()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (cartLoading && items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-sm text-neutral-600">
        Loading your jewellery bag...
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
            Review Selection
          </p>
          <h1 className="font-display text-3xl text-maroon font-semibold">Shopping Cart</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-semibold text-neutral-600 hover:text-red-700 cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-12 text-center space-y-3">
          <h2 className="font-display text-2xl text-maroon font-semibold">Your bag is empty</h2>
          <p className="text-sm text-neutral-600">
            Discover hallmarked gold, silver, and certified diamond pieces crafted for every occasion.
          </p>
          <Link
            to="/products"
            className="inline-block mt-2 px-6 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold"
          >
            Shop Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="w-24 h-24 rounded-xl overflow-hidden bg-ivory border border-amber-100 shrink-0"
                >
                  {item.imageUrl ? (
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-gold font-semibold">
                    {item.purity} • {item.weightGrams}g
                  </p>
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-display text-lg text-maroon font-semibold hover:underline block truncate"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-sm text-neutral-700 mt-1">{formatInr(item.unitPrice)} each</p>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-amber-200">
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity <= 1}
                      onClick={() => handleQtyChange(item, item.quantity - 1)}
                      className="px-3 py-1 text-sm font-semibold text-maroon disabled:opacity-40 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity >= item.stock}
                      onClick={() => handleQtyChange(item, item.quantity + 1)}
                      className="px-3 py-1 text-sm font-semibold text-maroon disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-maroon">{formatInr(item.lineTotal)}</p>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleRemove(item.id)}
                      className="text-xs text-red-600 hover:underline mt-0.5 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="bg-white rounded-2xl border border-amber-200 p-6 space-y-4">
            <h2 className="font-display text-xl text-maroon font-semibold">Order Summary</h2>
            <div className="space-y-2 text-sm border-y border-amber-100 py-4">
              <div className="flex justify-between text-neutral-600">
                <span>Items ({cart.totalItems})</span>
                <span>{formatInr(cart.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Insured Jewellery Delivery</span>
                <span className="text-emerald-700 font-medium">Complimentary</span>
              </div>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-neutral-800">Total Payable</span>
              <span className="text-xl font-semibold text-maroon">{formatInr(cart.totalAmount)}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 rounded-xl bg-maroon text-ivory font-semibold text-sm hover:bg-maroon/90 cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}
