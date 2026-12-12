import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../../api/axiosClient'
import { formatInr, getErrorMessage } from '../../utils/formatters'
import AdminCategoriesTab from './AdminCategoriesTab'
import AdminCustomersTab from './AdminCustomersTab'
import AdminOrdersTab from './AdminOrdersTab'
import AdminProductsTab from './AdminProductsTab'

const TABS = [
  { id: 'overview', label: 'Overview & Sales' },
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'orders', label: 'Orders' },
  { id: 'customers', label: 'Customers' },
]

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [summary, setSummary] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [sumRes, catRes] = await Promise.all([
        axiosClient.get('/admin/reports/summary'),
        axiosClient.get('/categories'),
      ])
      setSummary(sumRes.data)
      setCategories(catRes.data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin summary.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-1">
            Store Operations
          </p>
          <h1 className="font-display text-3xl text-maroon font-semibold">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-maroon text-ivory'
                  : 'bg-white border border-amber-200 text-maroon hover:bg-ivory'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-amber-200 p-5">
            <p className="text-xs uppercase tracking-wider text-neutral-500">Total Revenue</p>
            <p className="font-display text-2xl text-maroon font-semibold mt-1">
              {formatInr(summary.totalRevenue)}
            </p>
            <p className="text-xs text-neutral-500 mt-1">{summary.paidOrders} paid orders</p>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-5">
            <p className="text-xs uppercase tracking-wider text-neutral-500">Total Orders</p>
            <p className="font-display text-2xl text-maroon font-semibold mt-1">
              {summary.totalOrders}
            </p>
            <p className="text-xs text-neutral-500 mt-1">{summary.pendingOrders} awaiting dispatch</p>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-5">
            <p className="text-xs uppercase tracking-wider text-neutral-500">Customers</p>
            <p className="font-display text-2xl text-maroon font-semibold mt-1">
              {summary.totalCustomers}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Registered accounts</p>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-5">
            <p className="text-xs uppercase tracking-wider text-neutral-500">Active Products</p>
            <p className="font-display text-2xl text-maroon font-semibold mt-1">
              {summary.activeProducts}
            </p>
            <p className="text-xs text-amber-700 mt-1">
              {summary.lowStockProducts} low-stock (≤ 5)
            </p>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-amber-200 p-6 space-y-4">
            <h2 className="font-display text-xl text-maroon font-semibold">
              Sales Report by Category
            </h2>
            {loading ? (
              <p className="text-sm text-neutral-500">Loading report...</p>
            ) : !summary?.salesByCategory?.length ? (
              <p className="text-sm text-neutral-500">
                No paid orders recorded yet. Complete a test checkout to populate category sales.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-neutral-500 border-b border-amber-100">
                  <tr>
                    <th className="py-2">Segment</th>
                    <th className="py-2">Units Sold</th>
                    <th className="py-2 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {summary.salesByCategory.map((row) => (
                    <tr key={row.categorySlug}>
                      <td className="py-2.5 font-medium text-maroon">{row.categoryName}</td>
                      <td className="py-2.5">{row.unitsSold}</td>
                      <td className="py-2.5 text-right font-semibold">{formatInr(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-amber-200 p-6 space-y-4">
            <h2 className="font-display text-xl text-maroon font-semibold">Recent Orders</h2>
            {!summary?.recentOrders?.length ? (
              <p className="text-sm text-neutral-500">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-amber-100 text-sm">
                {summary.recentOrders.map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-neutral-900">
                        #{o.id} • {o.customerName}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {o.status} • Payment {o.paymentStatus}
                      </p>
                    </div>
                    <span className="font-semibold text-maroon">{formatInr(o.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'products' && (
        <AdminProductsTab categories={categories} onDataChanged={loadDashboardData} />
      )}

      {activeTab === 'categories' && (
        <AdminCategoriesTab categories={categories} onCategoriesChanged={loadDashboardData} />
      )}

      {activeTab === 'orders' && <AdminOrdersTab onOrdersChanged={loadDashboardData} />}

      {activeTab === 'customers' && <AdminCustomersTab />}
    </div>
  )
}
