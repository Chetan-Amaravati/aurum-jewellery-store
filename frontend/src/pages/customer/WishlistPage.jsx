import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard'
import { useCart } from '../../context/CartContext'

export default function WishlistPage() {
  const { wishlist } = useCart()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
            Your Curated Picks
          </p>
          <h1 className="font-display text-3xl text-maroon font-semibold">Saved Wishlist</h1>
        </div>
        <Link to="/products" className="text-sm font-semibold text-maroon hover:text-gold">
          Continue Browsing →
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-12 text-center space-y-3">
          <h2 className="font-display text-2xl text-maroon font-semibold">Your wishlist is empty</h2>
          <p className="text-sm text-neutral-600">
            Tap Save on any Gold, Silver, or Diamond ornament to keep track of pieces you love.
          </p>
          <Link
            to="/products"
            className="inline-block mt-2 px-5 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold"
          >
            Explore Jewellery
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
