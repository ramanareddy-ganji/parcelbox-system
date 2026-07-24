import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard, Package, Truck, MapPin, Calculator,
  User, Bell, LogOut, Menu, X, CreditCard, ChevronRight
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/portal',               icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/portal/shipments',     icon: Package,         label: 'My Shipments' },
  { to: '/portal/book-pickup',   icon: Truck,           label: 'Book Pickup' },
  { to: '/portal/track',         icon: MapPin,          label: 'Track Shipment' },
  { to: '/portal/quote',         icon: Calculator,      label: 'Get Quote' },
  { to: '/portal/payments',      icon: CreditCard,      label: 'Payments' },
  { to: '/portal/notifications', icon: Bell,            label: 'Notifications' },
  { to: '/portal/profile',       icon: User,            label: 'Profile' },
]

export default function CustomerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-bold text-primary-700">ParcelBox</div>
                <div className="text-xs text-gray-500">Customer Portal</div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded-lg hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 m-4 bg-primary-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-sm text-gray-900">{user?.firstName} {user?.lastName}</div>
                <div className="text-xs text-gray-500">{user?.customerCode}</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-grow px-4 space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} end={to === '/portal'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                  ${isActive ? 'bg-primary-600 text-white shadow-md' : 'text-gray-600 hover:bg-primary-50 hover:text-primary-700'}`
                }>
                <Icon size={18} />
                {label}
                {to === '/portal' && <ChevronRight size={14} className="ml-auto" />}
              </NavLink>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-100">
            <button onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all">
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3.5">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
              <Menu size={20} />
            </button>
            <div className="ml-auto flex items-center gap-2">
              <Link to="/portal/notifications"
                className="relative p-2 rounded-lg hover:bg-gray-100">
                <Bell size={20} className="text-gray-600" />
              </Link>
              <div className="text-sm text-gray-600 pl-2">
                Hello, <span className="font-semibold text-primary-700">{user?.firstName}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow p-6 page-transition">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
