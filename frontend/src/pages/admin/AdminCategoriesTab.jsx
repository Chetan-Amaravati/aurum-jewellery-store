import { useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { getErrorMessage } from '../../utils/formatters'
import { useFeedback } from '../../context/FeedbackContext'

const EMPTY_CATEGORY = { name: '', slug: '', description: '', imageUrl: '' }

export default function AdminCategoriesTab({ categories, onCategoriesChanged }) {
  const { confirm, notify } = useFeedback()
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_CATEGORY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = (cat) => {
    setEditingId(cat.id)
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
    })
    setError('')
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(EMPTY_CATEGORY)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
      }
      if (editingId) {
        await axiosClient.put(`/admin/categories/${editingId}`, payload)
      } else {
        await axiosClient.post('/admin/categories', payload)
      }
      resetForm()
      await onCategoriesChanged()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save category.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    setError('')
    if (!await confirm(`Delete category "${cat.name}"?`, 'Delete category')) return
    try {
      await axiosClient.delete(`/admin/categories/${cat.id}`)
      await onCategoriesChanged()
      notify('Category deleted.')
    } catch (err) {
      setError(getErrorMessage(err, 'Cannot delete category.'))
      notify(getErrorMessage(err, 'Cannot delete category.'), 'error')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="bg-ivory rounded-2xl border border-amber-200 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-maroon font-semibold">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-neutral-600 hover:text-maroon cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Platinum Jewellery"
            className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Slug</label>
          <input
            type="text"
            required
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
            placeholder="platinum"
            className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-lg bg-maroon text-ivory text-sm font-semibold hover:bg-maroon/90 disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
        </button>
      </form>

      <div className="lg:col-span-2 bg-white rounded-2xl border border-amber-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory text-xs uppercase tracking-wider text-neutral-600 border-b border-amber-200">
            <tr>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Slug</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="py-3 px-4 font-semibold text-maroon">{cat.name}</td>
                <td className="py-3 px-4 font-mono text-xs text-neutral-600">{cat.slug}</td>
                <td className="py-3 px-4 text-xs text-neutral-600 max-w-xs truncate">
                  {cat.description}
                </td>
                <td className="py-3 px-4 text-right space-x-3">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="text-xs font-semibold text-maroon hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
