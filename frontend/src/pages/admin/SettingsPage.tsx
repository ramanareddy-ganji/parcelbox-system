import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Settings, Edit, Save, X, Lock, Globe, Bell, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

const GROUP_ICONS: Record<string, any> = {
  company: Globe,
  notifications: Bell,
  pricing: DollarSign,
  security: Lock,
}

export default function AdminSettings() {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminApi.getAllSettings(),
  })

  const allSettings: any[] = data?.data?.data || []

  // Group settings
  const groups: Record<string, any[]> = {}
  allSettings.forEach(s => {
    const g = s.settingGroup || 'general'
    if (!groups[g]) groups[g] = []
    groups[g].push(s)
  })

  const saveMut = useMutation({
    mutationFn: ({ id, value }: { id: number; value: string }) =>
      adminApi.saveSetting(id, value),
    onSuccess: () => {
      toast.success('Setting saved')
      qc.invalidateQueries({ queryKey: ['admin-settings'] })
      setEditingId(null)
    },
    onError: () => toast.error('Failed to save'),
  })

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">System Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage company information and configuration</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="space-y-5">
          {Object.entries(groups).map(([group, settings]) => {
            const GroupIcon = GROUP_ICONS[group] || Settings
            return (
              <div key={group} className="card">
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <GroupIcon size={16} className="text-primary-700" />
                  </div>
                  <h2 className="font-bold text-gray-900 capitalize">{group.replace(/_/g, ' ')}</h2>
                  <span className="ml-auto text-xs text-gray-400">{settings.length} settings</span>
                </div>
                <div className="space-y-3">
                  {settings.map((s: any) => (
                    <div key={s.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900">{s.description || s.settingKey}</div>
                        <div className="text-xs font-mono text-gray-400 mt-0.5">{s.settingKey}</div>
                        {editingId === s.id ? (
                          <div className="flex gap-2 mt-2">
                            <input
                              className="input-field text-sm py-1.5 flex-1"
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              autoFocus
                              onKeyDown={e => {
                                if (e.key === 'Enter') saveMut.mutate({ id: s.id, value: editValue })
                                if (e.key === 'Escape') setEditingId(null)
                              }}
                            />
                            <button onClick={() => saveMut.mutate({ id: s.id, value: editValue })}
                              disabled={saveMut.isPending}
                              className="p-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                              <Save size={14} />
                            </button>
                            <button onClick={() => setEditingId(null)}
                              className="p-1.5 bg-gray-100 text-gray-500 rounded hover:bg-gray-200 transition-colors">
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="mt-1">
                            <span className="text-sm text-gray-700 bg-gray-50 px-2 py-1 rounded font-mono">
                              {s.settingValue || <span className="text-gray-400 italic">not set</span>}
                            </span>
                          </div>
                        )}
                      </div>
                      {editingId !== s.id && (
                        <button onClick={() => { setEditingId(s.id); setEditValue(s.settingValue || '') }}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors shrink-0">
                          <Edit size={14} />
                        </button>
                      )}
                      <div className="shrink-0">
                        <span className={`px-1.5 py-0.5 rounded text-xs ${s.isPublic ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                          {s.isPublic ? 'Public' : 'Private'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
          {Object.keys(groups).length === 0 && (
            <div className="card text-center py-12 text-gray-400">
              No settings found. Settings are auto-created from seed data.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
