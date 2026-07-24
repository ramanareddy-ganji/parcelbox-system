import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Download, TrendingUp, Package, Users, DollarSign, Calendar } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import toast from 'react-hot-toast'

function StatCard({ label, value, sub, color }: any) {
  return (
    <div className="card">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-black mt-1 ${color || 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function ReportsPage() {
  const [from, setFrom] = useState('2024-01-01T00:00:00')
  const [to, setTo] = useState('2099-12-31T23:59:59')

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', from, to],
    queryFn: () => adminApi.getAnalytics(from, to)
  })
  const { data: dashData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => adminApi.getDashboard()
  })

  const summary = analytics?.data?.data
  const dash = dashData?.data?.data
  const monthly = dash?.monthlyData || []

  const downloadShipments = async () => {
    try {
      const res = await adminApi.downloadShipmentsExcel(from, to)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'shipments.xlsx'; a.click()
      toast.success('Shipments Excel downloaded')
    } catch { toast.error('Download failed') }
  }

  const downloadPayments = async () => {
    try {
      const res = await adminApi.downloadPaymentsExcel(from, to)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'payments.xlsx'; a.click()
      toast.success('Payments Excel downloaded')
    } catch { toast.error('Download failed') }
  }

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Revenue, shipments, customers overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadShipments}
            className="btn-secondary flex items-center gap-2 text-sm px-4 py-2">
            <Download size={15} /> Shipments Excel
          </button>
          <button onClick={downloadPayments}
            className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <Download size={15} /> Payments Excel
          </button>
        </div>
      </div>

      {/* Date range filter */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">From</label>
            <input type="date" className="input-field text-sm px-3 py-2"
              value={from.split('T')[0]}
              onChange={e => setFrom(e.target.value + 'T00:00:00')} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">To</label>
            <input type="date" className="input-field text-sm px-3 py-2"
              value={to === '2099-12-31T23:59:59' ? '' : to.split('T')[0]}
              onChange={e => setTo(e.target.value + 'T23:59:59')} />
          </div>
        </div>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Shipments" value={summary.totalShipments} color="text-primary-700" />
          <StatCard label="Total Revenue" value={`₹${Number(summary.totalRevenue).toLocaleString('en-IN')}`} color="text-green-700" />
          <StatCard label="Total Customers" value={summary.totalCustomers} color="text-blue-700" />
          <StatCard label="Pending Pickups" value={summary.pendingPickups} color="text-yellow-700" />
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Monthly Revenue (₹)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Monthly Shipments</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} dot={{ r: 4 }} name="Shipments" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status breakdown */}
      {dash?.shipmentsByStatus && Object.keys(dash.shipmentsByStatus).length > 0 && (
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Shipment Status Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(dash.shipmentsByStatus).map(([status, count]) => (
              <div key={status} className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="text-xl font-black text-gray-900">{count as number}</div>
                <div className="text-xs text-gray-500 mt-1">{status.replace(/_/g, ' ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
