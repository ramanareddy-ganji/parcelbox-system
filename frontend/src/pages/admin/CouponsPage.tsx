import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight, Tag } from 'lucide-react'

export default function CouponsPage() {
  const [page, setPage] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<any>({ code: '', discountType: 'PERCENTAGE', discountValue: 10, isActive: true })
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons', page],
    queryFn: () => adminApi.getCoupons(page, 20)
  })

  const coupons = data?.data?.data?.content || []
  const totalPages = data?.data?.data?.totalPages || 0

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveCoupon(d),
    onSuccess: () => { toast.success('Coupon saved'); qc.invalidateQueries({ queryKey: ['admin-coupons'] }); setShowForm(false); setForm({ code: '', discountType: 'PERCENTAGE', discountValue: 10, isActive: true }) },
    onError: () => toast.error('Failed to save')
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteCoupon(id),
    onSuccess: () => { toast.success('Coupon deleted'); qc.invalidateQueries({ queryKey: ['admin-coupons'] }) },
    onError: () => toast.error('Failed to delete')
  })

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Coupons & Promotions</h1>
          <p className="text-gray-500 text-sm mt-1">Manage discount codes and promotional pricing</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={16} /> New Coupon
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card border-2 border-primary-200">
          <h2 className="font-bold text-gray-900 mb-4">Create Coupon</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Code *</label>
              <input className="input-field" value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={form.discountType}
                onChange={e => setForm({ ...form, discountType: e.target.value })}>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FLAT">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="label">Value *</label>
              <input type="number" className="input-field" value={form.discountValue}
                onChange={e => setForm({ ...form, discountValue: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Max Discount (₹)</label>
              <input type="number" className="input-field" value={form.maxDiscountAmount || ''}
                onChange={e => setForm({ ...form, maxDiscountAmount: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Min Order (₹)</label>
              <input type="number" className="input-field" value={form.minOrderAmount || ''}
                onChange={e => setForm({ ...form, minOrderAmount: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Usage Limit</label>
              <input type="number" className="input-field" value={form.usageLimit || ''}
                onChange={e => setForm({ ...form, usageLimit: parseInt(e.target.value) })} />
            </div>
            <div>
              <label className="label">Valid Until</label>
              <input type="date" className="input-field"
                onChange={e => setForm({ ...form, validUntil: e.target.value + 'T23:59:59' })} />
            </div>
            <div>
              <label className="label">Description</label>
              <input className="input-field" value={form.description || ''}
                onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending}
              className="btn-primary text-sm px-4 py-2">
              {saveMut.isPending ? 'Saving...' : 'Save Coupon'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Code</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Type</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Value</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Used</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Expires</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {coupons.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No coupons yet</td></tr>
                )}
                {coupons.map((c: any) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 font-mono font-bold text-primary-700">
                        <Tag size={14} /> {c.code}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.discountType}</td>
                    <td className="px-4 py-3 font-bold">
                      {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                    </td>
                    <td className="px-4 py-3">{c.usedCount}/{c.usageLimit || '∞'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {c.validUntil ? new Date(c.validUntil).toLocaleDateString() : 'No expiry'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => { if (confirm('Delete this coupon?')) deleteMut.mutate(c.id) }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
