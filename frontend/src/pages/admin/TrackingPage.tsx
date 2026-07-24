import { useState } from 'react'
import { trackingApi } from '../../services/api'
import { adminApi } from '../../services/api'
import { useMutation } from '@tanstack/react-query'
import { Search, MapPin, Plus, Clock, X } from 'lucide-react'
import toast from 'react-hot-toast'

const TRACKING_STATUSES = [
  'PENDING', 'PICKUP_SCHEDULED', 'PICKED_UP', 'IN_TRANSIT',
  'CUSTOMS_CLEARANCE', 'ARRIVED', 'OUT_FOR_DELIVERY', 'DELIVERED',
  'RETURNED', 'CANCELLED',
]

export default function AdminTracking() {
  const [trackingInput, setTrackingInput] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showEventForm, setShowEventForm] = useState(false)
  const [eventForm, setEventForm] = useState({
    status: 'IN_TRANSIT', location: '', description: '',
  })

  const search = async () => {
    if (!trackingInput.trim()) return
    setLoading(true)
    try {
      const res = await trackingApi.track(trackingInput.trim())
      setResult(res.data?.data || null)
      if (!res.data?.data) toast.error('Shipment not found')
    } catch {
      toast.error('Shipment not found')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const updateMut = useMutation({
    mutationFn: () =>
      adminApi.updateShipmentStatus(
        result.shipmentId,
        eventForm.status,
        eventForm.location,
        eventForm.description,
      ),
    onSuccess: (res) => {
      toast.success('Tracking event added')
      // Re-fetch updated tracking
      trackingApi.track(result.trackingNumber || trackingInput).then(r => {
        setResult(r.data?.data)
      })
      setShowEventForm(false)
      setEventForm({ status: 'IN_TRANSIT', location: '', description: '' })
    },
    onError: () => toast.error('Failed to update'),
  })

  const f = (k: string, v: string) => setEventForm(p => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Tracking Management</h1>
        <p className="text-gray-500 text-sm mt-1">Search a shipment and add tracking events</p>
      </div>

      {/* Search */}
      <div className="card">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              className="input-field pl-9"
              placeholder="Enter shipment number (e.g. PBX-20240001)"
              value={trackingInput}
              onChange={e => setTrackingInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') search() }}
            />
          </div>
          <button onClick={search} disabled={loading} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            {loading ? (
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block" />
            ) : (
              <Search size={15} />
            )}
            Track
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-4">
          {/* Shipment info */}
          <div className="card">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">Shipment</div>
                <div className="text-xl font-black text-primary-700 font-mono">{result.shipmentNumber}</div>
                <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-600">
                  <span>📦 {result.serviceType}</span>
                  {result.originCountry && <span>From: {result.originCountry}</span>}
                  {result.destinationCountry && <span>To: {result.destinationCountry}</span>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-center px-4 py-2 bg-gray-50 rounded-xl">
                  <div className="text-xs text-gray-500">Current Status</div>
                  <div className="font-bold text-gray-900 mt-0.5">{result.currentStatus?.replace(/_/g, ' ')}</div>
                </div>
                <button onClick={() => setShowEventForm(true)}
                  className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
                  <Plus size={15} /> Add Event
                </button>
              </div>
            </div>
          </div>

          {/* Add event form */}
          {showEventForm && (
            <div className="card border-2 border-primary-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Add Tracking Event</h3>
                <button onClick={() => setShowEventForm(false)} className="p-1 rounded hover:bg-gray-100">
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label">New Status *</label>
                  <select className="input-field" value={eventForm.status} onChange={e => f('status', e.target.value)}>
                    {TRACKING_STATUSES.map(s => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Location</label>
                  <input className="input-field" value={eventForm.location}
                    onChange={e => f('location', e.target.value)}
                    placeholder="e.g. Mumbai, India" />
                </div>
                <div>
                  <label className="label">Description / Note</label>
                  <input className="input-field" value={eventForm.description}
                    onChange={e => f('description', e.target.value)}
                    placeholder="e.g. Package scanned at facility" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={() => updateMut.mutate()} disabled={updateMut.isPending}
                  className="btn-primary text-sm px-5 py-2">
                  {updateMut.isPending ? 'Saving...' : 'Add Event'}
                </button>
                <button onClick={() => setShowEventForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
              </div>
            </div>
          )}

          {/* Tracking timeline */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Tracking History</h3>
            {(!result.events || result.events.length === 0) ? (
              <div className="text-gray-400 text-center py-6">No events recorded yet</div>
            ) : (
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-100" />
                <div className="space-y-4">
                  {result.events.map((e: any, i: number) => (
                    <div key={i} className="relative flex gap-4 pl-10">
                      <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-primary-600 border-2 border-white shadow" />
                      <div className="flex-1 bg-gray-50 rounded-xl p-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-semibold text-gray-900 text-sm">{e.status?.replace(/_/g, ' ')}</span>
                          <span className="text-xs text-gray-400">
                            {e.eventTime ? new Date(e.eventTime).toLocaleString('en-IN') : ''}
                          </span>
                        </div>
                        {e.location && (
                          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                            <MapPin size={11} /> {e.location}
                          </div>
                        )}
                        {e.description && (
                          <div className="text-xs text-gray-600 mt-1">{e.description}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
