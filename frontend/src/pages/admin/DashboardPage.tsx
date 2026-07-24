import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Package, Users, DollarSign, Truck, MessageSquare, TrendingUp, Activity } from 'lucide-react'
import { motion } from 'framer-motion'

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b', PICKUP_SCHEDULED: '#6366f1', PICKED_UP: '#8b5cf6',
  IN_TRANSIT: '#3b82f6', CUSTOMS_CLEARANCE: '#f97316', ARRIVED: '#14b8a6',
  OUT_FOR_DELIVERY: '#a855f7', DELIVERED: '#22c55e', RETURNED: '#ef4444', CANCELLED: '#6b7280',
}

function StatCard({ title, value, subtitle, icon: Icon, color }: any) {
  return (
    <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-2xl font-black text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => adminApi.getDashboard() })
  const stats = data?.data?.data

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full"></div>
    </div>
  )

  const shipmentsByStatus = stats?.shipmentsByStatus || {}
  const pieData = Object.entries(shipmentsByStatus).map(([name, value]) => ({ name, value }))
  const monthlyData = stats?.monthlyData || []

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Parcel Box International Couriers — Overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Shipments" value={stats?.totalShipments?.toLocaleString()} subtitle="All time" icon={Package} color="bg-primary-600" />
        <StatCard title="Active Shipments" value={stats?.activeShipments?.toLocaleString()} subtitle="In progress" icon={Activity} color="bg-indigo-600" />
        <StatCard title="Total Customers" value={stats?.totalCustomers?.toLocaleString()} subtitle={`+${stats?.newCustomersThisMonth} this month`} icon={Users} color="bg-green-600" />
        <StatCard title="Monthly Revenue" value={`₹${stats?.revenueThisMonth?.toLocaleString('en-IN') || 0}`} subtitle="This month" icon={DollarSign} color="bg-accent-500" />
        <StatCard title="Delivered" value={stats?.deliveredShipments?.toLocaleString()} subtitle="Successfully" icon={TrendingUp} color="bg-teal-600" />
        <StatCard title="Pending Pickups" value={stats?.pendingPickups?.toLocaleString()} subtitle="Awaiting" icon={Truck} color="bg-yellow-500" />
        <StatCard title="Unread Messages" value={stats?.unreadMessages?.toLocaleString()} subtitle="Contact messages" icon={MessageSquare} color="bg-purple-600" />
        <StatCard title="Total Revenue" value={`₹${stats?.totalRevenue?.toLocaleString('en-IN') || 0}`} subtitle="All time" icon={DollarSign} color="bg-rose-600" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Monthly Revenue (₹)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`₹${v?.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Shipment Status Distribution</h2>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                    {pieData.map((_: any, i: number) => (
                      <Cell key={i} fill={STATUS_COLORS[_.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5">
                {pieData.slice(0, 8).map(({ name, value }: any) => (
                  <div key={name} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: STATUS_COLORS[name] || '#94a3b8' }}></div>
                    <span className="text-gray-600">{name.replace(/_/g, ' ')}</span>
                    <span className="ml-auto font-bold text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">No shipment data yet</div>
          )}
        </div>
      </div>
    </div>
  )
}
