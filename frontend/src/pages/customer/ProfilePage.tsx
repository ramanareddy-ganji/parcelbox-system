import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { customerApi } from '../../services/api'
import { User, Mail, Phone, Package, Edit2, X, Check, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'

export default function CustomerProfile() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  })

  const openEdit = () => {
    setForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    })
    setEditing(true)
  }

  const handleSave = async () => {
    if (!user?.userId) return
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('First and last name are required')
      return
    }
    setSaving(true)
    try {
      const res = await customerApi.updateProfile(user.userId, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || undefined,
      })
      const updated = res.data.data
      updateUser({
        firstName: updated.firstName,
        lastName: updated.lastName,
        phone: updated.phone,
      })
      toast.success('Profile updated successfully')
      setEditing(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 page-transition">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900">My Profile</h1>
        {!editing && (
          <button onClick={openEdit} className="btn-primary text-sm flex items-center gap-2">
            <Edit2 size={15} /> Edit Profile
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg">
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.firstName} {user?.lastName}</h2>
            <p className="text-gray-500">{user?.email}</p>
            <span className="badge bg-primary-100 text-primary-700 mt-1">{user?.customerCode}</span>
          </div>
        </div>

        {/* View Mode */}
        {!editing && (
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { icon: User, label: 'Full Name', value: `${user?.firstName} ${user?.lastName}` },
              { icon: Mail, label: 'Email Address', value: user?.email },
              { icon: Phone, label: 'Phone Number', value: user?.phone || 'Not set' },
              { icon: Package, label: 'Customer Code', value: user?.customerCode },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-primary-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-0.5">{label}</div>
                  <div className="font-medium text-gray-900">{value}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Mode */}
        {editing && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  className="input-field"
                  value={form.firstName}
                  onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                  placeholder="First name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  className="input-field"
                  value={form.lastName}
                  onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                  placeholder="Last name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                className="input-field"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="10-digit mobile number"
                maxLength={10}
              />
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-500">
              <span className="font-medium text-gray-700">Email:</span> {user?.email}
              <span className="ml-1 text-xs">(cannot be changed)</span>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex items-center gap-2 text-sm px-5 py-2"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                Save Changes
              </button>
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                className="btn-secondary flex items-center gap-2 text-sm px-4 py-2"
              >
                <X size={15} /> Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
