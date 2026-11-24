import { useState } from 'react'
import api from '../api.js'
import { inr } from '../components/ProductCard.jsx'

export default function TrackOrder() {
  const [form, setForm] = useState({ orderNumber: '', email: '' })
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setOrder(null)
    try {
      const { data } = await api.get('/orders/track', { params: form })
      setOrder(data)
    } catch {
      setError('Order not found. Check your order number and email.')
    } finally { setLoading(false) }
  }

  return (
    <div className="container page auth-page">
      <form onSubmit={submit} className="form auth-form">
        <h1>Track Your Order</h1>
        <input placeholder="Order number (e.g. KRY-XXXXXXXXXX)" required value={form.orderNumber}
               onChange={e => setForm({ ...form, orderNumber: e.target.value })} />
        <input type="email" placeholder="Email used at checkout" required value={form.email}
               onChange={e => setForm({ ...form, email: e.target.value })} />
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? '…' : 'Track'}</button>
      </form>
      {order && (
        <div className="form auth-form" style={{ marginTop: 24 }}>
          <h2>{order.orderNumber}</h2>
          <p>Status: <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></p>
          <p>Placed: {new Date(order.createdAt).toLocaleString('en-IN')}</p>
          <p>Items: {order.items.map(i => `${i.product.name} × ${i.quantity}`).join(', ')}</p>
          <p>Total: <strong>{inr(order.total)}</strong> · {order.paymentMethod}</p>
        </div>
      )}
    </div>
  )
}
