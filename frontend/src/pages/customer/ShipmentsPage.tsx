import { useAuth } from '../../contexts/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { customerApi } from '../../services/api'
import { useState } from 'react'
import { Package, ArrowRight, User, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_TRANSIT: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  PICKED_UP: 'bg-indigo-100 text-indigo-700',
}

export default function CustomerShipments() {
  const { user } = useAuth()
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['customer-shipments-full', user?.customerId, page],
    queryFn: () => customerApi.getShipments(user!.customerId!, page, 10),
    enabled: !!user?.customerId,
  })

  const shipments = data?.data?.data

  return (
    <div className="space-y-5 page-transition">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900">My Shipments</h1>
        <Link to="/portal/book-pickup" className="btn-primary text-sm">
          <Package size={16} /> New Pickup
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : shipments?.content?.length === 0 ? (
        <div className="card text-center py-16">
          <Package size={48} className="text-gray-300 mx-auto mb-3" />
          <h3 className="font-bold text-gray-700 mb-2">No shipments yet</h3>
          <p className="text-gray-500 text-sm mb-4">Book your first pickup to get started</p>
          <Link to="/portal/book-pickup" className="btn-primary inline-flex">Book Pickup <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {shipments?.content?.map((s: any) => (
            <div key={s.id} className="card hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono font-bold text-primary-700">{s.shipmentNumber}</span>
                    <span className={`badge text-xs ${STATUS_COLORS[s.status] || 'bg-gray-100 text-gray-700'}`}>
                      {s.status?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 text-xs">To:</span>
                      <p className="font-medium">{s.destinationCountryFlag} {s.destinationCountry}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Recipient:</span>
                      <p className="font-medium">{s.recipientName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Weight:</span>
                      <p className="font-medium">{s.weight} kg</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Service:</span>
                      <p className="font-medium">{s.serviceType}</p>
                    </div>
                  </div>

                  {/* Pickup person info — shown only when pickup is scheduled */}
                  {s.status === 'PICKUP_SCHEDULED' && s.pickupPersonName && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-200 px-3 py-2.5">
                      <User size={15} className="text-blue-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-blue-700 mb-0.5">Pickup Person</p>
                        <p className="text-sm font-medium text-gray-800">{s.pickupPersonName}</p>
                        {s.pickupPersonPhone && (
                          <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                            <Phone size={11} />{s.pickupPersonPhone}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <Link to={`/portal/track/${s.shipmentNumber}`}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 shrink-0">
                  Track <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {shipments && (
            <div className="flex items-center justify-between text-sm text-gray-500 mt-2">
              <span>Page {(shipments.page || 0) + 1} of {shipments.totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={shipments.first}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40">Previous</button>
                <button onClick={() => setPage(p => p + 1)} disabled={shipments.last}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
