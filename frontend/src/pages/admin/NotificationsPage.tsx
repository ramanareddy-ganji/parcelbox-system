import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Bell, Mail, MessageSquare, CheckCircle, XCircle, Clock } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  SENT: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  BOUNCED: 'bg-orange-100 text-orange-800',
}

const CHANNEL_ICONS: Record<string, any> = {
  EMAIL: Mail,
  SMS: MessageSquare,
  WHATSAPP: MessageSquare,
  PUSH: Bell,
}

export default function NotificationsPage() {
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')

  const { data: logsData, isLoading } = useQuery({
    queryKey: ['notif-logs', page, statusFilter],
    queryFn: () => adminApi.getNotificationLogs(page, 20, statusFilter || undefined),
  })
  const { data: templatesData } = useQuery({
    queryKey: ['notif-templates'],
    queryFn: () => adminApi.getNotificationTemplates(),
  })

  const logs = logsData?.data?.data?.content || []
  const totalPages = logsData?.data?.data?.totalPages || 0
  const templates = templatesData?.data?.data || []

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Notification Centre</h1>
        <p className="text-gray-500 text-sm mt-1">Email, SMS, WhatsApp delivery logs and templates</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Templates', value: templates.length, icon: Bell, color: 'bg-primary-600' },
          { label: 'Sent Today', value: '-', icon: Mail, color: 'bg-green-600' },
          { label: 'Failed', value: logs.filter((l: any) => l.status === 'FAILED').length, icon: XCircle, color: 'bg-red-500' },
          { label: 'Pending', value: logs.filter((l: any) => l.status === 'PENDING').length, icon: Clock, color: 'bg-yellow-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">{label}</p>
                <p className="text-2xl font-black text-gray-900 mt-1">{value}</p>
              </div>
              <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Templates */}
      {templates.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-3">Notification Templates</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {templates.map((t: any) => (
              <div key={t.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="font-medium text-gray-900 text-sm">{t.name}</div>
                <div className="text-xs font-mono text-primary-700 mt-0.5">{t.templateKey}</div>
                <div className="text-xs text-gray-500 mt-1">{t.category}</div>
                <div className="flex gap-2 mt-2">
                  {t.emailBody && <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">Email</span>}
                  {t.smsBody && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">SMS</span>}
                  {t.whatsappBody && <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">WhatsApp</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {['', 'PENDING', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED'].map(s => (
          <button key={s}
            onClick={() => { setStatusFilter(s); setPage(0) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {s || 'All Logs'}
          </button>
        ))}
      </div>

      {/* Delivery logs */}
      <div className="card overflow-hidden p-0">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold text-gray-900">Delivery Logs</h2>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Channel</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Recipient</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Subject</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Template</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400">No logs found</td></tr>
                )}
                {logs.map((l: any) => {
                  const ChIcon = CHANNEL_ICONS[l.channel] || Bell
                  return (
                    <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 text-gray-700">
                          <ChIcon size={14} /> {l.channel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{l.recipient}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{l.subject || '-'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-primary-700">{l.templateKey || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[l.status] || 'bg-gray-100 text-gray-600'}`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {l.sentAt ? new Date(l.sentAt).toLocaleString('en-IN') : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                className="px-3 py-1 text-sm border rounded disabled:opacity-40">Prev</button>
              <span className="px-3 py-1 text-sm">{page + 1} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                className="px-3 py-1 text-sm border rounded disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
