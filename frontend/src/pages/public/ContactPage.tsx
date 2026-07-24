import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '../../services/api'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, Loader2, CheckCircle } from 'lucide-react'

const schema = z.object({
  fullName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(10, 'Min 10 characters'),
})
type FormData = z.infer<typeof schema>

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await publicApi.submitContact(data)
      setSubmitted(true)
      reset()
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-transition">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-800 to-primary-700 py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Get In Touch</h1>
          <p className="text-primary-200">We're here to help with all your international shipping needs</p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-5">
              {[
                {
                  icon: Phone, title: 'Phone', color: 'bg-blue-100 text-blue-600',
                  lines: ['+91 9640314444', '+91 9640316666']
                },
                {
                  icon: Mail, title: 'Email', color: 'bg-green-100 text-green-600',
                  lines: ['parcelboxcourier@gmail.com']
                },
                {
                  icon: MapPin, title: 'Address', color: 'bg-purple-100 text-purple-600',
                  lines: ['9-11-677, 11th Lane Extension,', 'Syamalanagar, Guntur - 522006']
                },
                {
                  icon: Clock, title: 'Working Hours', color: 'bg-orange-100 text-orange-600',
                  lines: ['Mon – Sat: 9:00 AM – 6:00 PM', 'Sunday: Closed']
                },
              ].map(({ icon: Icon, title, color, lines }) => (
                <div key={title} className="card-hover flex gap-4">
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center shrink-0`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                    {lines.map((l, i) => <p key={i} className="text-sm text-gray-500">{l}</p>)}
                  </div>
                </div>
              ))}

              {/* WhatsApp */}
              <a href="https://wa.me/919640314444" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 bg-green-500 hover:bg-green-600 text-white rounded-xl px-5 py-3 font-medium transition-all shadow-lg">
                <MessageCircle size={20} />
                Chat on WhatsApp
              </a>

              {/* Map embed placeholder */}
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm h-48 bg-gray-100 flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <MapPin size={32} className="mx-auto mb-2" />
                  <p className="text-sm">Syamalanagar, Guntur</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="card shadow-lg">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Send Us a Message</h2>

                {submitted ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12">
                    <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                    <p className="text-gray-500">Thank you! We'll get back to you within 24 hours.</p>
                    <button onClick={() => setSubmitted(false)} className="btn-primary mt-6">
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                        <input {...register('fullName')} className="input-field" placeholder="Your name" />
                        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                        <input {...register('phone')} className="input-field" placeholder="9876543210" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email *</label>
                      <input {...register('email')} type="email" className="input-field" placeholder="you@example.com" />
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                      <input {...register('subject')} className="input-field" placeholder="How can we help?" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Message *</label>
                      <textarea {...register('message')} rows={5} className="input-field resize-none"
                        placeholder="Tell us about your shipping requirement..." />
                      {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                      {loading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
