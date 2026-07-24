import { useQuery } from '@tanstack/react-query'
import { adminApi, paymentApi } from '../../services/api'
import { CreditCard, TrendingUp, CheckCircle, XCircle, Clock, RotateCcw, Download } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  INITIATED: 'bg-blue-100 text-blue-800',
  PAID: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
  PARTIALLY_REFUNDED: 'bg-orange-100 text-orange-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
}

const METHOD_ICONS: Record<string, string> = {
  RAZORPAY: '💳', STRIPE: '💳', UPI: '📱', CASH: '💵', BANK_TRANSFER: '🏦', INVOICE: '📄', WALLET: '👛',
}

export default function PaymentsPage() {
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-payments', page, statusFilter],
    queryFn: () => adminApi.getPayments(page, 20, statusFilter || undefined)
  })

  const payments = data?.data?.data?.content || []
  const total = data?.data?.data?.totalElements || 0
  const totalPages = data?.data?.data?.totalPages || 0

  const downloadExcel = async () => {
    try {
      const res = await adminApi.downloadPaymentsExcel()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = 'payments.xlsx'
      a.click()
      toast.success('Excel downloaded')
    } catch {
      toast.error('Download failed')
    }
  }

  return (
    <div className="space-y-6 page-transition">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Payments</h1>
          <p className="text-gray-500 text-sm mt-1">Payment history and management</p>
        </div>
        <button onClick={downloadExcel}
          className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Download size={16} /> Export Excel
        </button>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          {['', 'PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CANCELLED'].map(s => (
            <button key={s}
              onClick={() => { setStatusFilter(s); setPage(0) }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Reference</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Amount</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Method</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400">No payments found</td></tr>
                )}
                {payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{p.paymentReference}</td>
                    <td className="px-4 py-3">
                      {p.customer?.user?.firstName} {p.customer?.user?.lastName}
                    </td>
                    <td className="px-4 py-3 font-bold">₹{p.amount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1">
                        {METHOD_ICONS[p.paymentMethod] || '💰'} {p.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] || 'bg-gray-100 text-gray-600'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">{total} total payments</span>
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
