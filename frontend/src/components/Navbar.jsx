import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const NAV_CATEGORIES = [
  { label: 'Gold', to: '/products?category=gold' },
  { label: 'Silver', to: '/products?category=silver' },
  { label: 'Diamond', to: '/products?category=diamond' },
]

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { cartCount, wishlistCount } = useCart()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products')
    setMobileOpen(false)
  }

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-amber-200/80">
      <div className="bg-maroon text-ivory text-xs py-1.5 px-4 text-center tracking-wider">
        BIS Hallmarked 22K Gold • IGI Certified Diamonds • 925 Sterling Craftsmanship
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 shrink-0" onClick={() => setMobileOpen(false)}>
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-maroon text-gold font-display font-bold text-lg border border-gold/50">
                A
              </span>
              <div className="leading-tight">
                <span className="font-display text-xl tracking-[0.18em] text-maroon font-semibold block">
                  AURUM
                </span>
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold block">
                  Fine Jewellery
                </span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-700">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.label}
                  to={cat.to}
                  className="hover:text-maroon transition-colors py-1 border-b-2 border-transparent hover:border-gold"
                >
                  {cat.label}
                </Link>
              ))}
              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `hover:text-maroon transition-colors py-1 border-b-2 ${
                    isActive ? 'border-gold text-maroon' : 'border-transparent'
                  }`
                }
              >
                All Collections
              </NavLink>
            </nav>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm">
            <div className="relative w-full">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search necklaces, rings, payal..."
                aria-label="Search jewellery"
                className="w-full rounded-full bg-white border border-amber-200 pl-4 pr-10 py-1.5 text-sm focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-maroon hover:text-gold text-xs font-semibold px-1.5 py-0.5"
              >
                Search
              </button>
            </div>
          </form>

          <div className="hidden md:flex items-center gap-4 text-sm">
            <Link
              to="/wishlist"
              className="relative flex items-center gap-1.5 text-neutral-700 hover:text-maroon transition-colors"
            >
              <span>Wishlist</span>
              {wishlistCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-100 text-maroon text-xs font-semibold">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 text-neutral-700 hover:text-maroon transition-colors"
            >
              <span>Cart</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-maroon text-ivory text-xs font-semibold">
                {cartCount}
              </span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-amber-200">
                <Link to="/orders" className="text-neutral-700 hover:text-maroon font-medium">
                  Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="px-2.5 py-1 rounded-full bg-gold/15 text-maroon border border-gold/40 text-xs font-semibold hover:bg-gold/25"
                  >
                    Admin
                  </Link>
                )}
                <span className="text-xs text-neutral-500 hidden xl:inline">
                  Hi, {user?.name?.split(' ')[0]}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-medium text-neutral-600 hover:text-maroon cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-amber-200">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-maroon font-medium hover:bg-amber-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg bg-maroon text-ivory font-medium hover:bg-maroon/90"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-3">
            <Link to="/cart" className="relative text-sm font-medium text-maroon">
              Cart ({cartCount})
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="p-2 rounded-lg border border-amber-200 text-maroon bg-white"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-amber-200 px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jewellery..."
              className="flex-1 rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-maroon text-ivory text-sm font-medium"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm">
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={cat.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg bg-ivory text-maroon font-medium"
              >
                {cat.label}
              </Link>
            ))}
            <Link
              to="/products"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg bg-ivory text-maroon font-medium"
            >
              All Collections
            </Link>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-amber-100 text-sm">
            <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="py-1 text-neutral-700">
              Wishlist ({wishlistCount})
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-1 text-neutral-700">
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-1 text-maroon font-semibold"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left py-1 text-red-700 font-medium"
                >
                  Logout ({user?.name})
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-maroon text-maroon font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-maroon text-ivory font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
