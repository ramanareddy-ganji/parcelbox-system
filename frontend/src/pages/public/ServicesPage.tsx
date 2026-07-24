import { motion } from 'framer-motion'
import { Globe, Package, Clock, Shield, Truck } from 'lucide-react'

export default function ServicesPage() {
  const services = [
    { icon: '📄', title: 'Document Courier', desc: 'Secure and fast delivery of passports, certificates, legal documents, and important papers worldwide.', time: '3-7 days' },
    { icon: '💊', title: 'Medicine & Pharma', desc: 'Special handling for medicines and pharmaceutical products with temperature monitoring.', time: '3-5 days' },
    { icon: '🍱', title: 'Food Items', desc: 'Carefully packed non-perishable food items, spices, and traditional Indian food products.', time: '4-7 days' },
    { icon: '👗', title: 'Clothes & Fashion', desc: 'Garments, sarees, ethnic wear, and fashion items delivered with care.', time: '4-8 days' },
    { icon: '📱', title: 'Electronics', desc: 'Laptops, phones, cameras and gadgets with special protective packaging.', time: '3-7 days' },
    { icon: '🏠', title: 'Household Items', desc: 'Home goods, kitchenware, and household accessories.', time: '5-10 days' },
    { icon: '🎁', title: 'Gifts & Hampers', desc: 'Personal gifts, wedding gifts, festival hampers packaged with love.', time: '3-7 days' },
    { icon: '🎓', title: 'Certificates & Docs', desc: 'Academic certificates, degree certificates, and official documents.', time: '2-5 days' },
    { icon: '🧳', title: 'Excess Baggage', desc: 'Ship your extra luggage and baggage internationally at competitive rates.', time: '5-10 days' },
    { icon: '📦', title: 'Commercial Parcels', desc: 'Business-to-business commercial cargo and wholesale goods.', time: 'Custom' },
  ]

  return (
    <div className="page-transition">
      <section className="bg-gradient-to-r from-primary-800 to-primary-700 py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Package size={40} className="mx-auto mb-4 text-accent-400" />
          <h1 className="text-4xl font-bold mb-3">Our Services</h1>
          <p className="text-primary-200">Comprehensive international courier solutions for all your shipping needs</p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(({ icon, title, desc, time }, i) => (
              <motion.div key={i} className="card-hover"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }} viewport={{ once: true }}>
                <div className="text-4xl mb-4">{icon}</div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-gray-900">{title}</h3>
                  <span className="badge bg-primary-50 text-primary-700 text-xs">{time}</span>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
