import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plane, Ship, Truck, Globe, Package, ArrowRight, CheckCircle,
  MapPin, Phone, Star, Clock, Shield, ChevronRight, Zap
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '../../services/api'
import CountUp from '../../components/common/CountUp'
import TrackWidget from '../../components/common/TrackWidget'

const services = [
  { icon: '📄', title: 'Documents', desc: 'Passports, certificates, legal docs' },
  { icon: '💊', title: 'Medicines', desc: 'Temperature-controlled handling' },
  { icon: '👗', title: 'Clothes', desc: 'Garments and fashion items' },
  { icon: '📱', title: 'Electronics', desc: 'Gadgets, laptops, phones' },
  { icon: '🎁', title: 'Gifts', desc: 'Special packages and hampers' },
  { icon: '🧳', title: 'Excess Baggage', desc: 'Extra luggage handling' },
  { icon: '🏠', title: 'Household', desc: 'Home goods, furniture parts' },
  { icon: '📦', title: 'Commercial', desc: 'Business cargo and goods' },
]

const partners = [
  { name: 'FedEx', color: 'bg-purple-100 text-purple-700' },
  { name: 'DHL', color: 'bg-yellow-100 text-yellow-700' },
  { name: 'UPS', color: 'bg-amber-100 text-amber-700' },
  { name: 'Aramex', color: 'bg-red-100 text-red-700' },
  { name: 'Blue Dart', color: 'bg-blue-100 text-blue-700' },
  { name: 'DTDC', color: 'bg-green-100 text-green-700' },
]

const whyUs = [
  { icon: Clock, title: 'Express Delivery', desc: 'Fastest international courier service from Guntur to 50+ countries' },
  { icon: Shield, title: 'Safe & Insured', desc: 'All shipments are carefully handled and insured for your peace of mind' },
  { icon: MapPin, title: 'Real-time Tracking', desc: 'Track your parcel at every step from pickup to final delivery' },
  { icon: Zap, title: 'Doorstep Pickup', desc: 'We pick up from your home or office at your chosen time' },
]

const process = [
  { step: '01', title: 'Book Pickup', desc: 'Schedule online or call us' },
  { step: '02', title: 'We Collect', desc: 'Our agent picks up from you' },
  { step: '03', title: 'We Ship', desc: 'Via our courier partners' },
  { step: '04', title: 'Delivered', desc: 'To your recipient\'s door' },
]

export default function HomePage() {
  const { data: testimonials } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => publicApi.getTestimonials().then(r => r.data.data),
  })

  const { data: countries } = useQuery({
    queryKey: ['popular-countries'],
    queryFn: () => publicApi.getPopularCountries().then(r => r.data.data),
  })

  return (
    <div className="page-transition">
      {/* HERO */}
      <section className="relative min-h-[90vh] bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10" />
        {/* Decorative blobs */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-accent-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary-400/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-white/20">
              <Plane size={12} /> Trusted International Courier from Guntur
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
              The Best Way For Your<br />
              <span className="text-accent-400">International Courier</span><br />
              Needs
            </h1>
            <p className="text-primary-200 text-lg mb-8 max-w-lg leading-relaxed">
              Ship parcels, documents, and packages to 50+ countries worldwide. Fast, reliable, and affordable international courier service from Guntur.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/portal/book-pickup" className="btn-accent text-base py-3 px-6">
                <Truck size={18} /> Book Pickup
              </Link>
              <Link to="/track" className="btn-secondary text-base py-3 px-6 border-white/30 text-white hover:bg-white hover:text-primary-700">
                <MapPin size={18} /> Track Shipment
              </Link>
              <Link to="/pricing" className="text-primary-200 hover:text-white text-sm font-medium py-3 px-2 flex items-center gap-1 transition-colors">
                Get a Quote <ChevronRight size={14} />
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2 }}>
            <TrackWidget />
          </motion.div>
        </div>

        {/* Stats bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/10 backdrop-blur-sm border-t border-white/20">
          <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            {[
              { value: 50, suffix: '+', label: 'Countries Served' },
              { value: 25000, suffix: '+', label: 'Happy Customers' },
              { value: 100000, suffix: '+', label: 'Parcels Delivered' },
              { value: 10, suffix: '+', label: 'Years Experience' },
            ].map(({ value, suffix, label }) => (
              <div key={label}>
                <div className="text-2xl font-bold text-accent-400">
                  <CountUp end={value} />{suffix}
                </div>
                <div className="text-xs text-primary-200">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-accent-600 font-semibold text-sm uppercase tracking-wider mb-2">What We Ship</p>
            <h2 className="section-title">We Ship <span className="text-gradient">Everything</span></h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              From documents to excess baggage — we handle all types of international shipments with care
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {services.map(({ icon, title, desc }) => (
              <motion.div key={title}
                whileHover={{ y: -4, scale: 1.02 }}
                className="card-hover text-center cursor-pointer group">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-xs text-gray-500">{desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/services" className="btn-primary inline-flex">
              View All Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* COUNTRIES */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-accent-600 font-semibold text-sm uppercase tracking-wider mb-2">Global Reach</p>
            <h2 className="section-title">We Deliver To <span className="text-gradient">50+ Countries</span></h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {(countries || []).slice(0, 10).map((c: any) => (
              <motion.div key={c.id} whileHover={{ scale: 1.04 }}
                className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer">
                <div className="text-3xl mb-2">{c.flagEmoji}</div>
                <div className="font-semibold text-sm text-gray-800">{c.name}</div>
                <div className="text-xs text-gray-500 mt-1">{c.deliveryDaysMin}–{c.deliveryDaysMax} days</div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/countries" className="btn-secondary inline-flex">
              View All Countries <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-accent-600 font-semibold text-sm uppercase tracking-wider mb-2">Why Choose Us</p>
              <h2 className="section-title mb-4">Guntur's Most Trusted <span className="text-gradient">International Courier</span></h2>
              <p className="text-gray-600 mb-8">
                With over a decade of experience in international logistics, Parcel Box has built a reputation for reliability, speed, and exceptional customer service.
              </p>
              <div className="space-y-4">
                {whyUs.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{title}</h4>
                      <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/register" className="btn-primary mt-8 inline-flex">
                Open Free Account <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {process.map(({ step, title, desc }) => (
                <div key={step} className="bg-gradient-to-br from-primary-50 to-white border border-primary-100 rounded-2xl p-6">
                  <div className="text-3xl font-black text-primary-200 mb-3">{step}</div>
                  <h4 className="font-bold text-gray-900 mb-1">{title}</h4>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COURIER PARTNERS */}
      <section className="py-14 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-center text-sm text-gray-500 mb-8 font-medium uppercase tracking-wider">Our Courier Partners</p>
          <div className="flex flex-wrap justify-center gap-4">
            {partners.map(({ name, color }) => (
              <div key={name} className={`px-6 py-3 ${color} rounded-xl font-bold text-sm shadow-sm`}>
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-accent-600 font-semibold text-sm uppercase tracking-wider mb-2">Testimonials</p>
            <h2 className="section-title">What Our <span className="text-gradient">Customers Say</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {(testimonials || []).slice(0, 6).map((t: any) => (
              <motion.div key={t.id} whileHover={{ y: -3 }} className="card-hover">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{t.message}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-xs font-bold text-primary-700">
                    {t.customerName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900">{t.customerName}</div>
                    <div className="text-xs text-gray-500">{t.companyName || t.country}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-16 bg-gradient-to-r from-primary-700 via-primary-800 to-primary-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Ship Internationally?
          </h2>
          <p className="text-primary-200 mb-8 text-lg">
            Join 25,000+ happy customers who trust ParcelBox for their international shipping needs
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="btn-accent text-base py-3 px-8">
              Start Shipping Today <ArrowRight size={18} />
            </Link>
            <a href="tel:+919640314444"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/30 rounded-xl px-8 py-3 text-base font-medium transition-all">
              <Phone size={18} /> Call Us Now
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
