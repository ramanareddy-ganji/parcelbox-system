import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { customerApi } from '../../services/api'
import { motion } from 'framer-motion'
import { Package, Truck, MapPin, TrendingUp, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_TRANSIT: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  PICKED_UP: 'bg-indigo-100 text-indigo-700',
}

export default function CustomerDashboard() {
  const { user } = useAuth()

  const { data } = useQuery({
    queryKey: ['customer-shipments', user?.customerId],
    queryFn: () => customerApi.getShipments(user!.customerId!, 0, 5),
    enabled: !!user?.customerId,
  })

  const shipments = data?.data?.data

  return (
    <div className="space-y-6 page-transition">
      {/* Welcome header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.firstName}! 👋</h1>
        <p className="text-primary-200">Customer Code: <span className="font-mono font-semibold">{user?.customerCode}</span></p>
        <div className="flex gap-3 mt-4">
          <Link to="/portal/book-pickup" className="btn-accent py-2 px-4 text-sm">
            <Truck size={16} /> Book Pickup
          </Link>
          <Link to="/portal/track" className="bg-white/20 hover:bg-white/30 text-white py-2 px-4 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5">
            <MapPin size={16} /> Track Shipment
          </Link>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Shipments', value: shipments?.totalElements || 0, icon: Package, color: 'bg-primary-50 text-primary-600' },
          { label: 'In Transit', value: shipments?.content?.filter((s: any) => s.status === 'IN_TRANSIT').length || 0, icon: Truck, color: 'bg-blue-50 text-blue-600' },
          { label: 'Delivered', value: shipments?.content?.filter((s: any) => s.status === 'DELIVERED').length || 0, icon: TrendingUp, color: 'bg-green-50 text-green-600' },
          { label: 'Countries', value: new Set(shipments?.content?.map((s: any) => s.destinationCountry)).size || 0, icon: MapPin, color: 'bg-purple-50 text-purple-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} />
            </div>
            <div className="text-2xl font-black text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Shipments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Recent Shipments</h2>
          <Link to="/portal/shipments" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {shipments?.content?.length === 0 ? (
          <div className="text-center py-8">
            <Package size={36} className="text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No shipments yet. <Link to="/portal/book-pickup" className="text-primary-600 underline">Book your first pickup</Link></p>
          </div>
        ) : (
          <div className="space-y-3">
            {shipments?.content?.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                <div>
                  <div className="font-mono text-sm font-semibold text-primary-700">{s.shipmentNumber}</div>
                  <div className="text-xs text-gray-500">{s.destinationCountryFlag} {s.destinationCountry} · {s.weight} kg</div>
                </div>
                <span className={`badge text-xs ${STATUS_COLORS[s.status] || 'bg-gray-100 text-gray-700'}`}>
                  {s.status?.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
