import { Link } from 'react-router-dom'
import { Package, Phone, Mail, MapPin, Facebook, Instagram, Twitter, Linkedin, ExternalLink } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <Package className="text-white" size={20} />
              </div>
              <div>
                <div className="font-bold text-white text-base">Parcel Box</div>
                <div className="text-xs text-slate-400">International Couriers</div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              The Best Way For Your International Courier Needs. Trusted by thousands of customers across India.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-primary-600 transition-colors">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[['/', 'Home'], ['/about', 'About Us'], ['/services', 'Services'],
                ['/countries', 'Countries'], ['/pricing', 'Pricing'], ['/track', 'Track Shipment'],
                ['/contact', 'Contact']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-slate-400 hover:text-primary-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-white mb-4">Our Services</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {['Express Courier', 'Economy Shipping', 'Document Delivery', 'Parcel Tracking',
                'Excess Baggage', 'Commercial Cargo', 'Insurance', 'Door Pickup'].map(s => (
                <li key={s} className="flex items-center gap-1">
                  <span className="w-1 h-1 bg-accent-500 rounded-full"></span>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <MapPin size={16} className="text-accent-400 shrink-0 mt-0.5" />
                <p className="text-slate-400">9-11-677, 11th Lane Extension, Syamalanagar, Guntur - 522006</p>
              </div>
              <div className="flex gap-3">
                <Phone size={16} className="text-accent-400 shrink-0" />
                <div className="text-slate-400">
                  <a href="tel:+919640314444" className="block hover:text-primary-400">+91 9640314444</a>
                  <a href="tel:+919640316666" className="block hover:text-primary-400">+91 9640316666</a>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail size={16} className="text-accent-400 shrink-0" />
                <a href="mailto:parcelboxcourier@gmail.com" className="text-slate-400 hover:text-primary-400">
                  parcelboxcourier@gmail.com
                </a>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <a href="https://wa.me/919640314444"
              className="mt-5 flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all w-full justify-center">
              <ExternalLink size={14} />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>&copy; {year} Parcel Box International Couriers. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
