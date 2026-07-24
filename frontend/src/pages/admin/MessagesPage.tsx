import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { MessageSquare, Check, Clock } from 'lucide-react'
import { toast } from 'react-toastify'

export default function AdminMessages() {
  const [page, setPage] = useState(0)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-messages', page],
    queryFn: () => adminApi.getMessages(page),
  })
  const messages = data?.data?.data

  const handleMarkRead = async (id: number) => {
    await adminApi.markMessageRead(id)
    toast.success('Marked as read')
    refetch()
  }

  return (
    <div className="space-y-5 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Contact Messages</h1>
        <p className="text-gray-500 text-sm">Customer inquiries and feedback</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="space-y-3">
          {messages?.content?.map((m: any) => (
            <div key={m.id} className={`card ${m.status === 'UNREAD' ? 'border-primary-200 border-2' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
                    {m.fullName?.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{m.fullName}</span>
                      {m.status === 'UNREAD' && (
                        <span className="badge bg-primary-100 text-primary-700 text-xs">New</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{m.email} · {m.phone}</div>
                    {m.subject && <div className="text-sm font-medium text-gray-700 mt-1">{m.subject}</div>}
                    <p className="text-sm text-gray-600 mt-1">{m.message}</p>
                    <div className="text-xs text-gray-400 mt-2">
                      {new Date(m.createdAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {m.status === 'UNREAD' && (
                    <button onClick={() => handleMarkRead(m.id)}
                      className="p-2 rounded-lg hover:bg-green-50 text-green-600 transition-colors" title="Mark read">
                      <Check size={16} />
                    </button>
                  )}
                  {m.status === 'READ' && (
                    <span className="p-2 text-gray-300"><Clock size={16} /></span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
