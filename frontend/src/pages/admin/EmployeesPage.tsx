import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { Users, UserCheck, Building2, Plus, Edit, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'

type Tab = 'employees' | 'drivers' | 'branches'

export default function EmployeesPage() {
  const [tab, setTab] = useState<Tab>('employees')
  const [deptFilter, setDeptFilter] = useState('')

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Team Management</h1>
        <p className="text-gray-500 text-sm mt-1">Employees, drivers and branch offices</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {([
          { key: 'employees', label: 'Employees', icon: Users },
          { key: 'drivers', label: 'Drivers', icon: UserCheck },
          { key: 'branches', label: 'Branches', icon: Building2 },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'employees' && <EmployeesTab deptFilter={deptFilter} setDeptFilter={setDeptFilter} />}
      {tab === 'drivers' && <DriversTab />}
      {tab === 'branches' && <BranchesTab />}
    </div>
  )
}

// ─── Employees ───────────────────────────────────────────────────────────────

function EmployeesTab({ deptFilter, setDeptFilter }: { deptFilter: string; setDeptFilter: (v: string) => void }) {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<any>({
    employeeCode: '', designation: '', department: 'OPERATIONS',
    isActive: true, salary: '',
    user: { firstName: '', lastName: '', email: '', phone: '' },
  })

  const { data: empData, isLoading: empLoading } = useQuery({
    queryKey: ['admin-employees', deptFilter],
    queryFn: () => adminApi.getEmployees(0, 50, deptFilter || undefined),
  })
  const employees = empData?.data?.data?.content || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveEmployee(d),
    onSuccess: () => {
      toast.success('Employee saved')
      qc.invalidateQueries({ queryKey: ['admin-employees'] })
      setShowForm(false)
      setForm({ employeeCode: '', designation: '', department: 'OPERATIONS', isActive: true, salary: '', user: { firstName: '', lastName: '', email: '', phone: '' } })
    },
    onError: () => toast.error('Failed to save'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteEmployee(id),
    onSuccess: () => { toast.success('Employee deactivated'); qc.invalidateQueries({ queryKey: ['admin-employees'] }) },
    onError: () => toast.error('Failed'),
  })

  const fu = (k: string, v: any) => setForm((p: any) => ({ ...p, user: { ...p.user, [k]: v } }))
  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <>
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {['', 'OPERATIONS', 'LOGISTICS', 'CUSTOMER_SERVICE', 'FINANCE', 'IT', 'HR', 'MANAGEMENT'].map(d => (
            <button key={d} onClick={() => setDeptFilter(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                deptFilter === d ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {d || 'All'}
            </button>
          ))}
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> Add Employee
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Add Employee</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input className="input-field" value={form.user.firstName} onChange={e => fu('firstName', e.target.value)} />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input className="input-field" value={form.user.lastName} onChange={e => fu('lastName', e.target.value)} />
            </div>
            <div>
              <label className="label">Email *</label>
              <input type="email" className="input-field" value={form.user.email} onChange={e => fu('email', e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" value={form.user.phone} onChange={e => fu('phone', e.target.value)} />
            </div>
            <div>
              <label className="label">Employee Code *</label>
              <input className="input-field" value={form.employeeCode} onChange={e => f('employeeCode', e.target.value)} placeholder="EMP001" />
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input-field" value={form.department} onChange={e => f('department', e.target.value)}>
                {['OPERATIONS', 'LOGISTICS', 'CUSTOMER_SERVICE', 'FINANCE', 'IT', 'HR', 'MANAGEMENT'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Designation</label>
              <input className="input-field" value={form.designation} onChange={e => f('designation', e.target.value)} placeholder="Senior Executive" />
            </div>
            <div>
              <label className="label">Salary (₹)</label>
              <input type="number" className="input-field" value={form.salary || ''} onChange={e => f('salary', parseFloat(e.target.value))} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.user.firstName || !form.user.email || !form.employeeCode}
              className="btn-primary text-sm px-5 py-2">
              {saveMut.isPending ? 'Saving...' : 'Add Employee'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {empLoading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Code</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Name</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Department</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Designation</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Status</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No employees</td></tr>}
              {employees.map((e: any) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-primary-700">{e.employeeCode}</td>
                  <td className="px-4 py-3">{e.user?.firstName} {e.user?.lastName}</td>
                  <td className="px-4 py-3 text-gray-500">{e.department}</td>
                  <td className="px-4 py-3 text-gray-500">{e.designation}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${e.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {e.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {e.isActive && (
                      <button onClick={() => { if (confirm('Deactivate this employee?')) deleteMut.mutate(e.id) }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Deactivate">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

// ─── Drivers ─────────────────────────────────────────────────────────────────

function DriversTab() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<any>({
    driverCode: '', licenseNumber: '', phone: '', vehicleNumber: '',
    vehicleType: '', status: 'AVAILABLE', isActive: true,
  })

  const { data: drvData, isLoading: drvLoading } = useQuery({
    queryKey: ['admin-drivers'],
    queryFn: () => adminApi.getDrivers(),
  })
  const drivers = drvData?.data?.data?.content || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveDriver(d),
    onSuccess: () => {
      toast.success('Driver saved')
      qc.invalidateQueries({ queryKey: ['admin-drivers'] })
      setShowForm(false)
      setForm({ driverCode: '', licenseNumber: '', phone: '', vehicleNumber: '', vehicleType: '', status: 'AVAILABLE', isActive: true })
    },
    onError: () => toast.error('Failed to save'),
  })

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <>
      <div className="flex justify-end">
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> Add Driver
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Add Driver</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Driver Code *</label>
              <input className="input-field" value={form.driverCode} onChange={e => f('driverCode', e.target.value)} placeholder="DRV001" />
            </div>
            <div>
              <label className="label">License Number *</label>
              <input className="input-field" value={form.licenseNumber} onChange={e => f('licenseNumber', e.target.value)} placeholder="DL-1234567890" />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input-field" value={form.phone} onChange={e => f('phone', e.target.value)} placeholder="+91 9000000000" />
            </div>
            <div>
              <label className="label">Vehicle Number</label>
              <input className="input-field" value={form.vehicleNumber || ''} onChange={e => f('vehicleNumber', e.target.value)} placeholder="MH 01 AB 1234" />
            </div>
            <div>
              <label className="label">Vehicle Type</label>
              <input className="input-field" value={form.vehicleType || ''} onChange={e => f('vehicleType', e.target.value)} placeholder="Bike / Van / Truck" />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={form.status} onChange={e => f('status', e.target.value)}>
                {['AVAILABLE', 'ON_DUTY', 'OFF_DUTY'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)}
              disabled={saveMut.isPending || !form.driverCode || !form.licenseNumber || !form.phone}
              className="btn-primary text-sm px-5 py-2">
              {saveMut.isPending ? 'Saving...' : 'Add Driver'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {drvLoading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Code</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">License</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Vehicle</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Phone</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Status</th>
                <th className="text-left px-4 py-3 text-gray-600 font-semibold">Pickups</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {drivers.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No drivers</td></tr>}
              {drivers.map((d: any) => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-primary-700">{d.driverCode}</td>
                  <td className="px-4 py-3">{d.licenseNumber}</td>
                  <td className="px-4 py-3 text-gray-500">{d.vehicleNumber || '-'}</td>
                  <td className="px-4 py-3">{d.phone}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      d.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' :
                      d.status === 'ON_DUTY' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                    }`}>{d.status}</span>
                  </td>
                  <td className="px-4 py-3 font-bold">{d.totalPickups}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

// ─── Branches ────────────────────────────────────────────────────────────────

function BranchesTab() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<any>({
    branchCode: '', name: '', address: '', city: '', state: '',
    phone: '', email: '', isHeadquarters: false, isActive: true,
  })

  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ['admin-branches'],
    queryFn: () => adminApi.getBranches(),
  })
  const branches: any[] = branchData?.data?.data || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveBranch(d),
    onSuccess: () => {
      toast.success('Branch saved')
      qc.invalidateQueries({ queryKey: ['admin-branches'] })
      setShowForm(false)
      setForm({ branchCode: '', name: '', address: '', city: '', state: '', phone: '', email: '', isHeadquarters: false, isActive: true })
    },
    onError: () => toast.error('Failed to save'),
  })

  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <>
      <div className="flex justify-end">
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> Add Branch
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Add Branch</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Branch Code *</label>
              <input className="input-field" value={form.branchCode} onChange={e => f('branchCode', e.target.value.toUpperCase())} placeholder="MUM-01" />
            </div>
            <div className="md:col-span-2">
              <label className="label">Branch Name *</label>
              <input className="input-field" value={form.name} onChange={e => f('name', e.target.value)} placeholder="Mumbai Main Branch" />
            </div>
            <div className="md:col-span-3">
              <label className="label">Address</label>
              <input className="input-field" value={form.address || ''} onChange={e => f('address', e.target.value)} placeholder="Street address..." />
            </div>
            <div>
              <label className="label">City</label>
              <input className="input-field" value={form.city || ''} onChange={e => f('city', e.target.value)} placeholder="Mumbai" />
            </div>
            <div>
              <label className="label">State</label>
              <input className="input-field" value={form.state || ''} onChange={e => f('state', e.target.value)} placeholder="Maharashtra" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" value={form.phone || ''} onChange={e => f('phone', e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" value={form.email || ''} onChange={e => f('email', e.target.value)} />
            </div>
            <div className="flex items-center gap-4 mt-5">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isHeadquarters} onChange={e => f('isHeadquarters', e.target.checked)} className="rounded" />
                HQ
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => f('isActive', e.target.checked)} className="rounded" />
                Active
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.branchCode || !form.name}
              className="btn-primary text-sm px-5 py-2">
              {saveMut.isPending ? 'Saving...' : 'Add Branch'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {branchLoading ? <div className="text-gray-400 p-4">Loading...</div> : null}
        {(Array.isArray(branches) ? branches : []).map((b: any) => (
          <div key={b.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-bold text-gray-900">{b.name}</div>
                <div className="text-xs font-mono text-primary-700 mt-0.5">{b.branchCode}</div>
              </div>
              {b.isHeadquarters && (
                <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full font-medium">HQ</span>
              )}
            </div>
            <p className="text-sm text-gray-500">{b.address}</p>
            <p className="text-sm text-gray-500">{b.city}{b.state ? `, ${b.state}` : ''}</p>
            {b.phone && <p className="text-xs text-gray-400 mt-1">📞 {b.phone}</p>}
          </div>
        ))}
        {!branchLoading && (Array.isArray(branches) ? branches : []).length === 0 && (
          <div className="text-gray-400 p-4">No branches found</div>
        )}
      </div>
    </>
  )
}
