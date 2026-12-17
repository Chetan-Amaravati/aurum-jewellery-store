import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { formatInr, getErrorMessage, resolveAssetUrl } from '../../utils/formatters'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { addToCart, toggleWishlist, isWishlisted } = useCart()

  const [product, setProduct] = useState(null)
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMsg, setActionMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [reviews, setReviews] = useState([])
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [reviewMessage, setReviewMessage] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setSelectedImageIdx(0)
    setQuantity(1)
    setActionMsg('')

    axiosClient
      .get(`/products/${id}`)
      .then((res) => {
        if (active) setProduct(res.data)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Product could not be loaded.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    axiosClient.get(`/products/${id}/reviews`)
      .then((res) => { if (active) setReviews(res.data) })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [id])

  const submitReview = async (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } })
      return
    }
    try {
      await axiosClient.post(`/products/${id}/reviews`, review)
      setReview({ rating: 5, comment: '' })
      setReviewMessage('Review submitted for approval.')
    } catch (err) {
      setReviewMessage(getErrorMessage(err, 'Could not submit review'))
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl bg-amber-100/50 animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 bg-amber-100/60 rounded animate-pulse" />
          <div className="h-6 w-1/3 bg-amber-100/60 rounded animate-pulse" />
          <div className="h-28 bg-amber-100/40 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl text-maroon font-semibold">Ornament Not Found</h1>
        <p className="text-sm text-neutral-600">{error || 'This piece may no longer be active.'}</p>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold">
          Back to Catalogue
        </Link>
      </div>
    )
  }

  const images = product.images?.length ? product.images : []
  const mainImage = resolveAssetUrl(images[selectedImageIdx])
  const outOfStock = (product.stock ?? 0) <= 0
  const saved = isWishlisted(product.id)

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setBusy(true)
    setActionMsg('')
    try {
      await addToCart(product.id, quantity)
      setActionMsg('Added to your shopping cart.')
    } catch (err) {
      setActionMsg(getErrorMessage(err))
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
      const added = await toggleWishlist(product.id)
      setActionMsg(added ? 'Saved to your wishlist.' : 'Removed from wishlist.')
    } catch (err) {
      setActionMsg(getErrorMessage(err))
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="text-xs text-neutral-500 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-maroon">Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.categorySlug}`} className="hover:text-maroon">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-maroon font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Multi-Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-amber-200">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                No preview image
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                    idx === selectedImageIdx
                      ? 'border-maroon ring-2 ring-gold/40'
                      : 'border-amber-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveAssetUrl(img)}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Controls */}
        <div className="bg-white rounded-2xl border border-amber-200 p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-ivory text-maroon border border-amber-200 text-xs font-semibold uppercase tracking-wider mb-3">
              {product.categoryName}
            </span>
            <h1 className="font-display text-3xl text-maroon font-semibold leading-snug">
              {product.name}
            </h1>
            <p className="text-2xl font-semibold text-neutral-900 mt-3">
              {formatInr(product.price)}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Inclusive of certified purity documentation</p>
          </div>

          <div className="grid grid-cols-3 gap-3 py-4 border-y border-amber-100 text-center">
            <div className="bg-ivory rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Purity</p>
              <p className="text-sm font-semibold text-maroon mt-0.5">{product.purity}</p>
            </div>
            <div className="bg-ivory rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Weight</p>
              <p className="text-sm font-semibold text-maroon mt-0.5">{product.weightGrams} g</p>
            </div>
            <div className="bg-ivory rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Availability</p>
              <p
                className={`text-sm font-semibold mt-0.5 ${
                  outOfStock ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {outOfStock ? 'Out of Stock' : `${product.stock} Left`}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs uppercase tracking-wider text-gold font-semibold mb-2">
              Craftsmanship &amp; Details
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>
          </div>

          <div className="space-y-3 pt-2">
            {!outOfStock && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-neutral-700">Quantity:</span>
                <div className="inline-flex items-center rounded-lg border border-amber-200">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-sm font-semibold text-maroon hover:bg-ivory cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-4 py-1.5 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-1.5 text-sm font-semibold text-maroon hover:bg-ivory cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={outOfStock || busy}
                onClick={handleAddToCart}
                className="flex-1 py-3 px-6 rounded-xl bg-maroon text-ivory font-semibold text-sm hover:bg-maroon/90 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed cursor-pointer"
              >
                {outOfStock ? 'Out of Stock' : busy ? 'Adding to Cart...' : 'Add to Cart'}
              </button>
              <button
                type="button"
                onClick={handleWishlist}
                className={`py-3 px-5 rounded-xl border font-semibold text-sm cursor-pointer transition-colors ${
                  saved
                    ? 'bg-amber-50 border-maroon text-maroon'
                    : 'border-amber-300 text-maroon hover:bg-ivory'
                }`}
              >
                {saved ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
            </div>

            {actionMsg && (
              <div className="flex items-center justify-between rounded-lg bg-ivory border border-amber-200 px-3.5 py-2.5 text-xs text-maroon font-medium">
                <span>{actionMsg}</span>
                <Link to="/cart" className="underline font-semibold">
                  View Cart
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <section className="mt-10 rounded-2xl border border-amber-200 bg-white p-6">
        <h2 className="font-display text-xl text-maroon">Customer reviews</h2>
        {reviews.length === 0 ? <p className="mt-3 text-sm text-neutral-600">No approved reviews yet.</p> : (
          <div className="mt-4 space-y-3">
            {reviews.map((item) => (
              <article key={item.id} className="rounded-xl bg-ivory p-4">
                <p className="text-sm font-semibold text-maroon">{item.customerName} · {item.rating}/5</p>
                <p className="mt-1 text-sm text-neutral-700">{item.comment}</p>
              </article>
            ))}
          </div>
        )}
        <form onSubmit={submitReview} className="mt-6 grid gap-3 sm:grid-cols-[100px_1fr]">
          <label className="text-xs font-semibold">Rating
            <select value={review.rating} onChange={(e) => setReview((c) => ({ ...c, rating: Number(e.target.value) }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2">
              {[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold">Comment
            <textarea required maxLength={2000} value={review.comment} onChange={(e) => setReview((c) => ({ ...c, comment: e.target.value }))} className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2" />
          </label>
          {reviewMessage ? <p role="status" className="sm:col-span-2 text-sm text-maroon">{reviewMessage}</p> : null}
          <button className="sm:col-span-2 rounded-lg bg-maroon py-2.5 text-sm font-semibold text-ivory">Submit review</button>
        </form>
      </section>
    </div>
  )
}
