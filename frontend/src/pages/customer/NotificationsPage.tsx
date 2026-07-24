import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationApi } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { Bell, CheckCircle, AlertCircle, Info, AlertTriangle, CheckCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const TYPE_STYLES: Record<string, { icon: any; color: string; bg: string }> = {
  INFO: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50' },
  SUCCESS: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  WARNING: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ERROR: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
}

export default function CustomerNotificationsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['customer-notifications', user?.userId],
    queryFn: () => notificationApi.getUserNotifications(user!.userId, 0, 50),
    enabled: !!user?.userId,
  })

  const markReadMut = useMutation({
    mutationFn: (id: number) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customer-notifications'] }),
  })

  const markAllMut = useMutation({
    mutationFn: () => notificationApi.markAllRead(user!.userId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customer-notifications'] }); toast.success('All marked as read') },
  })

  const notifications = data?.data?.data?.content || []
  const unreadCount = notifications.filter((n: any) => !n.isRead).length

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={() => markAllMut.mutate()}
            disabled={markAllMut.isPending}
            className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-800 font-medium">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No notifications yet</p>
          <p className="text-gray-400 text-sm mt-1">We'll notify you about your shipments and pickups here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n: any) => {
            const style = TYPE_STYLES[n.type] || TYPE_STYLES.INFO
            const Icon = style.icon
            return (
              <div
                key={n.id}
                onClick={() => !n.isRead && markReadMut.mutate(n.id)}
                className={`card cursor-pointer transition-all hover:shadow-md ${!n.isRead ? 'border-l-4 border-primary-500 bg-primary-50/30' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg ${style.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={16} className={style.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${!n.isRead ? 'text-gray-900' : 'text-gray-700'}`}>{n.title}</p>
                      {!n.isRead && <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0" />}
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {n.createdAt
                        ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })
                        : ''}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
