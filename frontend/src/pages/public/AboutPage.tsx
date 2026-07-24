import { motion } from 'framer-motion'
import { Package, Target, Eye, Heart, Award, Users, Globe, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <div className="page-transition">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-800 to-primary-700 py-20 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Package size={48} className="mx-auto mb-4 text-accent-400" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About Parcel Box</h1>
          <p className="text-xl text-primary-200 leading-relaxed">
            Guntur's premier international courier service, trusted by thousands since over a decade
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Story</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Parcel Box International Couriers was founded with a simple mission: to make international shipping accessible, affordable, and reliable for everyone in Guntur and the surrounding regions.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                We started as a small courier service and have grown to serve thousands of customers across India, helping them connect with family, friends, and businesses across 50+ countries worldwide.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Our partnership with global logistics giants like FedEx, DHL, and UPS ensures your parcels are in safe hands, while our local expertise means personalized service that large companies can't match.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '10+', label: 'Years Experience', icon: Award },
                { value: '50+', label: 'Countries Served', icon: Globe },
                { value: '25,000+', label: 'Happy Customers', icon: Users },
                { value: '100K+', label: 'Parcels Delivered', icon: Package },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label} className="card text-center">
                  <Icon size={28} className="text-primary-600 mx-auto mb-2" />
                  <div className="text-2xl font-black text-gray-900">{value}</div>
                  <div className="text-xs text-gray-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Our Foundation</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Target, title: 'Our Mission', color: 'text-primary-600 bg-primary-50',
                desc: 'To provide world-class international courier services from Guntur, making global connectivity affordable and reliable for individuals and businesses alike.' },
              { icon: Eye, title: 'Our Vision', color: 'text-green-600 bg-green-50',
                desc: 'To be the most trusted and preferred international courier company in Andhra Pradesh, known for speed, reliability, and customer-first approach.' },
              { icon: Heart, title: 'Our Values', color: 'text-accent-600 bg-accent-50',
                desc: 'Integrity, Reliability, Customer Focus, Innovation, and Excellence in every shipment. We treat every parcel as if it were our own.' },
            ].map(({ icon: Icon, title, color, desc }) => (
              <motion.div key={title} whileHover={{ y: -4 }} className="card-hover text-center">
                <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <Icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Visit Us</h2>
          <div className="card inline-block text-left">
            <div className="flex items-start gap-3">
              <MapPin size={20} className="text-primary-600 mt-1" />
              <div>
                <div className="font-semibold text-gray-900">Parcel Box International Couriers</div>
                <div className="text-gray-600 text-sm mt-1">9-11-677, 11th Lane Extension,<br />Syamalanagar, Guntur - 522006,<br />Andhra Pradesh, India</div>
                <div className="text-sm mt-2">📞 9640314444 / 9640316666</div>
                <div className="text-sm">✉️ parcelboxcourier@gmail.com</div>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <Link to="/contact" className="btn-primary inline-flex">Get In Touch</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
