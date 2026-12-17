import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage, resolveAssetUrl } from '../../utils/formatters'
import { useFeedback } from '../../context/FeedbackContext'

const INITIAL_FORM = {
  categoryId: '',
  name: '',
  description: '',
  price: '',
  stock: '',
  weightGrams: '',
  purity: '',
}

export default function AdminProductsTab({ categories, onDataChanged }) {
  const { confirm, notify } = useFeedback()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [includeInactive, setIncludeInactive] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await axiosClient.get('/admin/products', {
        params: {
          search: search.trim() || undefined,
          includeInactive,
          size: 50,
          sort: 'newest',
        },
      })
      setProducts(res.data?.content || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load products.'))
    } finally {
      setLoading(false)
    }
  }, [search, includeInactive])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const openCreateForm = () => {
    setEditingId(null)
    setForm({
      ...INITIAL_FORM,
      categoryId: categories[0]?.id ? String(categories[0].id) : '',
    })
    setSelectedFiles([])
    setPreviewUrls([])
    setFormError('')
    setFormOpen(true)
  }

  const openEditForm = (product) => {
    setEditingId(product.id)
    setForm({
      categoryId: String(product.categoryId),
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      weightGrams: String(product.weightGrams),
      purity: product.purity,
    })
    setSelectedFiles([])
    setPreviewUrls([])
    setFormError('')
    setFormOpen(true)
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5)
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    setSelectedFiles(files)
    setPreviewUrls(files.map((file) => URL.createObjectURL(file)))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      const payload = new FormData()
      payload.append('categoryId', form.categoryId)
      payload.append('name', form.name.trim())
      payload.append('description', form.description.trim())
      payload.append('price', form.price)
      payload.append('stock', form.stock)
      payload.append('weightGrams', form.weightGrams)
      payload.append('purity', form.purity.trim())
      selectedFiles.forEach((file) => payload.append('images', file))

      if (editingId) {
        await axiosClient.put(`/admin/products/${editingId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        await axiosClient.post('/admin/products', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }

      setFormOpen(false)
      await loadProducts()
      onDataChanged?.()
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not save product.'))
    } finally {
      setSaving(false)
    }
  }

  const handleSoftDelete = async (product) => {
    if (!await confirm(`Archive "${product.name}" from the storefront?`, 'Archive product')) return
    try {
      await axiosClient.delete(`/admin/products/${product.id}`)
      await loadProducts()
      onDataChanged?.()
      notify('Product archived.')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not archive product.'))
      notify(getErrorMessage(err, 'Could not archive product.'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="rounded-lg border border-amber-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-gold"
          />
          <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
            />
            Show archived
          </label>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="px-4 py-2 rounded-lg bg-maroon text-ivory text-sm font-semibold hover:bg-maroon/90 cursor-pointer"
        >
          + Add Product
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-ivory rounded-2xl border border-amber-200 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl text-maroon font-semibold">
              {editingId ? 'Edit Jewellery Product' : 'Add New Jewellery Product'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs font-semibold text-neutral-600 hover:text-maroon cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Category</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Royal Kundan Gold Haram"
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Stock</label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Weight (grams)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.weightGrams}
                onChange={(e) => setForm((p) => ({ ...p, weightGrams: e.target.value }))}
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Purity</label>
              <input
                type="text"
                required
                value={form.purity}
                onChange={(e) => setForm((p) => ({ ...p, purity: e.target.value }))}
                placeholder="22K BIS Hallmark"
                className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Product Images (up to 5: JPG, PNG, WEBP, max 5MB each)
              </label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="w-full text-xs text-neutral-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-maroon file:text-ivory file:font-semibold"
              />
            </div>
          </div>

          {previewUrls.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {previewUrls.map((url, idx) => (
                <img
                  key={url + idx}
                  src={url}
                  alt={`Preview ${idx + 1}`}
                  className="w-16 h-16 rounded-lg object-cover border border-amber-300"
                />
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold hover:bg-maroon/90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
          </button>
        </form>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-2xl border border-amber-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory text-xs uppercase tracking-wider text-neutral-600 border-b border-amber-200">
            <tr>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-ivory/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {product.images?.[0] && (
                        <img
                          src={resolveAssetUrl(product.images[0])}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover border border-amber-100"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-neutral-900">{product.name}</p>
                        <p className="text-xs text-neutral-500">
                          {product.purity} • {product.weightGrams}g
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-neutral-700">{product.categoryName}</td>
                  <td className="py-3 px-4 font-semibold text-maroon">{formatInr(product.price)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold ${
                        product.stock <= 5 ? 'text-amber-700' : 'text-neutral-700'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        product.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {product.active ? 'Active' : 'Archived'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="text-xs font-semibold text-maroon hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    {product.active && (
                      <button
                        type="button"
                        onClick={() => handleSoftDelete(product)}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Archive
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
