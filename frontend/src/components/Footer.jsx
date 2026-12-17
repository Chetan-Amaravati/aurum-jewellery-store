import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-maroon text-ivory/90 mt-16 border-t border-gold/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-display text-2xl tracking-[0.15em] text-gold font-semibold mb-2">
            AURUM
          </h3>
          <p className="text-sm text-ivory/80 leading-relaxed">
            Timeless 22K hallmarked gold, 925 sterling silver, and IGI-certified diamond jewellery
            crafted for modern heirlooms.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-3">
            Collections
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/products?category=gold" className="hover:text-gold transition-colors">
                Gold Ornaments
              </Link>
            </li>
            <li>
              <Link to="/products?category=silver" className="hover:text-gold transition-colors">
                Silver Ornaments
              </Link>
            </li>
            <li>
              <Link to="/products?category=diamond" className="hover:text-gold transition-colors">
                Diamond Jewellery
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-gold transition-colors">
                Explore All Pieces
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-3">
            Customer Care
          </h4>
          <p className="text-sm text-ivory/80">Basaveshwaranagar, Bengaluru</p>
          <p className="text-sm text-ivory/80 mt-1">concierge@aurumjewels.in</p>
          <p className="text-xs text-ivory/60 mt-4">
            Demo store • Razorpay Test Mode enabled
          </p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ivory/80">
            <Link to="/policies/privacy" className="hover:text-gold">Privacy</Link>
            <Link to="/policies/terms" className="hover:text-gold">Terms</Link>
            <Link to="/policies/shipping" className="hover:text-gold">Shipping</Link>
            <Link to="/policies/returns" className="hover:text-gold">Returns</Link>
            <Link to="/policies/contact" className="hover:text-gold">Contact</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-ivory/15 py-4 text-center text-xs text-ivory/65">
        © {new Date().getFullYear()} Aurum Jewellery Store. Crafted with care.
      </div>
    </footer>
  )
}
