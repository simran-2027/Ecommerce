import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [content, setContent] = useState({ announcementText: '', heroTitle: '', heroSubtitle: '' })

  useEffect(() => {
    api.get('/products/featured', { params: { size: 8 } }).then(r => setFeatured(r.data.content)).catch(() => {})
    api.get('/categories', { params: { size: 50 } }).then(r => setCategories(r.data.content)).catch(() => {})
    api.get('/config').then(r => setContent({
      announcementText: r.data.announcementText || '',
      heroTitle: r.data.heroTitle || 'Pure & Natural, Straight From Nature',
      heroSubtitle: r.data.heroSubtitle || 'Discover raw honey, premium dry fruits and wellness essentials at Kreya.',
    })).catch(() => {})
  }, [])

  return (
    <>
      {content.announcementText && (
        <div className="announcement-bar">{content.announcementText}</div>
      )}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>{content.heroTitle}</h1>
            <p>{content.heroSubtitle}</p>
            <Link to="/products" className="btn btn-primary">Shop Now</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section-title">Shop by Category</h2>
        <div className="cat-grid">
          {categories.map(c => (
            <Link key={c.id} to={`/products?categoryId=${c.id}`} className="cat-card">
              <h3>{c.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2 className="section-title">Featured Products</h2>
          <Link to="/products" className="link-btn">View all →</Link>
        </div>
        <div className="product-grid">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </>
  )
}
