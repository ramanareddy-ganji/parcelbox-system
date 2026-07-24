import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { trackingApi } from '../../services/api'
import { Search, Loader2, MapPin, Package, Clock } from 'lucide-react'

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: '⏳' },
  PICKUP_SCHEDULED: { label: 'Pickup Scheduled', color: 'bg-blue-100 text-blue-700', icon: '📅' },
  PICKED_UP: { label: 'Picked Up', color: 'bg-indigo-100 text-indigo-700', icon: '📦' },
  IN_TRANSIT: { label: 'In Transit', color: 'bg-yellow-100 text-yellow-700', icon: '✈️' },
  CUSTOMS_CLEARANCE: { label: 'Customs Clearance', color: 'bg-orange-100 text-orange-700', icon: '🛃' },
  ARRIVED: { label: 'Arrived', color: 'bg-teal-100 text-teal-700', icon: '🏁' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'bg-purple-100 text-purple-700', icon: '🚚' },
  DELIVERED: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: '✅' },
  RETURNED: { label: 'Returned', color: 'bg-red-100 text-red-700', icon: '↩️' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: '❌' },
}

export default function CustomerTrackPage() {
  const { trackingNumber } = useParams()
  const [input, setInput] = useState(trackingNumber || '')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (trackingNumber) handleTrack(trackingNumber)
  }, [trackingNumber])

  const handleTrack = async (num?: string) => {
    const number = num || input.trim()
    if (!number) return
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await trackingApi.track(number)
      setResult(res.data.data)
    } catch {
      setError('Shipment not found. Please check your tracking number.')
    } finally {
      setLoading(false)
    }
  }

  const status = result ? STATUS_CONFIG[result.status] || STATUS_CONFIG['PENDING'] : null

  return (
    <div className="space-y-5 page-transition">
      <h1 className="text-2xl font-black text-gray-900">Track Shipment</h1>

      {/* Search */}
      <div className="card">
        <div className="flex gap-3">
          <input className="input-field flex-1" placeholder="Enter tracking number..."
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTrack()} />
          <button onClick={() => handleTrack()} disabled={loading} className="btn-primary px-6">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />} Track
          </button>
        </div>
      </div>

      {error && <div className="card border-red-100 text-red-600 text-sm">{error}</div>}

      {result && (
        <div className="space-y-4">
          {/* Status card */}
          <div className="card">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Shipment Number</p>
                <p className="text-lg font-bold text-gray-900 font-mono">{result.shipmentNumber}</p>
              </div>
              <span className={`badge text-sm px-3 py-1.5 ${status?.color}`}>
                {status?.icon} {status?.label}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
              <div className="flex gap-3 items-start">
                <MapPin size={16} className="text-primary-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Current Location</p>
                  <p className="font-semibold text-sm text-gray-900">{result.currentLocation || '—'}</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Package size={16} className="text-primary-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Destination</p>
                  <p className="font-semibold text-sm text-gray-900">{result.destinationCountry}</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Clock size={16} className="text-primary-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Est. Delivery</p>
                  <p className="font-semibold text-sm text-gray-900">{result.estimatedDelivery || 'Calculating...'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tracking Timeline */}
          {result.timeline?.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-5">Tracking Timeline</h3>
              <div className="space-y-0">
                {result.timeline.map((event: any, idx: number) => {
                  const cfg = STATUS_CONFIG[event.status] || STATUS_CONFIG['PENDING']
                  return (
                    <div key={idx} className="flex gap-4 relative">
                      {idx < result.timeline.length - 1 && (
                        <div className="absolute left-[18px] top-8 w-0.5 h-full bg-gray-200" />
                      )}
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 z-10 border-2 border-white shadow
                        ${idx === 0 ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>
                        {cfg.icon}
                      </div>
                      <div className="pb-6 flex-1">
                        <div className="flex items-center justify-between">
                          <p className={`font-semibold text-sm ${idx === 0 ? 'text-primary-700' : 'text-gray-700'}`}>
                            {cfg.label}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(event.timestamp).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{event.location}</p>
                        {event.description && (
                          <p className="text-xs text-gray-400 mt-1">{event.description}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
