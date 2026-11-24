import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { inr, PLACEHOLDER_IMG } from '../components/ProductCard.jsx'
import Select from '../components/Select.jsx'
import useSeo from '../useSeo.js'

export default function ProductDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const { add } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [qty, setQty] = useState(1)
  const [msg, setMsg] = useState('')
  const [review, setReview] = useState({ rating: 5, comment: '' })
  useSeo(product?.name, product?.description)

  const load = () => {
    api.get(`/products/${id}`).then(r => setProduct(r.data)).catch(() => navigate('/products'))
    api.get(`/products/${id}/reviews`, { params: { size: 20 } }).then(r => setReviews(r.data.content)).catch(() => {})
  }
  useEffect(load, [id])

  const addToCart = async (quantity = qty) => {
    if (!user) {
      sessionStorage.setItem('kreya_pending_add', JSON.stringify({ productId: product.id, quantity }))
      navigate('/login', { state: { from: location } })
      return
    }
    try {
      await add(product.id, quantity)
      setMsg('Added to cart!')
    } catch (e) {
      setMsg(e.response?.data?.error || 'Failed to add')
    }
  }

  // Resume a pending add-to-cart after login/register redirect
  useEffect(() => {
    if (!user || !product) return
    const pending = sessionStorage.getItem('kreya_pending_add')
    if (!pending) return
    try {
      const { productId, quantity } = JSON.parse(pending)
      if (Number(productId) === Number(product.id)) {
        sessionStorage.removeItem('kreya_pending_add')
        addToCart(quantity)
      }
    } catch { sessionStorage.removeItem('kreya_pending_add') }
  }, [user, product])

  const toggleWishlist = async () => {
    if (!user) { navigate('/login', { state: { from: location } }); return }
    try {
      await api.post(`/wishlist/${product.id}`)
      setMsg('Added to wishlist')
    } catch (e) {
      setMsg(e.response?.data?.error || 'Failed')
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login', { state: { from: location } }); return }
    try {
      await api.post(`/products/${product.id}/reviews`, review)
      setReview({ rating: 5, comment: '' })
      load()
    } catch (err) { setMsg(err.response?.data?.error || 'Review failed') }
  }

  if (!product) return <div className="container page">Loading…</div>

  const discount = product.mrp > product.price
    ? Math.round((1 - product.price / product.mrp) * 100) : 0

  return (
    <div className="container page product-detail">
      <div className="detail-grid">
        <img src={product.imageUrl || PLACEHOLDER_IMG} alt={product.name} className="detail-img"
             onError={e => { e.target.src = PLACEHOLDER_IMG }} />
        <div>
          <span className="cat">{product.category?.name}</span>
          <h1>{product.name}</h1>
          <p className="detail-desc">{product.description}</p>
          <div className="price-row big">
            <span className="price">{inr(product.price)}</span>
            {product.mrp > product.price && <span className="mrp">{inr(product.mrp)}</span>}
            {discount > 0 && <span className="tag">{discount}% OFF</span>}
          </div>
          <p className={product.stock > 0 ? 'stock in' : 'stock out'}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>
          <div className="buy-row">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="btn btn-primary" onClick={() => addToCart(qty)} disabled={product.stock === 0}>Add to Cart</button>
            <button className="btn btn-outline" onClick={toggleWishlist}>Wishlist</button>
          </div>
          {msg && <p className="form-msg">{msg}</p>}
        </div>
      </div>

      <section className="reviews">
        <h2>Reviews</h2>
        {reviews.map(r => (
          <div key={r.id} className="review">
            <strong>{r.user?.name}</strong>
            <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            <p>{r.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && <p>No reviews yet.</p>}
        {user && (
          <form onSubmit={submitReview} className="review-form">
            <h3>Write a review</h3>
            <Select value={review.rating} onChange={e => setReview({ ...review, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}
            </Select>
            <textarea placeholder="Your review…" value={review.comment}
                      onChange={e => setReview({ ...review, comment: e.target.value })} />
            <button className="btn btn-primary">Submit</button>
          </form>
        )}
      </section>
    </div>
  )
}
