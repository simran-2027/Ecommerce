import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { inr, PLACEHOLDER_IMG } from '../components/ProductCard.jsx'

export default function Cart() {
  const { cart, updateQty, remove, subtotal } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [cfg, setCfg] = useState({ shippingFee: 49, freeShippingThreshold: 999 })

  useEffect(() => {
    api.get('/config').then(r => setCfg(r.data)).catch(() => {})
  }, [])

  if (!user) {
    return <div className="container page"><h1>Cart</h1>
      <p>Please <Link to="/login">login</Link> to view your cart.</p></div>
  }
  if (!cart) return <div className="container page"><h1>Cart</h1><p>Loading…</p></div>

  const items = cart.items || []
  const shipping = subtotal >= Number(cfg.freeShippingThreshold) || subtotal === 0 ? 0 : Number(cfg.shippingFee)

  return (
    <div className="container page">
      <h1>Your Cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty. <Link to="/products">Continue shopping</Link></p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(i => (
              <div key={i.id} className="cart-item">
                <img src={i.product.imageUrl || PLACEHOLDER_IMG} alt={i.product.name}
                     onError={e => { e.target.src = PLACEHOLDER_IMG }} />
                <div className="cart-item-info">
                  <Link to={`/products/${i.product.id}`}><h3>{i.product.name}</h3></Link>
                  <span>{inr(i.product.price)}</span>
                </div>
                <div className="qty">
                  <button onClick={() => updateQty(i.product.id, i.quantity - 1)}>−</button>
                  <span>{i.quantity}</span>
                  <button onClick={() => updateQty(i.product.id, i.quantity + 1)}>+</button>
                </div>
                <strong>{inr(i.product.price * i.quantity)}</strong>
                <button className="link-btn danger" onClick={() => remove(i.product.id)}>Remove</button>
              </div>
            ))}
          </div>
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
            <div className="summary-row total"><span>Total</span><span>{inr(subtotal + shipping)}</span></div>
            <button className="btn btn-primary btn-block" disabled={busy}
                    onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          </aside>
        </div>
      )}
    </div>
  )
}
