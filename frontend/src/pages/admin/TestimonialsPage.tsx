import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Star, Check } from 'lucide-react'
import { toast } from 'react-toastify'

export default function AdminTestimonials() {
  const [page] = useState(0)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: () => adminApi.getTestimonials(page),
  })
  const testimonials = data?.data?.data

  const handleApprove = async (id: number) => {
    await adminApi.approveTestimonial(id)
    toast.success('Testimonial approved')
    refetch()
  }

  return (
    <div className="space-y-5 page-transition">
      <h1 className="text-2xl font-black text-gray-900">Testimonials</h1>
      {isLoading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {testimonials?.content?.map((t: any) => (
            <div key={t.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_: any, i: number) => (
                    <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`badge ${t.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {t.isApproved ? 'Approved' : 'Pending'}
                  </span>
                  {!t.isApproved && (
                    <button onClick={() => handleApprove(t.id)}
                      className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100">
                      <Check size={14} />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-700 mb-3">"{t.message}"</p>
              <div className="text-sm font-semibold text-gray-900">{t.customerName}</div>
              <div className="text-xs text-gray-500">{t.companyName || t.country}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
