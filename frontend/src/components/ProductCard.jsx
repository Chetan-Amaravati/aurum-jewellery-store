import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatInr, getErrorMessage, resolveAssetUrl } from '../utils/formatters'

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth()
  const { addToCart, toggleWishlist, isWishlisted } = useCart()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')

  const primaryImage = resolveAssetUrl(product.images?.[0])
  const outOfStock = (product.stock ?? 0) <= 0
  const saved = isWishlisted(product.id)

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setBusy(true)
    setFeedback('')
    try {
      await addToCart(product.id, 1)
      setFeedback('Added to cart')
      setTimeout(() => setFeedback(''), 2000)
    } catch (err) {
      setFeedback(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      await toggleWishlist(product.id)
    } catch (err) {
      setFeedback(getErrorMessage(err))
    }
  }

  return (
    <article className="group bg-white rounded-2xl border border-amber-200/80 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col">
      <div className="relative aspect-[4/3] bg-ivory overflow-hidden">
        <Link to={`/products/${product.id}`} className="block w-full h-full">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
              No image
            </div>
          )}
        </Link>

        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-medium text-maroon border border-amber-200">
          {product.categoryName}
        </span>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            saved
              ? 'bg-maroon text-ivory border-maroon'
              : 'bg-white/90 text-maroon border-amber-200 hover:bg-amber-50'
          }`}
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-gold font-semibold uppercase tracking-wider mb-1">
          <span>{product.purity}</span>
          <span>{product.weightGrams}g</span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="font-display text-lg text-neutral-900 font-semibold leading-snug hover:text-maroon transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-neutral-600 mt-1 line-clamp-2 flex-1">{product.description}</p>

        <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between gap-2">
          <div>
            <p className="text-base font-semibold text-maroon">{formatInr(product.price)}</p>
            <p className={`text-[11px] ${outOfStock ? 'text-red-600 font-medium' : 'text-neutral-500'}`}>
              {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
            </p>
          </div>

          <button
            type="button"
            disabled={outOfStock || busy}
            onClick={handleAddToCart}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-maroon text-ivory hover:bg-maroon/90 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {outOfStock ? 'Sold Out' : busy ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>

        {feedback && <p className="text-xs text-maroon mt-2 font-medium">{feedback}</p>}
      </div>
    </article>
  )
}
