import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Search, Users, Package, DollarSign, Eye, X } from 'lucide-react'

export default function AdminCustomers() {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [selected, setSelected] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', page, search],
    queryFn: () => adminApi.getCustomers(page, 20, search || undefined),
  })

  const customers = data?.data?.data

  return (
    <div className="space-y-5 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Customers</h1>
        <p className="text-gray-500 text-sm mt-1">View and manage all registered customers</p>
      </div>

      {/* Search */}
      <div className="card">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              className="input-field pl-9"
              placeholder="Search by name, email, code..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(0) } }}
            />
          </div>
          <button onClick={() => { setSearch(searchInput); setPage(0) }} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <Search size={15} /> Search
          </button>
          {search && (
            <button onClick={() => { setSearch(''); setSearchInput(''); setPage(0) }}
              className="btn-secondary text-sm px-3 py-2">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  {['Code', 'Name', 'Email', 'Phone', 'Company', 'Shipments', 'Total Spent', 'Status', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(!customers?.content || customers.content.length === 0) && (
                  <tr><td colSpan={9} className="text-center py-12 text-gray-400">No customers found</td></tr>
                )}
                {customers?.content?.map((c: any) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-primary-700">{c.customerCode}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{c.firstName} {c.lastName}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{c.email}</td>
                    <td className="px-4 py-3 text-gray-500">{c.phone || '-'}</td>
                    <td className="px-4 py-3 text-gray-500">{c.companyName || '-'}</td>
                    <td className="px-4 py-3 text-center font-bold text-gray-900">{c.totalShipments ?? 0}</td>
                    <td className="px-4 py-3 font-bold text-green-700">₹{Number(c.totalSpent ?? 0).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(c)}
                        className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600 transition-colors" title="View profile">
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {customers && customers.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
            <span>Page {(customers.page ?? 0) + 1} of {customers.totalPages} · {customers.totalElements} total</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={customers.first}
                className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                Previous
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={customers.last}
                className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-lg">Customer Profile</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-700 text-xl font-black">
                {selected.firstName?.charAt(0)}{selected.lastName?.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-gray-900 text-lg">{selected.firstName} {selected.lastName}</div>
                <div className="text-sm text-gray-500 font-mono">{selected.customerCode}</div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${selected.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                  {selected.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Email', value: selected.email },
                { label: 'Phone', value: selected.phone || '—' },
                { label: 'Company', value: selected.companyName || '—' },
                { label: 'Member Since', value: selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('en-IN') : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500 mb-0.5">{label}</div>
                  <div className="font-medium text-gray-900">{value}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="bg-primary-50 rounded-lg p-3 flex items-center gap-3">
                <Package size={20} className="text-primary-600" />
                <div>
                  <div className="text-xs text-gray-500">Total Shipments</div>
                  <div className="font-black text-gray-900 text-lg">{selected.totalShipments ?? 0}</div>
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-3 flex items-center gap-3">
                <DollarSign size={20} className="text-green-600" />
                <div>
                  <div className="text-xs text-gray-500">Total Spent</div>
                  <div className="font-black text-gray-900 text-lg">₹{Number(selected.totalSpent ?? 0).toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setSelected(null)} className="btn-secondary text-sm px-4 py-2">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
