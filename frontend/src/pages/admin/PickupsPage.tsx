import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi, pickupApi } from '../../services/api'
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  CheckCircle, XCircle, Truck, Calendar, Eye, UserCheck,
  Package, Clock, X, MapPin, Scale, User, Phone
} from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  ASSIGNED: 'bg-purple-100 text-purple-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
}

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'ASSIGNED', 'COMPLETED', 'CANCELLED']

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function PickupsPage() {
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [tab, setTab] = useState<'all' | 'today'>('all')
  const [detailPickup, setDetailPickup] = useState<any>(null)
  const [assignModal, setAssignModal] = useState<any>(null)
  const [rescheduleModal, setRescheduleModal] = useState<any>(null)
  const [driverId, setDriverId] = useState('')
  const [newDate, setNewDate] = useState('')
  const [newTimeSlot, setNewTimeSlot] = useState('')
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-pickups', page, statusFilter, tab],
    queryFn: () =>
      tab === 'today'
        ? pickupApi.getToday()
        : pickupApi.getAll(page, 20, statusFilter || undefined),
  })

  const { data: driversData } = useQuery({
    queryKey: ['available-drivers'],
    queryFn: () => adminApi.getAvailableDrivers(),
    enabled: !!assignModal,
  })
  const availableDrivers: any[] = driversData?.data?.data || []

  const pickups: any[] =
    tab === 'today'
      ? data?.data?.data || []
      : data?.data?.data?.content || []
  const totalPages: number = data?.data?.data?.totalPages || 0

  const inv = () => qc.invalidateQueries({ queryKey: ['admin-pickups'] })

  const confirmMut = useMutation({
    mutationFn: (id: number) => pickupApi.confirm(id),
    onSuccess: () => { toast.success('Pickup confirmed'); inv() },
    onError: () => toast.error('Failed to confirm'),
  })
  const cancelMut = useMutation({
    mutationFn: (id: number) => pickupApi.cancel(id, 'Cancelled by admin'),
    onSuccess: () => { toast.success('Pickup cancelled'); inv() },
    onError: () => toast.error('Failed to cancel'),
  })
  const completeMut = useMutation({
    mutationFn: (id: number) => pickupApi.complete(id),
    onSuccess: () => { toast.success('Pickup completed'); inv() },
    onError: () => toast.error('Failed to complete'),
  })
  const assignMut = useMutation({
    mutationFn: ({ id, dId }: { id: number; dId: number }) =>
      pickupApi.assignDriver(id, dId),
    onSuccess: () => {
      toast.success('Driver assigned')
      setAssignModal(null)
      setDriverId('')
      inv()
    },
    onError: () => toast.error('Failed to assign driver'),
  })
  const rescheduleMut = useMutation({
    mutationFn: ({ id, date, slot }: { id: number; date: string; slot: string }) =>
      pickupApi.reschedule(id, date, slot || undefined),
    onSuccess: () => {
      toast.success('Pickup rescheduled')
      setRescheduleModal(null)
      setNewDate('')
      setNewTimeSlot('')
      inv()
    },
    onError: () => toast.error('Failed to reschedule'),
  })

  // Compute summary counts from current page data
  const counts = STATUSES.filter(Boolean).reduce<Record<string, number>>((acc, s) => {
    acc[s] = pickups.filter((p: any) => p.status === s).length
    return acc
  }, {})

  return (
    <div className="space-y-6 page-transition">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900">Pickup Management</h1>
        <p className="text-gray-500 text-sm mt-1">Manage all pickup requests, assignments and routes</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Pending', key: 'PENDING', icon: Clock, color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { label: 'Confirmed', key: 'CONFIRMED', icon: CheckCircle, color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Assigned', key: 'ASSIGNED', icon: UserCheck, color: 'bg-purple-50 border-purple-200 text-purple-700' },
          { label: 'Completed', key: 'COMPLETED', icon: Truck, color: 'bg-green-50 border-green-200 text-green-700' },
          { label: 'Cancelled', key: 'CANCELLED', icon: XCircle, color: 'bg-gray-50 border-gray-200 text-gray-500' },
        ].map(({ label, key, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => { setStatusFilter(key); setTab('all'); setPage(0) }}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all hover:shadow-sm ${color} ${statusFilter === key ? 'ring-2 ring-offset-1 ring-current' : ''}`}
          >
            <Icon size={15} className="shrink-0" />
            <span className="truncate">{label}</span>
            <span className="ml-auto font-bold">{counts[key] ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['all', 'today'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t === 'all' ? 'All Pickups' : "Today's Pickups"}
          </button>
        ))}
      </div>

      {/* Status filter (all tab only) */}
      {tab === 'all' && (
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(0) }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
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
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Request #</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Pickup Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Time Slot</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Service</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Weight</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Pickup Person</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Driver</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {pickups.length === 0 && (
                  <tr>
                    <td colSpan={10} className="text-center py-14 text-gray-400">
                      <Package size={32} className="mx-auto mb-2 opacity-30" />
                      No pickups found
                    </td>
                  </tr>
                )}
                {pickups.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-primary-700">{p.requestNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 text-xs">
                        {p.customer?.user
                          ? `${p.customer.user.firstName} ${p.customer.user.lastName}`
                          : p.customerName || '—'}
                      </div>
                      {p.customer?.customerCode && (
                        <div className="text-[10px] text-gray-400">{p.customer.customerCode}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{p.pickupDate}</td>
                    <td className="px-4 py-3 text-gray-500">{p.pickupTimeSlot || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        p.serviceType === 'EXPRESS'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {p.serviceType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{p.weight ? `${p.weight} kg` : '—'}</td>
                    <td className="px-4 py-3">
                      {p.pickupPersonName ? (
                        <div>
                          <div className="text-xs font-medium text-gray-800 flex items-center gap-1">
                            <User size={11} className="text-blue-500" />{p.pickupPersonName}
                          </div>
                          {p.pickupPersonPhone && (
                            <div className="text-[10px] text-gray-500 flex items-center gap-1">
                              <Phone size={9} />{p.pickupPersonPhone}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.driver
                        ? <span className="text-xs text-purple-700 font-medium">{p.driver.name || `Driver #${p.driver.id}`}</span>
                        : <span className="text-xs text-gray-400">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] || 'bg-gray-100 text-gray-600'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {/* View */}
                        <button onClick={() => setDetailPickup(p)}
                          className="p-1.5 text-gray-500 hover:bg-gray-100 rounded" title="View details">
                          <Eye size={14} />
                        </button>
                        {/* Confirm (PENDING only) */}
                        {p.status === 'PENDING' && (
                          <button onClick={() => confirmMut.mutate(p.id)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded" title="Confirm">
                            <CheckCircle size={14} />
                          </button>
                        )}
                        {/* Assign Driver (CONFIRMED only) */}
                        {p.status === 'CONFIRMED' && (
                          <button onClick={() => setAssignModal(p)}
                            className="p-1.5 text-purple-600 hover:bg-purple-50 rounded" title="Assign driver">
                            <UserCheck size={14} />
                          </button>
                        )}
                        {/* Complete (CONFIRMED or ASSIGNED) */}
                        {(p.status === 'CONFIRMED' || p.status === 'ASSIGNED') && (
                          <button onClick={() => completeMut.mutate(p.id)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Mark complete">
                            <Truck size={14} />
                          </button>
                        )}
                        {/* Reschedule (not CANCELLED/COMPLETED) */}
                        {p.status !== 'CANCELLED' && p.status !== 'COMPLETED' && (
                          <button onClick={() => { setRescheduleModal(p); setNewDate(p.pickupDate); setNewTimeSlot(p.pickupTimeSlot || '') }}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded" title="Reschedule">
                            <Calendar size={14} />
                          </button>
                        )}
                        {/* Cancel */}
                        {p.status !== 'CANCELLED' && p.status !== 'COMPLETED' && (
                          <button onClick={() => cancelMut.mutate(p.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Cancel">
                            <XCircle size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {tab === 'all' && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">Page {page + 1} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                className="px-3 py-1 text-sm border rounded disabled:opacity-40">Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                className="px-3 py-1 text-sm border rounded disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailPickup && (
        <Modal title={`Pickup — ${detailPickup.requestNumber}`} onClose={() => setDetailPickup(null)}>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><User size={11} /> Customer</p>
                <p className="font-medium">
                  {detailPickup.customer?.user
                    ? `${detailPickup.customer.user.firstName} ${detailPickup.customer.user.lastName}`
                    : detailPickup.customerName || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Status</p>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[detailPickup.status]}`}>
                  {detailPickup.status}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Calendar size={11} /> Pickup Date</p>
                <p className="font-medium">{detailPickup.pickupDate}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Clock size={11} /> Time Slot</p>
                <p className="font-medium">{detailPickup.pickupTimeSlot || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Service Type</p>
                <p className="font-medium">{detailPickup.serviceType}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Scale size={11} /> Weight</p>
                <p className="font-medium">{detailPickup.weight ? `${detailPickup.weight} kg` : '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Parcel Type</p>
                <p className="font-medium">{detailPickup.parcelType || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Dimensions (L×W×H cm)</p>
                <p className="font-medium">
                  {detailPickup.length && detailPickup.width && detailPickup.height
                    ? `${detailPickup.length}×${detailPickup.width}×${detailPickup.height}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><MapPin size={11} /> Destination</p>
                <p className="font-medium">{detailPickup.destinationCountry?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><User size={11} className="text-blue-500" /> Pickup Person</p>
                <p className="font-medium">{detailPickup.pickupPersonName || '—'}</p>
                {detailPickup.pickupPersonPhone && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone size={9} />{detailPickup.pickupPersonPhone}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Driver</p>
                <p className="font-medium">
                  {detailPickup.driver
                    ? detailPickup.driver.name || `Driver #${detailPickup.driver.id}`
                    : 'Unassigned'}
                </p>
              </div>
              {detailPickup.quotedPrice && (
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Quoted Price</p>
                  <p className="font-medium">₹{Number(detailPickup.quotedPrice).toLocaleString('en-IN')}</p>
                </div>
              )}
              {detailPickup.estimatedValue && (
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Estimated Value</p>
                  <p className="font-medium">₹{Number(detailPickup.estimatedValue).toLocaleString('en-IN')}</p>
                </div>
              )}
            </div>
            {detailPickup.pickupAddress && (
              <div>
                <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><MapPin size={11} /> Pickup Address</p>
                <p className="text-gray-700 text-xs bg-gray-50 rounded p-2">
                  {[detailPickup.pickupAddress.street, detailPickup.pickupAddress.city,
                    detailPickup.pickupAddress.state, detailPickup.pickupAddress.country]
                    .filter(Boolean).join(', ')}
                </p>
              </div>
            )}
            {detailPickup.description && (
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Description</p>
                <p className="text-gray-700 text-xs bg-gray-50 rounded p-2">{detailPickup.description}</p>
              </div>
            )}
            {detailPickup.specialInstructions && (
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Special Instructions</p>
                <p className="text-gray-700 text-xs bg-gray-50 rounded p-2">{detailPickup.specialInstructions}</p>
              </div>
            )}
            {detailPickup.cancelledReason && (
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Cancellation Reason</p>
                <p className="text-red-600 text-xs bg-red-50 rounded p-2">{detailPickup.cancelledReason}</p>
              </div>
            )}
            <div className="text-right pt-2">
              <button onClick={() => setDetailPickup(null)} className="btn-secondary text-sm">Close</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Assign Driver Modal */}
      {assignModal && (
        <Modal title={`Assign Driver — ${assignModal.requestNumber}`} onClose={() => { setAssignModal(null); setDriverId('') }}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Driver</label>
              {availableDrivers.length === 0 ? (
                <p className="text-sm text-gray-400">No available drivers found</p>
              ) : (
                <select value={driverId} onChange={e => setDriverId(e.target.value)} className="input-field">
                  <option value="">— Select driver —</option>
                  {availableDrivers.map((d: any) => (
                    <option key={d.id} value={d.id}>
                      {d.name} {d.phone ? `· ${d.phone}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => { setAssignModal(null); setDriverId('') }} className="btn-secondary">Cancel</button>
              <button
                onClick={() => assignMut.mutate({ id: assignModal.id, dId: Number(driverId) })}
                disabled={!driverId || assignMut.isPending}
                className="btn-primary disabled:opacity-50"
              >
                Assign Driver
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Reschedule Modal */}
      {rescheduleModal && (
        <Modal title={`Reschedule — ${rescheduleModal.requestNumber}`} onClose={() => setRescheduleModal(null)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Pickup Date</label>
              <input
                type="date"
                value={newDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setNewDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot (optional)</label>
              <select value={newTimeSlot} onChange={e => setNewTimeSlot(e.target.value)} className="input-field">
                <option value="">— Any time —</option>
                <option value="09:00-12:00">Morning (09:00 – 12:00)</option>
                <option value="12:00-15:00">Afternoon (12:00 – 15:00)</option>
                <option value="15:00-18:00">Evening (15:00 – 18:00)</option>
              </select>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setRescheduleModal(null)} className="btn-secondary">Cancel</button>
              <button
                onClick={() => rescheduleMut.mutate({ id: rescheduleModal.id, date: newDate, slot: newTimeSlot })}
                disabled={!newDate || rescheduleMut.isPending}
                className="btn-primary disabled:opacity-50"
              >
                Reschedule
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
