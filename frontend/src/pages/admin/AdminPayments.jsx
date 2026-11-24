import { useEffect, useState } from 'react'
import api from '../../api.js'

export default function AdminPayments() {
  const [payments, setPayments] = useState({ content: [], totalPages: 0 })
  const [page, setPage] = useState(0)

  const load = () => api.get('/admin/payments', { params: { page, size: 20 } }).then(r => setPayments(r.data))
  useEffect(() => { load() }, [page])

  return (
    <div>
      <h1>Payments</h1>
      <table className="admin-table">
        <thead><tr><th>Order</th><th>Razorpay Order ID</th><th>Payment ID</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
          {payments.content.map(p => (
            <tr key={p.id}>
              <td>{p.order?.orderNumber || `#${p.order?.id}`}</td>
              <td><small>{p.razorpayOrderId}</small></td>
              <td><small>{p.razorpayPaymentId || '—'}</small></td>
              <td><span className={`status ${p.status === 'CAPTURED' ? 'status-delivered' : p.status === 'FAILED' ? 'status-cancelled' : 'status-pending'}`}>{p.status}</span></td>
              <td>{new Date(p.createdAt).toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {payments.content.length === 0 && <p className="empty">No payments yet.</p>}
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page + 1}</span>
        <button disabled={page + 1 >= payments.totalPages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </div>
  )
}
