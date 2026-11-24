import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../api.js'
import { inr } from '../components/ProductCard.jsx'

export default function OrderSuccess() {
  const [params] = useSearchParams()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    const num = params.get('order')
    if (num) api.get(`/orders/by-number/${num}`).then(r => setOrder(r.data)).catch(() => {})
  }, [params])

  return (
    <div className="container page auth-page">
      <div className="form auth-form">
        <h1>Thank you! 🎉</h1>
        <p>Your order <strong>{params.get('order')}</strong> has been placed successfully.</p>
        {order && (
          <div className="order-summary">
            <p>Status: <strong>{order.status}</strong></p>
            <p>Total: <strong>{inr(order.total)}</strong></p>
            <p>Deliver to: {order.shippingAddress?.fullName}, {order.shippingAddress?.city}</p>
          </div>
        )}
        <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
        <Link to="/account" className="link-btn">View My Orders</Link>
      </div>
    </div>
  )
}
