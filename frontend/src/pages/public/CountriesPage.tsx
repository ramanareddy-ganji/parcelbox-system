import { useQuery } from '@tanstack/react-query'
import { publicApi } from '../../services/api'
import { motion } from 'framer-motion'
import { Globe2, Clock, Link as LinkIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CountriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['all-countries'],
    queryFn: () => publicApi.getCountries().then(r => r.data.data),
  })
  const countries: any[] = data || []

  const continents = [...new Set(countries.map((c: any) => c.continent))].filter(Boolean)

  return (
    <div className="page-transition">
      <section className="bg-gradient-to-r from-primary-800 to-primary-700 py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Globe2 size={40} className="mx-auto mb-4 text-accent-400" />
          <h1 className="text-4xl font-bold mb-3">Countries We Serve</h1>
          <p className="text-primary-200">Delivering to {countries.length}+ countries and destinations worldwide</p>
        </div>
      </section>

      <section className="py-14 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          {isLoading ? (
            <div className="flex justify-center h-40 items-center">
              <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full" />
            </div>
          ) : (
            continents.map(continent => (
              <div key={continent} className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-primary-600 rounded-full"></span>
                  {continent}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {countries.filter((c: any) => c.continent === continent).map((c: any) => (
                    <motion.div key={c.id} whileHover={{ scale: 1.03 }}
                      className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                      <div className="text-3xl mb-2">{c.flagEmoji}</div>
                      <div className="font-semibold text-sm text-gray-900">{c.name}</div>
                      <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock size={10} />
                        {c.deliveryDaysMin}–{c.deliveryDaysMax} days
                      </div>
                      {c.popular && <span className="badge bg-accent-50 text-accent-600 text-xs mt-1">Popular</span>}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))
          )}

          <div className="text-center mt-8 p-6 bg-primary-50 rounded-2xl">
            <p className="text-gray-700 mb-3">Don't see your country? We deliver to many more!</p>
            <Link to="/contact" className="btn-primary inline-flex">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
