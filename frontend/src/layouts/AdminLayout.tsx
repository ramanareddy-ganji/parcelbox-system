import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard, Package, Users, MapPin, Globe,
  DollarSign, MessageSquare, Star, Settings, LogOut,
  Menu, X, Shield, Truck, CreditCard, Tag, Link2,
  FileText, Bell, BarChart3, UserCheck, Building2,
  ChevronDown, ChevronRight
} from 'lucide-react'
import { useState } from 'react'

type NavGroup = {
  label: string
  icon: any
  children: { to: string; label: string; icon: any }[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    children: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Operations',
    icon: Package,
    children: [
      { to: '/admin/shipments', label: 'Shipments', icon: Package },
      { to: '/admin/pickups', label: 'Pickups', icon: Truck },
      { to: '/admin/tracking', label: 'Tracking', icon: MapPin },
    ],
  },
  {
    label: 'Finance',
    icon: CreditCard,
    children: [
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
      { to: '/admin/coupons', label: 'Coupons', icon: Tag },
      { to: '/admin/pricing', label: 'Pricing', icon: DollarSign },
    ],
  },
  {
    label: 'Customers & CRM',
    icon: Users,
    children: [
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
      { to: '/admin/testimonials', label: 'Testimonials', icon: Star },
    ],
  },
  {
    label: 'Network',
    icon: Link2,
    children: [
      { to: '/admin/courier-partners', label: 'Courier Partners', icon: Link2 },
      { to: '/admin/countries', label: 'Countries', icon: Globe },
    ],
  },
  {
    label: 'Team',
    icon: UserCheck,
    children: [
      { to: '/admin/employees', label: 'Employees', icon: UserCheck },
      { to: '/admin/branches', label: 'Branches', icon: Building2 },
    ],
  },
  {
    label: 'Website',
    icon: FileText,
    children: [
      { to: '/admin/cms', label: 'CMS Pages', icon: FileText },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    label: 'System',
    icon: Settings,
    children: [
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const handleLogout = () => { logout(); navigate('/login') }
  const toggleGroup = (label: string) =>
    setCollapsed(c => ({ ...c, [label]: !c[label] }))

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>

        {/* Logo */}
        <div className="p-5 border-b border-slate-700 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Shield size={15} />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight">ParcelBox</div>
              <div className="text-[10px] text-slate-400 leading-tight">Admin Panel</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded hover:bg-slate-700">
            <X size={16} />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-3 mx-3 mt-3 bg-slate-800 rounded-xl shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{user?.firstName} {user?.lastName}</div>
              <div className="text-[10px] text-slate-400">{user?.role?.replace('ROLE_', '')}</div>
            </div>
          </div>
        </div>

        {/* Nav groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navGroups.map(group => {
            const isOpen = !collapsed[group.label]
            const GroupIcon = group.icon
            return (
              <div key={group.label}>
                <button
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all text-xs font-semibold uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <GroupIcon size={14} />
                    {group.label}
                  </span>
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </button>
                {isOpen && (
                  <div className="mt-0.5 space-y-0.5">
                    {group.children.map(({ to, label, icon: Icon }) => (
                      <NavLink key={to} to={to} end={to === '/admin'}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ml-2 ${
                            isActive
                              ? 'bg-primary-600 text-white font-medium'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`}>
                        <Icon size={15} />
                        {label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-700 shrink-0">
          <button onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-slate-800 transition-all">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3.5">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded hover:bg-gray-100">
              <Menu size={20} />
            </button>
            <div className="text-sm text-gray-500 hidden lg:block">
              Parcel Box International Couriers — Enterprise Admin
            </div>
            <div className="text-xs text-gray-400 ml-auto">
              v2.0.0
            </div>
          </div>
        </header>
        <main className="flex-grow p-4 lg:p-6 page-transition overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
