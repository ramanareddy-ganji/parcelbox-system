import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { trackingApi } from '../../services/api'
import { motion } from 'framer-motion'
import { Search, Package, MapPin, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'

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

export default function TrackPage() {
  const { trackingNumber } = useParams()
  const navigate = useNavigate()
  const [input, setInput] = useState(trackingNumber || '')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (trackingNumber) handleTrack(trackingNumber)
  }, [trackingNumber])

  const handleTrack = async (num?: string) => {
    const number = num || input.trim()
    if (!number) { toast.error('Enter a tracking number'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await trackingApi.track(number)
      setResult(res.data.data)
    } catch {
      setError('Shipment not found. Please check your tracking number.')
    } finally {
      setLoading(false)
    }
  }

  const status = result ? STATUS_CONFIG[result.status] || STATUS_CONFIG.PENDING : null

  return (
    <div className="page-transition min-h-screen bg-gradient-to-br from-primary-50 to-white py-16">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Track Your <span className="text-gradient">Shipment</span>
          </h1>
          <p className="text-gray-500">Enter your tracking number to get real-time updates</p>
        </motion.div>

        {/* Search */}
        <div className="card shadow-lg mb-8">
          <div className="flex gap-3">
            <input
              className="input-field flex-1"
              placeholder="Enter tracking number (e.g. PBX-20240101-1001)"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleTrack()}
            />
            <button onClick={() => handleTrack()}
              className="btn-primary px-6 shrink-0"
              disabled={loading}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              Track
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Status card */}
            <div className="card shadow-lg">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Shipment Number</p>
                  <p className="text-xl font-bold text-gray-900 font-mono">{result.shipmentNumber}</p>
                </div>
                <span className={`badge text-sm px-4 py-2 ${status?.color}`}>
                  {status?.icon} {status?.label}
                </span>
              </div>

              <div className="grid md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex gap-3">
                  <MapPin size={18} className="text-primary-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Current Location</p>
                    <p className="font-semibold text-sm text-gray-900">{result.currentLocation}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Package size={18} className="text-primary-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Destination</p>
                    <p className="font-semibold text-sm text-gray-900">{result.destinationCountry}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock size={18} className="text-primary-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Est. Delivery</p>
                    <p className="font-semibold text-sm text-gray-900">
                      {result.estimatedDelivery || 'Calculating...'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tracking timeline */}
            <div className="card shadow-lg">
              <h3 className="font-bold text-gray-900 mb-5 text-lg">Tracking Timeline</h3>
              <div className="space-y-0">
                {result.timeline?.map((event: any, idx: number) => {
                  const cfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.PENDING
                  return (
                    <div key={idx} className="flex gap-4 relative">
                      {idx < result.timeline.length - 1 && (
                        <div className="absolute left-[18px] top-8 w-0.5 h-full bg-gray-200 -z-0" />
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
          </motion.div>
        )}
      </div>
    </div>
  )
}
