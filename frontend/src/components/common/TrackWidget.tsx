import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Package, ArrowRight } from 'lucide-react'

export default function TrackWidget() {
  const [tracking, setTracking] = useState('')
  const navigate = useNavigate()

  const handleTrack = () => {
    if (tracking.trim()) navigate(`/track/${tracking.trim().toUpperCase()}`)
  }

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Package className="text-accent-400" size={22} />
        <h3 className="text-white font-bold text-lg">Track Your Shipment</h3>
      </div>
      <p className="text-primary-200 text-sm mb-4">Enter your tracking number below</p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            value={tracking}
            onChange={e => setTracking(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTrack()}
            placeholder="e.g. PBX-20240101-1001"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-gray-900 text-sm outline-none focus:ring-2 focus:ring-accent-400"
          />
        </div>
        <button onClick={handleTrack}
          className="bg-accent-500 hover:bg-accent-600 text-white rounded-xl px-4 py-3 flex items-center gap-1.5 font-medium text-sm transition-all">
          Track <ArrowRight size={15} />
        </button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-primary-200">
        <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
          <span>✈️</span> Express 3-7 days
        </div>
        <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
          <span>📦</span> Economy 7-14 days
        </div>
        <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
          <span>🌏</span> 50+ Countries
        </div>
        <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
          <span>🛡️</span> Insured Shipping
        </div>
      </div>
    </div>
  )
}
