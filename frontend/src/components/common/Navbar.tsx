import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useState } from 'react'
import { Menu, X, Package, Phone, MapPin } from 'lucide-react'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/countries', label: 'Countries' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/track', label: 'Track' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { isAuthenticated, isAdmin, user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled] = useState(false)

  return (
    <>
      {/* Top bar */}
      <div className="bg-primary-900 text-white text-xs py-2 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1"><Phone size={11} /> +91 9640314444 / 9640316666</span>
            <span className="flex items-center gap-1"><MapPin size={11} /> Syamalanagar, Guntur - 522006</span>
          </div>
          <span className="text-primary-200">parcelboxcourier@gmail.com</span>
        </div>
      </div>

      {/* Main navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow-md">
                <Package className="text-white" size={20} />
              </div>
              <div>
                <div className="font-bold text-primary-800 leading-tight text-sm">Parcel Box</div>
                <div className="text-[10px] text-gray-500 leading-tight">International Couriers</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(({ to, label }) => (
                <NavLink key={to} to={to} end={to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium transition-all
                    ${isActive ? 'text-primary-700 bg-primary-50' : 'text-gray-600 hover:text-primary-700 hover:bg-gray-50'}`
                  }>
                  {label}
                </NavLink>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link to={isAdmin ? '/admin' : '/portal'}
                    className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-all">
                    {isAdmin ? 'Admin Panel' : 'My Portal'}
                  </Link>
                </div>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-700 transition-all">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white shadow-lg animate-slide-down">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(({ to, label }) => (
                <NavLink key={to} to={to} end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`
                  }>
                  {label}
                </NavLink>
              ))}
              <div className="pt-4 border-t border-gray-100">
                {isAuthenticated ? (
                  <Link to={isAdmin ? '/admin' : '/portal'} onClick={() => setMobileOpen(false)}
                    className="block text-center btn-primary w-full justify-center">
                    {isAdmin ? 'Admin Panel' : 'My Portal'}
                  </Link>
                ) : (
                  <div className="flex gap-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center btn-secondary">Sign In</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center btn-primary">Register</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
