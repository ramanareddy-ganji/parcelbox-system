import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import PublicLayout from './layouts/PublicLayout'
import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout from './layouts/AdminLayout'
import LoadingSpinner from './components/common/LoadingSpinner'

// ── Public pages ────────────────────────────────────────────
const HomePage        = lazy(() => import('./pages/public/HomePage'))
const AboutPage       = lazy(() => import('./pages/public/AboutPage'))
const ServicesPage    = lazy(() => import('./pages/public/ServicesPage'))
const CountriesPage   = lazy(() => import('./pages/public/CountriesPage'))
const PricingPage     = lazy(() => import('./pages/public/PricingPage'))
const TrackPage       = lazy(() => import('./pages/public/TrackPage'))
const ContactPage     = lazy(() => import('./pages/public/ContactPage'))
const LoginPage       = lazy(() => import('./pages/public/LoginPage'))
const RegisterPage    = lazy(() => import('./pages/public/RegisterPage'))

// ── Customer portal ──────────────────────────────────────────
const CustomerDashboard      = lazy(() => import('./pages/customer/DashboardPage'))
const CustomerShipments      = lazy(() => import('./pages/customer/ShipmentsPage'))
const CustomerBookPickup     = lazy(() => import('./pages/customer/BookPickupPage'))
const CustomerTrack          = lazy(() => import('./pages/customer/TrackPage'))
const CustomerQuote          = lazy(() => import('./pages/customer/QuotePage'))
const CustomerProfile        = lazy(() => import('./pages/customer/ProfilePage'))
const CustomerPayments       = lazy(() => import('./pages/customer/PaymentsPage'))
const CustomerNotifications  = lazy(() => import('./pages/customer/NotificationsPage'))

// ── Admin panel ───────────────────────────────────────────────
const AdminDashboard        = lazy(() => import('./pages/admin/DashboardPage'))
const AdminShipments        = lazy(() => import('./pages/admin/ShipmentsPage'))
const AdminPickups          = lazy(() => import('./pages/admin/PickupsPage'))
const AdminCustomers        = lazy(() => import('./pages/admin/CustomersPage'))
const AdminTracking         = lazy(() => import('./pages/admin/TrackingPage'))
const AdminCountries        = lazy(() => import('./pages/admin/CountriesPage'))
const AdminPricing          = lazy(() => import('./pages/admin/PricingPage'))
const AdminPayments         = lazy(() => import('./pages/admin/PaymentsPage'))
const AdminCoupons          = lazy(() => import('./pages/admin/CouponsPage'))
const AdminMessages         = lazy(() => import('./pages/admin/MessagesPage'))
const AdminTestimonials     = lazy(() => import('./pages/admin/TestimonialsPage'))
const AdminSettings         = lazy(() => import('./pages/admin/SettingsPage'))
const AdminCourierPartners  = lazy(() => import('./pages/admin/CourierPartnersPage'))
const AdminEmployees        = lazy(() => import('./pages/admin/EmployeesPage'))
const AdminCms              = lazy(() => import('./pages/admin/CmsPage'))
const AdminNotifications    = lazy(() => import('./pages/admin/NotificationsPage'))
const AdminReports          = lazy(() => import('./pages/admin/ReportsPage'))

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* ── Public Routes ── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/countries" element={<CountriesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/track/:trackingNumber" element={<TrackPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* ── Customer Portal ── */}
          <Route element={<ProtectedRoute role="ROLE_CUSTOMER" />}>
            <Route element={<CustomerLayout />}>
              <Route path="/portal"                    element={<CustomerDashboard />} />
              <Route path="/portal/shipments"          element={<CustomerShipments />} />
              <Route path="/portal/book-pickup"        element={<CustomerBookPickup />} />
              <Route path="/portal/track"              element={<CustomerTrack />} />
              <Route path="/portal/track/:trackingNumber" element={<CustomerTrack />} />
              <Route path="/portal/quote"              element={<CustomerQuote />} />
              <Route path="/portal/payments"           element={<CustomerPayments />} />
              <Route path="/portal/notifications"      element={<CustomerNotifications />} />
              <Route path="/portal/profile"            element={<CustomerProfile />} />
            </Route>
          </Route>

          {/* ── Admin Panel ── */}
          <Route element={<ProtectedRoute role="ROLE_ADMIN" allowManager />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin"                     element={<AdminDashboard />} />
              <Route path="/admin/shipments"           element={<AdminShipments />} />
              <Route path="/admin/pickups"             element={<AdminPickups />} />
              <Route path="/admin/tracking"            element={<AdminTracking />} />
              <Route path="/admin/customers"           element={<AdminCustomers />} />
              <Route path="/admin/countries"           element={<AdminCountries />} />
              <Route path="/admin/pricing"             element={<AdminPricing />} />
              <Route path="/admin/payments"            element={<AdminPayments />} />
              <Route path="/admin/coupons"             element={<AdminCoupons />} />
              <Route path="/admin/messages"            element={<AdminMessages />} />
              <Route path="/admin/testimonials"        element={<AdminTestimonials />} />
              <Route path="/admin/courier-partners"    element={<AdminCourierPartners />} />
              <Route path="/admin/employees"           element={<AdminEmployees />} />
              <Route path="/admin/branches"            element={<Navigate to="/admin/employees" replace />} />
              <Route path="/admin/cms"                 element={<AdminCms />} />
              <Route path="/admin/notifications"       element={<AdminNotifications />} />
              <Route path="/admin/reports"             element={<AdminReports />} />
              <Route path="/admin/settings"            element={<AdminSettings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}

export default App
