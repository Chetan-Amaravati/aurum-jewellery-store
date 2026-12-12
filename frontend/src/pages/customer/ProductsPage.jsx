import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'
import ProductCard from '../../components/ProductCard'
import { getErrorMessage } from '../../utils/formatters'

const PAGE_SIZE = 12

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = Number(searchParams.get('page') || 0)

  const [searchInput, setSearchInput] = useState(search)
  const [minInput, setMinInput] = useState(minPrice)
  const [maxInput, setMaxInput] = useState(maxPrice)

  const [categories, setCategories] = useState([])
  const [pageData, setPageData] = useState({ content: [], totalElements: 0, totalPages: 0, page: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setSearchInput(search)
    setMinInput(minPrice)
    setMaxInput(maxPrice)
  }, [search, minPrice, maxPrice])

  useEffect(() => {
    axiosClient
      .get('/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    const params = { sort, page, size: PAGE_SIZE }
    if (category) params.category = category
    if (search) params.search = search
    if (minPrice) params.minPrice = minPrice
    if (maxPrice) params.maxPrice = maxPrice

    axiosClient
      .get('/products', { params })
      .then((res) => {
        if (active) setPageData(res.data)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load jewellery catalogue.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [category, search, minPrice, maxPrice, sort, page])

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, val]) => {
      if (val === '' || val === null || val === undefined) {
        next.delete(key)
      } else {
        next.set(key, String(val))
      }
    })
    if (resetPage) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  const handleFilterSubmit = (e) => {
    e.preventDefault()
    updateParams({
      search: searchInput.trim(),
      minPrice: minInput.trim(),
      maxPrice: maxInput.trim(),
    })
  }

  const clearAllFilters = () => {
    setSearchInput('')
    setMinInput('')
    setMaxInput('')
    setSearchParams({})
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
            Curated Catalogue
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-maroon font-semibold">
            {category
              ? categories.find((c) => c.slug === category)?.name || 'Collection'
              : 'All Jewellery'}
          </h1>
        </div>
        <p className="text-sm text-neutral-600">
          {pageData.totalElements} {pageData.totalElements === 1 ? 'piece' : 'pieces'} found
        </p>
      </div>

      {/* Category Pills & Filter Controls */}
      <div className="bg-white rounded-2xl border border-amber-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateParams({ category: '' })}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              !category
                ? 'bg-maroon text-ivory'
                : 'bg-ivory text-maroon border border-amber-200 hover:bg-amber-50'
            }`}
          >
            All Segments
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                category === cat.slug
                  ? 'bg-maroon text-ivory'
                  : 'bg-ivory text-maroon border border-amber-200 hover:bg-amber-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label htmlFor="filter-search" className="block text-xs font-medium text-neutral-600 mb-1">
              Search keyword
            </label>
            <input
              id="filter-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Necklace, solitaire, kundan..."
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="filter-min" className="block text-xs font-medium text-neutral-600 mb-1">
              Min Price (₹)
            </label>
            <input
              id="filter-min"
              type="number"
              min="0"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              placeholder="1000"
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="filter-max" className="block text-xs font-medium text-neutral-600 mb-1">
              Max Price (₹)
            </label>
            <input
              id="filter-max"
              type="number"
              min="0"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              placeholder="250000"
              className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-4 rounded-lg bg-maroon text-ivory text-sm font-semibold hover:bg-maroon/90 cursor-pointer"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={clearAllFilters}
              className="py-2 px-3 rounded-lg border border-amber-200 text-xs font-medium text-neutral-700 hover:bg-ivory cursor-pointer"
            >
              Reset
            </button>
          </div>
        </form>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-100">
          <label htmlFor="filter-sort" className="text-xs font-medium text-neutral-600">
            Sort by:
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-lg border border-amber-200 px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-gold"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white border border-amber-100 animate-pulse" />
          ))}
        </div>
      ) : pageData.content.length === 0 ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-12 text-center space-y-3">
          <h2 className="font-display text-2xl text-maroon font-semibold">
            No matching ornaments found
          </h2>
          <p className="text-sm text-neutral-600 max-w-md mx-auto">
            Try clearing your price limits or searching a broader keyword across Gold, Silver, and
            Diamond collections.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-5 py-2 rounded-lg bg-maroon text-ivory text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pageData.content.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {pageData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => updateParams({ page: page - 1 }, false)}
                className="px-4 py-2 rounded-lg border border-amber-200 bg-white text-sm font-medium disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-sm text-neutral-700">
                Page {pageData.page + 1} of {pageData.totalPages}
              </span>
              <button
                type="button"
                disabled={pageData.last}
                onClick={() => updateParams({ page: page + 1 }, false)}
                className="px-4 py-2 rounded-lg border border-amber-200 bg-white text-sm font-medium disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
