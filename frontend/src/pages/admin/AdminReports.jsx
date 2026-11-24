import { useEffect, useState } from 'react'
import api from '../../api.js'
import { inr } from '../../components/ProductCard.jsx'

export default function AdminReports() {
  const [r, setR] = useState(null)
  useEffect(() => { api.get('/admin/reports/summary').then(res => setR(res.data)).catch(() => {}) }, [])

  if (!r) return <div><h1>Reports</h1><p>Loading…</p></div>

  const statusCards = [
    ['Revenue (confirmed+)', inr(r.revenue || 0)],
    ['Total Users', r.totalUsers],
    ['Total Orders', r.totalOrders],
    ['Pending', r.orders_pending],
    ['Delivered', r.orders_delivered],
    ['Cancelled', r.orders_cancelled],
  ]

  return (
    <div>
      <h1>Reports</h1>
      <div className="stat-grid">
        {statusCards.map(([label, val]) => (
          <div key={label} className="stat-card"><span>{label}</span><strong>{val ?? '–'}</strong></div>
        ))}
      </div>
      <h2 style={{ marginTop: 32 }}>Top Products by Units Sold</h2>
      <table className="admin-table" style={{ maxWidth: 640 }}>
        <thead><tr><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
        <tbody>
          {(r.topProducts || []).map((p, i) => (
            <tr key={i}><td>{p.name}</td><td>{p.quantity}</td><td>{inr(p.revenue)}</td></tr>
          ))}
        </tbody>
      </table>
      {(!r.topProducts || r.topProducts.length === 0) && <p className="empty">No sales data yet.</p>}
    </div>
  )
}
