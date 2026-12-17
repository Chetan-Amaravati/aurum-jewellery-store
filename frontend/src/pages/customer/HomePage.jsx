import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import ProductCard from '../../components/ProductCard'
import { getErrorMessage, resolveAssetUrl } from '../../utils/formatters'
import { setPageSeo } from '../../utils/seo'

const HERO_SLIDES = [
  {
    id: 'gold',
    eyebrow: 'Heritage 22K Collection',
    title: 'Royal Gold Ornaments',
    subtitle:
      'Handcrafted temple harams, bridal chokers, and BIS hallmarked heirlooms sculpted for grand celebrations.',
    cta: 'Explore Gold',
    to: '/products?category=gold',
    image: '/banners/gold-banner.jpg',
  },
  {
    id: 'diamond',
    eyebrow: 'IGI Certified Brilliance',
    title: 'Solitaire Diamond Jewellery',
    subtitle:
      'Precision-cut VVS1 natural diamonds set in 18K gold and platinum for luminous everyday luxury.',
    cta: 'Explore Diamonds',
    to: '/products?category=diamond',
    image: '/banners/diamond-banner.jpg',
  },
  {
    id: 'silver',
    eyebrow: 'Artisanal 925 Craft',
    title: 'Sterling Silver Treasures',
    subtitle:
      'Oxidized Jaipur chokers, ghungroo bridal payals, and sculptural cuffs finished by master silversmiths.',
    cta: 'Explore Silver',
    to: '/products?category=silver',
    image: '/banners/silver-banner.jpg',
  },
]

const CATEGORY_FALLBACK_BACKGROUNDS = {
  gold: '/banners/gold-banner.jpg',
  silver: '/banners/silver-banner.jpg',
  diamond: '/banners/diamond-banner.jpg',
}

export default function HomePage() {
  useEffect(() => {
    setPageSeo({
      title: 'Aurum Jewellery Store | Gold, Silver & Diamond',
      description: 'Shop gold, silver and diamond jewellery from Aurum.',
    })
  }, [])
  const [activeSlide, setActiveSlide] = useState(0)
  const [categories, setCategories] = useState([])
  const [newestProducts, setNewestProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [])

  const loadHomepageData = async () => {
    setLoading(true)
    setError('')
    try {
      const [catRes, prodRes] = await Promise.all([
        axiosClient.get('/categories'),
        axiosClient.get('/products', { params: { sort: 'newest', page: 0, size: 8 } }),
      ])
      setCategories(catRes.data || [])
      setNewestProducts(prodRes.data?.content || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load collections right now.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHomepageData()
  }, [])

  const slide = HERO_SLIDES[activeSlide]

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Banner Slider */}
      <section className="relative w-full h-[420px] sm:h-[480px] lg:h-[540px] overflow-hidden bg-maroon">
        <img
          src={slide.image}
          alt={slide.title}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
          <div className="max-w-xl text-ivory">
            <p className="text-xs uppercase tracking-[0.3em] text-gold font-semibold mb-3">
              {slide.eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mb-4">
              {slide.title}
            </h1>
            <p className="text-sm sm:text-base text-ivory/85 leading-relaxed mb-7">
              {slide.subtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={slide.to}
                className="px-6 py-3 rounded-lg bg-gold text-white font-semibold text-sm hover:bg-amber-600 transition-colors"
              >
                {slide.cta}
              </Link>
              <Link
                to="/products"
                className="px-6 py-3 rounded-lg border border-ivory/40 text-ivory font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                View All Jewellery
              </Link>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="hidden sm:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-ivory hover:bg-black/70 cursor-pointer"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden sm:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-ivory hover:bg-black/70 cursor-pointer"
        >
          ›
        </button>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.title}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeSlide ? 'w-8 bg-gold' : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </section>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadHomepageData}
              className="px-3.5 py-1.5 rounded-lg bg-red-700 text-white font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Three Signature Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-2">
            Signature Segments
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-maroon font-semibold">
            Shop by Precious Metal &amp; Stone
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-amber-100/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const tileImage =
                CATEGORY_FALLBACK_BACKGROUNDS[cat.slug] || resolveAssetUrl(cat.imageUrl)
              return (
                <Link
                  key={cat.id}
                  to={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group relative h-80 rounded-2xl overflow-hidden border border-amber-200 shadow-xs bg-maroon block"
                >
                  <img
                    src={tileImage}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-ivory">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-gold font-semibold">
                      Collection
                    </span>
                    <h3 className="font-display text-2xl font-semibold mt-1">{cat.name}</h3>
                    <p className="text-xs text-ivory/80 mt-1.5 line-clamp-2">{cat.description}</p>
                    <span className="inline-block mt-3 text-xs font-semibold text-gold group-hover:translate-x-1 transition-transform">
                      Browse {cat.name} →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* Newest Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
              Fresh From Our Atelier
            </p>
            <h2 className="font-display text-3xl text-maroon font-semibold">
              Newest Creations
            </h2>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-sm font-semibold text-maroon hover:text-gold transition-colors"
          >
            View Complete Catalogue →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-white border border-amber-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Assurance Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white border border-amber-200 rounded-2xl p-6 sm:p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-1">
              Purity Assured
            </p>
            <h3 className="font-display text-lg text-maroon font-semibold">BIS &amp; IGI Certified</h3>
            <p className="text-xs text-neutral-600 mt-1">
              Every gold, silver, and diamond piece ships with verified purity and grading credentials.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-1">
              Transparent Pricing
            </p>
            <h3 className="font-display text-lg text-maroon font-semibold">Exact Weight &amp; Specs</h3>
            <p className="text-xs text-neutral-600 mt-1">
              Clear weight in grams, karat/purity details, and live inventory availability on every ornament.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-1">
              Protected Checkout
            </p>
            <h3 className="font-display text-lg text-maroon font-semibold">Razorpay Verified</h3>
            <p className="text-xs text-neutral-600 mt-1">
              Server-side payment verification and tamper-proof order price snapshots for every order.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
