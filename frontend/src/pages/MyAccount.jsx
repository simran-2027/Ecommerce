import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { inr, PLACEHOLDER_IMG } from '../components/ProductCard.jsx'

const emptyAddr = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', defaultAddress: false }

export default function MyAccount() {
  const { user } = useAuth()
  const [tab, setTab] = useState('orders')
  const [orderPage, setOrderPage] = useState(0)
  const [orders, setOrders] = useState({ content: [] })
  const [addresses, setAddresses] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [addrForm, setAddrForm] = useState(null)
  const [msg, setMsg] = useState('')

  const loadOrders = () => api.get('/orders', { params: { page: orderPage, size: 10 } }).then(r => setOrders(r.data)).catch(() => {})
  const loadAddresses = () => api.get('/addresses', { params: { size: 50 } }).then(r => setAddresses(r.data.content)).catch(() => {})
  const loadWishlist = () => api.get('/wishlist', { params: { size: 50 } }).then(r => setWishlist(r.data.content)).catch(() => {})

  useEffect(() => { loadAddresses(); loadWishlist() }, [])
  useEffect(() => { loadOrders() }, [orderPage])

  const saveAddress = async (e) => {
    e.preventDefault()
    try {
      if (addrForm.id) await api.put(`/addresses/${addrForm.id}`, addrForm)
      else await api.post('/addresses', addrForm)
      setAddrForm(null); loadAddresses()
    } catch (err) { setMsg(err.response?.data?.error || 'Failed to save address') }
  }

  const removeAddress = async (id) => {
    await api.delete(`/addresses/${id}`); loadAddresses()
  }

  const removeWishlist = async (productId) => {
    await api.delete(`/wishlist/${productId}`); loadWishlist()
  }

  return (
    <div className="container page">
      <h1>My Account</h1>
      <p>Welcome, {user?.name} ({user?.email})</p>
      <div className="tabs">
        {['orders', 'addresses', 'wishlist'].map(t => (
          <button key={t} className={tab === t ? 'tab active' : 'tab'} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        orders.content.length === 0 ? <p>No orders yet. <Link to="/products">Start shopping</Link></p> :
        <>
        {orders.content.map(o => (
          <div key={o.id} className="order-card">
            <div className="order-head">
              <strong>{o.orderNumber}</strong>
              <span className={`status status-${o.status.toLowerCase()}`}>{o.status}</span>
              <span>{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
            <p>{o.items.map(i => `${i.product.name} × ${i.quantity}`).join(', ')}</p>
            <p>Total: <strong>{inr(o.total)}</strong> · {o.paymentMethod}</p>
          </div>
        ))}
        <div className="pagination">
          <button disabled={orderPage === 0} onClick={() => setOrderPage(orderPage - 1)}>← Prev</button>
          <span>Page {orderPage + 1}{orders.totalPages ? ` of ${orders.totalPages}` : ''}</span>
          <button disabled={!orders.totalPages || orderPage + 1 >= orders.totalPages} onClick={() => setOrderPage(orderPage + 1)}>Next →</button>
        </div>
        </>
      )}

      {tab === 'addresses' && (
        <>
          <button className="btn btn-primary" onClick={() => setAddrForm({ ...emptyAddr, fullName: user?.name || '' })}>
            + Add Address
          </button>
          <div className="addr-list">
            {addresses.map(a => (
              <div key={a.id} className="addr-card">
                <strong>{a.fullName}</strong> {a.defaultAddress && <span className="tag">Default</span>}
                <p>{a.line1}{a.line2 ? ', ' + a.line2 : ''}, {a.city}, {a.state} {a.pincode}<br />{a.phone}</p>
                <button className="link-btn" onClick={() => setAddrForm({ ...a })}>Edit</button>
                <button className="link-btn danger" onClick={() => removeAddress(a.id)}>Delete</button>
              </div>
            ))}
          </div>
          {addrForm && (
            <form onSubmit={saveAddress} className="form addr-form">
              <h3>{addrForm.id ? 'Edit' : 'New'} Address</h3>
              <input placeholder="Full name *" required value={addrForm.fullName} onChange={e => setAddrForm({ ...addrForm, fullName: e.target.value })} />
              <input placeholder="Phone *" required value={addrForm.phone} onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })} />
              <input placeholder="Address line 1 *" required value={addrForm.line1} onChange={e => setAddrForm({ ...addrForm, line1: e.target.value })} />
              <input placeholder="Address line 2" value={addrForm.line2} onChange={e => setAddrForm({ ...addrForm, line2: e.target.value })} />
              <input placeholder="City *" required value={addrForm.city} onChange={e => setAddrForm({ ...addrForm, city: e.target.value })} />
              <input placeholder="State" value={addrForm.state} onChange={e => setAddrForm({ ...addrForm, state: e.target.value })} />
              <input placeholder="Pincode *" required value={addrForm.pincode} onChange={e => setAddrForm({ ...addrForm, pincode: e.target.value })} />
              <label className="checkbox"><input type="checkbox" checked={addrForm.defaultAddress}
                onChange={e => setAddrForm({ ...addrForm, defaultAddress: e.target.checked })} /> Default address</label>
              {msg && <p className="form-error">{msg}</p>}
              <button className="btn btn-primary">Save</button>
              <button type="button" className="link-btn" onClick={() => setAddrForm(null)}>Cancel</button>
            </form>
          )}
        </>
      )}

      {tab === 'wishlist' && (
        wishlist.length === 0 ? <p>Wishlist is empty.</p> :
        <div className="product-grid">
          {wishlist.map(w => (
            <div key={w.id} className="wishlist-item">
              <Link to={`/products/${w.product.id}`}>
                <img src={w.product.imageUrl || PLACEHOLDER_IMG} alt={w.product.name}
                     onError={e => { e.target.src = PLACEHOLDER_IMG }} />
                <h3>{w.product.name}</h3>
                <span>{inr(w.product.price)}</span>
              </Link>
              <button className="link-btn danger" onClick={() => removeWishlist(w.product.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
