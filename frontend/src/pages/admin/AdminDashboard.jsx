import { useEffect, useState } from 'react'
import api from '../../api.js'

export default function AdminDashboard() {
  const [stats, setStats] = useState({})
  useEffect(() => { api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {}) }, [])

  const cards = [
    ['Total Users', stats.totalUsers],
    ['Total Orders', stats.totalOrders],
    ['Pending', stats.orders_pending],
    ['Confirmed', stats.orders_confirmed],
    ['Shipped', stats.orders_shipped],
    ['Delivered', stats.orders_delivered],
    ['Cancelled', stats.orders_cancelled],
  ]
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stat-grid">
        {cards.map(([label, val]) => (
          <div key={label} className="stat-card"><span>{label}</span><strong>{val ?? '–'}</strong></div>
        ))}
      </div>
    </div>
  )
}
