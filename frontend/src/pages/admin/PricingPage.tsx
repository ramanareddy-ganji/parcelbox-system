import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Plus, Edit, Trash2, X, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

const SERVICE_TYPES = ['EXPRESS', 'ECONOMY', 'STANDARD']
const PARCEL_TYPES = ['DOCUMENT', 'PARCEL', 'ENVELOPE']

const EMPTY_FORM = {
  country: { id: '' },
  serviceType: 'EXPRESS',
  parcelType: 'PARCEL',
  weightMin: 0,
  weightMax: 5,
  basePrice: 0,
  perKgPrice: 0,
  fuelSurchargePercent: 5,
  taxPercent: 18,
  minChargeableWeight: 0.5,
  isActive: true,
}

export default function AdminPricing() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(EMPTY_FORM)
  const [filterCountry, setFilterCountry] = useState('')
  const [filterService, setFilterService] = useState('')
  const qc = useQueryClient()

  const { data: countriesData } = useQuery({
    queryKey: ['admin-countries'],
    queryFn: () => adminApi.getCountries(),
  })
  const countries: any[] = countriesData?.data?.data || []

  const { data, isLoading } = useQuery({
    queryKey: ['admin-pricing'],
    queryFn: () => adminApi.getPricingList(),
  })
  const allPricing: any[] = data?.data?.data || []

  const pricing = allPricing.filter(p =>
    (!filterCountry || String(p.country?.id) === filterCountry) &&
    (!filterService || p.serviceType === filterService)
  )

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.savePricing(d),
    onSuccess: () => {
      toast.success(editing ? 'Pricing updated' : 'Pricing added')
      qc.invalidateQueries({ queryKey: ['admin-pricing'] })
      setShowForm(false); setEditing(null); setForm(EMPTY_FORM)
    },
    onError: () => toast.error('Failed to save pricing'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deletePricing(id),
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries({ queryKey: ['admin-pricing'] }) },
    onError: () => toast.error('Failed to delete'),
  })

  const openEdit = (p: any) => {
    setEditing(p)
    setForm({
      ...p,
      country: { id: p.country?.id },
      minChargeableWeight: p.minChargeableWeight ?? 0.5,
    })
    setShowForm(true)
  }
  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true) }
  const f = (k: string, v: any) => setForm((prev: any) => ({ ...prev, [k]: v }))

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Pricing Matrix</h1>
          <p className="text-gray-500 text-sm mt-1">Configure rates by country, service type and weight</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={16} /> Add Rate
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">{editing ? 'Edit Rate' : 'Add Rate'}</h2>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="p-1.5 rounded hover:bg-gray-100">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="label">Country *</label>
              <select className="input-field" value={form.country?.id || ''}
                onChange={e => f('country', { id: e.target.value ? Number(e.target.value) : '' })}>
                <option value="">Select country</option>
                {countries.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.flagEmoji} {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Service Type</label>
              <select className="input-field" value={form.serviceType}
                onChange={e => f('serviceType', e.target.value)}>
                {SERVICE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Parcel Type</label>
              <select className="input-field" value={form.parcelType}
                onChange={e => f('parcelType', e.target.value)}>
                {PARCEL_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Weight Min (kg)</label>
              <input type="number" step="0.1" className="input-field" value={form.weightMin}
                onChange={e => f('weightMin', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Weight Max (kg)</label>
              <input type="number" step="0.1" className="input-field" value={form.weightMax}
                onChange={e => f('weightMax', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Base Price (₹)</label>
              <input type="number" step="0.01" className="input-field" value={form.basePrice}
                onChange={e => f('basePrice', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Per Kg Price (₹)</label>
              <input type="number" step="0.01" className="input-field" value={form.perKgPrice}
                onChange={e => f('perKgPrice', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Min Chargeable Wt (kg)</label>
              <input type="number" step="0.1" min="0" className="input-field" value={form.minChargeableWeight}
                onChange={e => f('minChargeableWeight', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Fuel Surcharge (%)</label>
              <input type="number" step="0.1" className="input-field" value={form.fuelSurchargePercent}
                onChange={e => f('fuelSurchargePercent', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="label">Tax (%)</label>
              <input type="number" step="0.1" className="input-field" value={form.taxPercent}
                onChange={e => f('taxPercent', parseFloat(e.target.value))} />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="pricing-active" checked={form.isActive}
                onChange={e => f('isActive', e.target.checked)} className="rounded" />
              <label htmlFor="pricing-active" className="text-sm">Active</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={() => saveMut.mutate(form)}
              disabled={saveMut.isPending || !form.country?.id}
              className="btn-primary text-sm px-5 py-2">
              {saveMut.isPending ? 'Saving...' : editing ? 'Update Rate' : 'Add Rate'}
            </button>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Filter by Country</label>
            <select className="input-field text-sm" value={filterCountry} onChange={e => setFilterCountry(e.target.value)}>
              <option value="">All Countries</option>
              {countries.map((c: any) => (
                <option key={c.id} value={c.id}>{c.flagEmoji} {c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Filter by Service</label>
            <select className="input-field text-sm" value={filterService} onChange={e => setFilterService(e.target.value)}>
              <option value="">All Services</option>
              {SERVICE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {(filterCountry || filterService) && (
            <button onClick={() => { setFilterCountry(''); setFilterService('') }} className="btn-secondary text-sm px-4 py-2">
              Clear Filters
            </button>
          )}
        </div>
      </div>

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
                  {['Country', 'Service', 'Parcel', 'Weight Range', 'Base Price', 'Per Kg', 'Fuel%', 'Tax%', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-3 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {pricing.length === 0 && (
                  <tr><td colSpan={10} className="text-center py-10 text-gray-400">No pricing rates found</td></tr>
                )}
                {pricing.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 font-medium">
                      {p.country?.flagEmoji} {p.country?.name}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        p.serviceType === 'EXPRESS' ? 'bg-orange-100 text-orange-700' :
                        p.serviceType === 'ECONOMY' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>{p.serviceType}</span>
                    </td>
                    <td className="px-3 py-3 text-gray-500">{p.parcelType}</td>
                    <td className="px-3 py-3 text-gray-600">{p.weightMin}–{p.weightMax} kg</td>
                    <td className="px-3 py-3 font-bold text-gray-900">₹{Number(p.basePrice).toLocaleString('en-IN')}</td>
                    <td className="px-3 py-3 text-gray-600">₹{p.perKgPrice}/kg</td>
                    <td className="px-3 py-3 text-gray-500">{p.fuelSurchargePercent}%</td>
                    <td className="px-3 py-3 text-gray-500">{p.taxPercent}%</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => { if (confirm('Delete this rate?')) deleteMut.mutate(p.id) }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Delete">
                          <Trash2 size={14} />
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
