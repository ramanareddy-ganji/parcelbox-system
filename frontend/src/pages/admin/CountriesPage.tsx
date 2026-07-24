import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Globe, Plus, Edit, ToggleLeft, ToggleRight, X, Check } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  name: '', code: '', flagEmoji: '', continent: '',
  deliveryDaysMin: 3, deliveryDaysMax: 7, popular: false,
  isActive: true, displayOrder: 0, description: '',
}

export default function AdminCountries() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(EMPTY_FORM)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-countries'],
    queryFn: () => adminApi.getCountries(),
  })
  const countries: any[] = data?.data?.data || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveCountry(d),
    onSuccess: () => {
      toast.success(editing ? 'Country updated' : 'Country added')
      qc.invalidateQueries({ queryKey: ['admin-countries'] })
      setShowForm(false); setEditing(null); setForm(EMPTY_FORM)
    },
    onError: () => toast.error('Failed to save country'),
  })

  const toggleMut = useMutation({
    mutationFn: (c: any) => adminApi.saveCountry({ ...c, isActive: !c.isActive }),
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['admin-countries'] }) },
    onError: () => toast.error('Failed'),
  })

  const openEdit = (c: any) => {
    setEditing(c); setForm({ ...c }); setShowForm(true)
  }
  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true) }

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Countries</h1>
          <p className="text-gray-500 text-sm mt-1">Manage destination countries and delivery time</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={16} /> Add Country
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">{editing ? 'Edit Country' : 'Add Country'}</h2>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="p-1.5 rounded hover:bg-gray-100">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Country Name *</label>
              <input className="input-field" value={form.name} onChange={e => f('name', e.target.value)} placeholder="United Kingdom" />
            </div>
            <div>
              <label className="label">ISO Code *</label>
              <input className="input-field" value={form.code} onChange={e => f('code', e.target.value.toUpperCase())} placeholder="GB" maxLength={3} />
            </div>
            <div>
              <label className="label">Flag Emoji</label>
              <input className="input-field" value={form.flagEmoji} onChange={e => f('flagEmoji', e.target.value)} placeholder="🇬🇧" />
            </div>
            <div>
              <label className="label">Continent</label>
              <select className="input-field" value={form.continent || ''} onChange={e => f('continent', e.target.value)}>
                <option value="">Select</option>
                {['Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania', 'Middle East'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Min Delivery Days</label>
              <input type="number" className="input-field" value={form.deliveryDaysMin}
                onChange={e => f('deliveryDaysMin', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="label">Max Delivery Days</label>
              <input type="number" className="input-field" value={form.deliveryDaysMax}
                onChange={e => f('deliveryDaysMax', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" className="input-field" value={form.displayOrder}
                onChange={e => f('displayOrder', parseInt(e.target.value))} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="label">Flags</label>
              <div className="flex gap-4 mt-1">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.popular} onChange={e => f('popular', e.target.checked)} className="rounded" />
                  Popular
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => f('isActive', e.target.checked)} className="rounded" />
                  Active
                </label>
              </div>
            </div>
            <div className="md:col-span-3">
              <label className="label">Description</label>
              <textarea className="input-field resize-none" rows={2} value={form.description || ''}
                onChange={e => f('description', e.target.value)} placeholder="Short description..." />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.name || !form.code}
              className="btn-primary text-sm px-5 py-2">
              {saveMut.isPending ? 'Saving...' : editing ? 'Update' : 'Add Country'}
            </button>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="btn-secondary text-sm px-4 py-2">Cancel</button>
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
                <tr className="bg-gray-50 border-b">
                  {['#', 'Flag', 'Name', 'Code', 'Continent', 'Delivery', 'Popular', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-3 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {countries.length === 0 && (
                  <tr><td colSpan={9} className="text-center py-10 text-gray-400">No countries found</td></tr>
                )}
                {countries.map((c: any, i: number) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-400 text-xs">{i + 1}</td>
                    <td className="px-3 py-3 text-xl">{c.flagEmoji || <Globe size={16} className="text-gray-300" />}</td>
                    <td className="px-3 py-3 font-medium text-gray-900">{c.name}</td>
                    <td className="px-3 py-3 font-mono text-xs text-primary-700">{c.code}</td>
                    <td className="px-3 py-3 text-gray-500">{c.continent || '—'}</td>
                    <td className="px-3 py-3 text-gray-600">{c.deliveryDaysMin}–{c.deliveryDaysMax} days</td>
                    <td className="px-3 py-3">
                      {c.popular ? <Check size={15} className="text-green-600" /> : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(c)} title="Edit"
                          className="p-1.5 rounded hover:bg-blue-50 text-blue-600">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => toggleMut.mutate(c)} title={c.isActive ? 'Deactivate' : 'Activate'}
                          className={`p-1.5 rounded ${c.isActive ? 'hover:bg-red-50 text-red-500' : 'hover:bg-green-50 text-green-600'}`}>
                          {c.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                        </button>
                      </div>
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
