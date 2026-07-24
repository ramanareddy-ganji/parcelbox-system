import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '../../services/api'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Calculator, Package, ChevronDown, Loader2, ArrowRight, Info } from 'lucide-react'
import { Link } from 'react-router-dom'

const PARCEL_TYPES = ['DOCUMENT', 'PARCEL', 'MEDICINE', 'ELECTRONICS', 'GIFT', 'CLOTHES', 'FOOD', 'OTHER']

const schema = z.object({
  countryId: z.coerce.number().min(1, 'Select a country'),
  serviceType: z.enum(['EXPRESS', 'ECONOMY', 'STANDARD']),
  parcelType: z.string().min(1),
  weight: z.coerce.number().min(0.1, 'Min 0.1 kg'),
  length: z.coerce.number().optional(),
  width: z.coerce.number().optional(),
  height: z.coerce.number().optional(),
  insuranceRequired: z.boolean().default(false),
  declaredValue: z.coerce.number().optional(),
})
type FormData = z.infer<typeof schema>

export default function PricingPage() {
  const [quote, setQuote] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showDims, setShowDims] = useState(false)

  const { data: countries } = useQuery({
    queryKey: ['public-countries'],
    queryFn: () => publicApi.getCountries().then(r => r.data.data),
  })

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { serviceType: 'ECONOMY', parcelType: 'PARCEL', insuranceRequired: false },
  })
  const insured = watch('insuranceRequired')

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await publicApi.getQuote(data)
      setQuote(res.data.data)
    } catch {
      setQuote(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-transition">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-800 to-primary-700 py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Calculator size={40} className="mx-auto mb-4 text-accent-400" />
          <h1 className="text-4xl font-bold mb-3">Shipping Quote Calculator</h1>
          <p className="text-primary-200">Get instant pricing for international courier service</p>
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Form */}
            <div className="lg:col-span-3">
              <div className="card shadow-lg">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Calculate Your Shipping Cost</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Destination Country *</label>
                    <select {...register('countryId')} className="input-field">
                      <option value="">Select Country</option>
                      {(countries || []).map((c: any) => (
                        <option key={c.id} value={c.id}>
                          {c.flagEmoji} {c.name} ({c.deliveryDaysMin}–{c.deliveryDaysMax} days)
                        </option>
                      ))}
                    </select>
                    {errors.countryId && <p className="text-red-500 text-xs mt-1">{errors.countryId.message}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Service Type *</label>
                      <select {...register('serviceType')} className="input-field">
                        <option value="EXPRESS">⚡ Express</option>
                        <option value="ECONOMY">💰 Economy</option>
                        <option value="STANDARD">📦 Standard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Parcel Type *</label>
                      <select {...register('parcelType')} className="input-field">
                        {PARCEL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Weight (kg) *</label>
                    <input {...register('weight')} type="number" step="0.1" min="0.1" className="input-field" placeholder="e.g. 1.5" />
                    {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight.message}</p>}
                  </div>

                  <button type="button" onClick={() => setShowDims(!showDims)}
                    className="flex items-center gap-2 text-sm text-primary-600 font-medium hover:text-primary-700">
                    <ChevronDown size={16} className={`transition-transform ${showDims ? 'rotate-180' : ''}`} />
                    Add dimensions for volumetric weight
                  </button>

                  {showDims && (
                    <div className="grid grid-cols-3 gap-3">
                      {(['length', 'width', 'height'] as const).map(dim => (
                        <div key={dim}>
                          <label className="block text-xs font-medium text-gray-700 mb-1 capitalize">{dim} (cm)</label>
                          <input {...register(dim)} type="number" step="0.1" className="input-field" placeholder="0" />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="ins" {...register('insuranceRequired')} className="rounded" />
                    <label htmlFor="ins" className="text-sm text-gray-700 cursor-pointer">Add shipment insurance</label>
                  </div>

                  {insured && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Declared Value (₹)</label>
                      <input {...register('declaredValue')} type="number" className="input-field" placeholder="e.g. 5000" />
                    </div>
                  )}

                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Calculator size={18} />}
                    Calculate Price
                  </button>
                </form>
              </div>
            </div>

            {/* Result */}
            <div className="lg:col-span-2">
              <AnimatePresence>
                {quote ? (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                    <div className="card shadow-lg border-2 border-primary-100">
                      <div className="text-center mb-5">
                        <div className="text-4xl font-black text-primary-700">
                          ₹{quote.totalPrice?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-gray-500 text-sm mt-1">Total Estimated Cost</div>
                      </div>
                      <div className="space-y-2 text-sm">
                        {[
                          ['Country', quote.countryName],
                          ['Service', quote.serviceType],
                          ['Chargeable Wt.', `${quote.chargeableWeight} kg`],
                          ['Base Price', `₹${quote.basePrice?.toFixed(2)}`],
                          ['Fuel Surcharge', `₹${quote.fuelSurcharge?.toFixed(2)}`],
                          quote.insuranceCharge > 0 && ['Insurance', `₹${quote.insuranceCharge?.toFixed(2)}`],
                          ['GST (18%)', `₹${quote.taxAmount?.toFixed(2)}`],
                          ['Delivery Time', `${quote.estimatedDaysMin}–${quote.estimatedDaysMax} days`],
                        ].filter(Boolean).map(([k, v]: any) => (
                          <div key={k} className="flex justify-between py-1.5 border-b border-gray-50">
                            <span className="text-gray-600">{k}</span>
                            <span className="font-semibold text-gray-900">{v}</span>
                          </div>
                        ))}
                      </div>
                      <Link to="/register" className="btn-primary w-full justify-center mt-6">
                        Book Shipment <ArrowRight size={16} />
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="card border-dashed border-2 border-gray-200 text-center py-12">
                    <Package size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-400 text-sm">Fill in the details and click<br />"Calculate Price"</p>
                  </div>
                )}
              </AnimatePresence>

              <div className="mt-4 p-4 bg-blue-50 rounded-xl text-xs text-blue-700 flex gap-2">
                <Info size={14} className="shrink-0 mt-0.5" />
                Prices include GST. Actual price may vary based on customs duties and destination country regulations.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
