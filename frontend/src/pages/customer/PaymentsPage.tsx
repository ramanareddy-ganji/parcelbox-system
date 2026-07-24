import { useQuery } from '@tanstack/react-query'
import { paymentApi } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  INITIATED: 'bg-blue-100 text-blue-800',
  PAID: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
  PARTIALLY_REFUNDED: 'bg-orange-100 text-orange-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
}

const STATUS_ICONS: Record<string, any> = {
  PAID: CheckCircle,
  PENDING: Clock,
  FAILED: AlertCircle,
  REFUNDED: AlertCircle,
}

export default function CustomerPaymentsPage() {
  const { user } = useAuth()
  const customerId = user?.customerId

  const { data, isLoading } = useQuery({
    queryKey: ['customer-payments', customerId],
    queryFn: () => paymentApi.getCustomerPayments(customerId!, 0, 50),
    enabled: !!customerId,
  })

  const payments = data?.data?.data?.content || []
  const totalPaid = payments
    .filter((p: any) => p.status === 'PAID')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Payment History</h1>
        <p className="text-gray-500 text-sm mt-1">All your payment transactions</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Transactions</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{payments.length}</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Paid</p>
          <p className="text-2xl font-black text-green-700 mt-1">₹{totalPaid.toLocaleString('en-IN')}</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold text-gray-500 uppercase">Pending</p>
          <p className="text-2xl font-black text-yellow-600 mt-1">
            {payments.filter((p: any) => p.status === 'PENDING').length}
          </p>
        </div>
      </div>

      {/* Payments list */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : payments.length === 0 ? (
        <div className="card text-center py-12">
          <CreditCard size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No payment history yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((p: any) => {
            const Icon = STATUS_ICONS[p.status] || CreditCard
            return (
              <div key={p.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    p.status === 'PAID' ? 'bg-green-100' :
                    p.status === 'FAILED' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    <Icon size={18} className={
                      p.status === 'PAID' ? 'text-green-600' :
                      p.status === 'FAILED' ? 'text-red-600' : 'text-yellow-600'
                    } />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-gray-700">{p.paymentReference}</span>
                      <span className="font-black text-gray-900">₹{Number(p.amount).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-gray-500">{p.paymentMethod}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] || 'bg-gray-100 text-gray-600'}`}>
                        {p.status}
                      </span>
                      {p.paidAt && (
                        <span className="text-xs text-gray-400">
                          {new Date(p.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                    {p.notes && <p className="text-xs text-gray-400 mt-1 truncate">{p.notes}</p>}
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
