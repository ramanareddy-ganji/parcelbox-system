import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Package, Search, Trash2, Edit, User, Phone } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'status-pending',
  IN_TRANSIT: 'status-in_transit',
  DELIVERED: 'status-delivered',
  CANCELLED: 'status-cancelled',
  PICKED_UP: 'status-picked_up',
}

export default function AdminShipments() {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [statusModal, setStatusModal] = useState<any>(null)
  const [newStatus, setNewStatus] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [pickupPersonName, setPickupPersonName] = useState('')
  const [pickupPersonPhone, setPickupPersonPhone] = useState('')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-shipments', page, search],
    queryFn: () => adminApi.getShipments(page, 20, search || undefined),
  })

  const shipments = data?.data?.data

  const handleStatusUpdate = async () => {
    if (!statusModal || !newStatus) return
    try {
      await adminApi.updateShipmentStatus(
        statusModal.id, newStatus, newLocation, undefined,
        newStatus === 'PICKUP_SCHEDULED' ? pickupPersonName : undefined,
        newStatus === 'PICKUP_SCHEDULED' ? pickupPersonPhone : undefined
      )
      toast.success('Status updated successfully')
      setStatusModal(null)
      setPickupPersonName('')
      setPickupPersonPhone('')
      refetch()
    } catch {}
  }

  const openStatusModal = (s: any) => {
    setStatusModal(s)
    setNewStatus(s.status)
    setNewLocation('')
    setPickupPersonName(s.pickupPersonName || '')
    setPickupPersonPhone(s.pickupPersonPhone || '')
  }

  return (
    <div className="space-y-5 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Shipments</h1>
          <p className="text-gray-500 text-sm">Manage all shipments</p>
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              className="input-field pl-9"
              placeholder="Search by shipment number, recipient..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(0) } }}
            />
          </div>
          <button onClick={() => { setSearch(searchInput); setPage(0) }} className="btn-primary">
            <Search size={16} /> Search
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  {['Shipment #', 'Customer', 'Destination', 'Service', 'Weight', 'Status', 'Pickup Person', 'Date', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {shipments?.content?.map((s: any) => (
                  <motion.tr key={s.id} className="hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-primary-700">{s.shipmentNumber}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{s.customerName}</div>
                      <div className="text-xs text-gray-500">{s.customerCode}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {s.destinationCountryFlag} {s.destinationCountry}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${s.serviceType === 'EXPRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                        {s.serviceType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{s.weight} kg</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_COLORS[s.status] || 'badge bg-gray-100 text-gray-700'}`}>
                        {s.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {s.pickupPersonName ? (
                        <div>
                          <div className="text-xs font-medium text-gray-800 flex items-center gap-1">
                            <User size={11} className="text-blue-500" />{s.pickupPersonName}
                          </div>
                          {s.pickupPersonPhone && (
                            <div className="text-[10px] text-gray-500 flex items-center gap-1">
                              <Phone size={9} />{s.pickupPersonPhone}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(s.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openStatusModal(s)}
                          className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600 transition-colors" title="Update status">
                          <Edit size={14} />
                        </button>
                        <button onClick={async () => {
                          if (confirm('Delete this shipment?')) {
                            await adminApi.deleteShipment(s.id); refetch()
                          }
                        }}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {shipments && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
            <span>Page {(shipments.page || 0) + 1} of {shipments.totalPages} · {shipments.totalElements} total</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={shipments.first}
                className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                Previous
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={shipments.last}
                className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status Update Modal */}
      {statusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h3 className="font-bold text-gray-900 mb-4">Update Status: {statusModal.shipmentNumber}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="input-field">
                  {['PENDING', 'PICKUP_SCHEDULED', 'PICKED_UP', 'IN_TRANSIT', 'CUSTOMS_CLEARANCE',
                    'ARRIVED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURNED', 'CANCELLED'].map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input value={newLocation} onChange={e => setNewLocation(e.target.value)}
                  className="input-field" placeholder="e.g. Mumbai, India" />
              </div>

              {/* Pickup person fields — only shown when PICKUP_SCHEDULED */}
              {newStatus === 'PICKUP_SCHEDULED' && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 space-y-3">
                  <p className="text-xs font-semibold text-blue-700 flex items-center gap-1">
                    <User size={13} /> Pickup Person Details
                    <span className="ml-1 text-blue-500 font-normal">(sent to customer via email)</span>
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup Person Name
                    </label>
                    <input
                      value={pickupPersonName}
                      onChange={e => setPickupPersonName(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Ravi Kumar"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pickup Person Mobile
                    </label>
                    <input
                      value={pickupPersonPhone}
                      onChange={e => setPickupPersonPhone(e.target.value)}
                      className="input-field"
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end mt-4">
                <button onClick={() => { setStatusModal(null); setPickupPersonName(''); setPickupPersonPhone('') }} className="btn-secondary">Cancel</button>
                <button onClick={handleStatusUpdate} className="btn-primary">Update Status</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
