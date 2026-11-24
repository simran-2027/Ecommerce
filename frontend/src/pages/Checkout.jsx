import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { inr } from '../components/ProductCard.jsx'

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
}

export default function Checkout() {
  const { cart, subtotal, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState([])
  const [addressId, setAddressId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY')
  const [showNewAddr, setShowNewAddr] = useState(false)
  const [newAddr, setNewAddr] = useState({ fullName: user?.name || '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cfg, setCfg] = useState({ shippingFee: 49, freeShippingThreshold: 999, razorpayKeyId: '', codEnabled: true })

  useEffect(() => {
    api.get('/config').then(r => setCfg(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    api.get('/addresses', { params: { size: 50 } }).then(r => {
      const list = r.data.content
      setAddresses(list)
      const def = list.find(a => a.defaultAddress) || list[0]
      if (def) setAddressId(def.id)
    }).catch(() => {})
  }, [])

  const codAllowed = cfg.codEnabled !== false && cart.items.every(i => i.product.codAvailable !== false)

  useEffect(() => {
    if (!codAllowed && paymentMethod === 'COD') setPaymentMethod('RAZORPAY')
  }, [codAllowed])

  const shipping = subtotal >= Number(cfg.freeShippingThreshold) || subtotal === 0 ? 0 : Number(cfg.shippingFee)

  const placeOrder = async () => {
    setError(''); setLoading(true)
    try {
      let addrId = addressId
      let selectedAddr = addresses.find(a => a.id === addrId)
      if (showNewAddr || !addrId) {
        const { data: addr } = await api.post('/addresses', { ...newAddr, defaultAddress: addresses.length === 0 })
        addrId = addr.id
        selectedAddr = addr
        setAddresses(prev => [...prev, addr])
      }
      if (!selectedAddr) selectedAddr = { fullName: user.name, phone: '' }
      const { data: order } = await api.post('/orders', {
        addressId: addrId,
        paymentMethod,
        items: cart.items.map(i => ({ productId: i.product.id, quantity: i.quantity }))
      })

      if (paymentMethod === 'COD') {
        await clear()
        navigate(`/order-success?order=${order.orderNumber}`)
        return
      }

      const rzOrderId = order.payment?.razorpayOrderId
      if (!rzOrderId) throw new Error('No Razorpay order returned')

      const ok = await loadRazorpay()
      if (!ok) throw new Error('Could not load Razorpay checkout')

      const rzp = new window.Razorpay({
        key: cfg.razorpayKeyId || (await api.get('/config')).data.razorpayKeyId,
        amount: Math.round(order.total * 100),
        currency: 'INR',
        name: 'Kreya',
        description: `Order ${order.orderNumber}`,
        order_id: rzOrderId,
        prefill: { name: selectedAddr.fullName || user.name, email: user.email, contact: selectedAddr.phone || '' },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            })
            await clear()
            navigate(`/order-success?order=${order.orderNumber}`)
          } catch (e) {
            setError(e.response?.data?.error || 'Payment verification failed')
            setLoading(false)
          }
        },
        modal: { ondismiss: () => setLoading(false) }
      })
      rzp.on('payment.failed', () => { setError('Payment failed. Please try again.'); setLoading(false) })
      rzp.open()
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Order failed')
      setLoading(false)
    }
  }

  if (!cart || cart.items.length === 0) {
    return <div className="container page"><h1>Checkout</h1>
      <p>Your cart is empty. <Link to="/products">Shop now</Link></p></div>
  }

  return (
    <div className="container page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <div>
          <h3>Delivery Address</h3>
          {addresses.map(a => (
            <label key={a.id} className="addr-option">
              <input type="radio" name="addr" checked={addressId === a.id && !showNewAddr}
                     onChange={() => { setAddressId(a.id); setShowNewAddr(false) }} />
              <span>{a.fullName}, {a.line1}, {a.city} {a.pincode} {a.phone}</span>
            </label>
          ))}
          <label className="addr-option">
            <input type="radio" name="addr" checked={showNewAddr || (!addressId && !showNewAddr)}
                   onChange={() => setShowNewAddr(true)} />
            <span>+ New address</span>
          </label>
          {(showNewAddr || addresses.length === 0) && (
            <div className="new-addr">
              <input placeholder="Full name *" value={newAddr.fullName} onChange={e => setNewAddr({ ...newAddr, fullName: e.target.value })} />
              <input placeholder="Phone *" value={newAddr.phone} onChange={e => setNewAddr({ ...newAddr, phone: e.target.value })} />
              <input placeholder="Address line 1 *" value={newAddr.line1} onChange={e => setNewAddr({ ...newAddr, line1: e.target.value })} />
              <input placeholder="Address line 2" value={newAddr.line2} onChange={e => setNewAddr({ ...newAddr, line2: e.target.value })} />
              <input placeholder="City *" value={newAddr.city} onChange={e => setNewAddr({ ...newAddr, city: e.target.value })} />
              <input placeholder="State" value={newAddr.state} onChange={e => setNewAddr({ ...newAddr, state: e.target.value })} />
              <input placeholder="Pincode *" value={newAddr.pincode} onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })} />
            </div>
          )}

          <h3>Payment Method</h3>
          <label className="addr-option">
            <input type="radio" name="pay" checked={paymentMethod === 'RAZORPAY'}
                   onChange={() => setPaymentMethod('RAZORPAY')} />
            <span>Pay online (UPI, Card, NetBanking)</span>
          </label>
          {cfg.codEnabled !== false && cart.items.every(i => i.product.codAvailable !== false) ? (
            <label className="addr-option">
              <input type="radio" name="pay" checked={paymentMethod === 'COD'}
                     onChange={() => setPaymentMethod('COD')} />
              <span>Cash on Delivery</span>
            </label>
          ) : (
            cfg.codEnabled === false
              ? <p className="hint">Cash on Delivery is currently unavailable.</p>
              : <p className="hint">Cash on Delivery is not available for one or more items in your cart.</p>
          )}
        </div>

        <aside className="cart-summary">
          <h3>Order Summary</h3>
          {cart.items.map(i => (
            <div key={i.id} className="summary-row">
              <span>{i.product.name} × {i.quantity}</span>
              <span>{inr(i.product.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
          <div className="summary-row total"><span>Total</span><span>{inr(subtotal + shipping)}</span></div>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-block" onClick={placeOrder} disabled={loading}>
            {loading ? 'Processing…' : `Place Order · ${inr(subtotal + shipping)}`}
          </button>
        </aside>
      </div>
    </div>
  )
}
