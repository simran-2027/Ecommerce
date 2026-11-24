import { useEffect, useState } from 'react'
import api from '../../api.js'
import { inr } from '../../components/ProductCard.jsx'
import Select from '../../components/Select.jsx'

const STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function AdminOrders() {
  const [orders, setOrders] = useState({ content: [], totalPages: 0 })
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState('')

  const load = () => api.get('/admin/orders', { params: { page, size: 20, status: status || undefined } })
    .then(r => setOrders(r.data))
  useEffect(() => { load() }, [page, status])

  const updateStatus = async (id, s) => {
    await api.patch(`/admin/orders/${id}/status`, { status: s })
    load()
  }

  return (
    <div>
      <div className="page-head">
        <h1>Orders</h1>
        <Select value={status} onChange={e => { setStatus(e.target.value); setPage(0) }}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>
      <table className="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {orders.content.map(o => (
            <tr key={o.id}>
              <td>{o.orderNumber}<br /><small>{new Date(o.createdAt).toLocaleDateString('en-IN')}</small></td>
              <td>{o.user?.name}<br /><small>{o.user?.email}</small></td>
              <td>{o.items.map(i => `${i.product.name} × ${i.quantity}`).join(', ')}</td>
              <td>{inr(o.total)}</td>
              <td>{o.paymentMethod}<br /><small>{o.payment?.status || ''}</small></td>
              <td><span className={`status status-${o.status.toLowerCase()}`}>{o.status}</span></td>
              <td>
                <Select value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page + 1}</span>
        <button disabled={page + 1 >= orders.totalPages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </div>
  )
}
