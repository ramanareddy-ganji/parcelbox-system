import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Truck, Wifi, WifiOff, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CourierPartnersPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-courier-partners'],
    queryFn: () => adminApi.getCourierPartners()
  })
  const partners = data?.data?.data?.content || []

  const syncTracking = async (shipmentId: number) => {
    try {
      await adminApi.syncTracking(shipmentId)
      toast.success('Tracking sync initiated')
    } catch {
      toast.error('Sync failed')
    }
  }

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Courier Partner Integration</h1>
        <p className="text-gray-500 text-sm mt-1">Manage DHL, FedEx, UPS, Aramex, Blue Dart, DTDC, India Post</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.map((p: any) => (
            <div key={p.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Truck size={20} className="text-gray-600" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{p.name}</div>
                    <div className="text-xs text-gray-500 font-mono">{p.code}</div>
                  </div>
                </div>
                <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                  p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {p.isActive ? <Wifi size={11} /> : <WifiOff size={11} />}
                  {p.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {p.website && (
                <a href={p.website} target="_blank" rel="noreferrer"
                  className="text-xs text-primary-600 hover:underline">{p.website}</a>
              )}
              <div className="flex gap-2 mt-3">
                <button className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs hover:bg-gray-200 transition-all">
                  <Settings size={13} /> Configure API
                </button>
              </div>
            </div>
          ))}
          {partners.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-400">No courier partners found</div>
          )}
        </div>
      )}

      <div className="card bg-blue-50 border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-2">Integration Status</h3>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• API integration framework is ready for DHL, FedEx, UPS, Aramex, Blue Dart, DTDC, India Post</p>
          <p>• Configure API keys and secrets for each partner through the Configure API button</p>
          <p>• Enable tracking sync, label generation and cancellation per partner</p>
          <p>• Circuit breaker (Resilience4j) protects against partner API failures</p>
        </div>
      </div>
    </div>
  )
}
