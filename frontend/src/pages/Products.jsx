import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api.js'
import ProductCard from '../components/ProductCard.jsx'
import Select from '../components/Select.jsx'

export default function Products() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState({ content: [], totalPages: 0 })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const page = Number(params.get('page') || 0)
  const categoryId = params.get('categoryId') || ''
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'newest'
  const featuredOnly = params.get('featured') === '1'

  useEffect(() => {
    api.get('/categories', { params: { size: 50 } }).then(r => setCategories(r.data.content)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    if (featuredOnly) {
      api.get('/products/featured', { params: { size: 50 } })
        .then(r => setProducts({ content: r.data.content, totalPages: 1 }))
        .finally(() => setLoading(false))
      return
    }
    const qs = new URLSearchParams()
    if (categoryId) qs.set('categoryId', categoryId)
    if (search) qs.set('search', search)
    qs.set('page', page); qs.set('size', 12); qs.set('sort', sort)
    api.get(`/products?${qs}`).then(r => setProducts(r.data)).finally(() => setLoading(false))
  }, [categoryId, search, page, sort, featuredOnly])

  const set = (k, v) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v); else p.delete(k)
    if (k !== 'page') p.delete('page')
    setParams(p)
  }

  return (
    <div className="container page">
      <h1>Shop Products</h1>
      <div className="filters">
        <input placeholder="Search products…" defaultValue={search}
               onKeyDown={e => e.key === 'Enter' && set('search', e.target.value)} />
        <Select value={categoryId} onChange={e => set('categoryId', e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={sort} onChange={e => set('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Name</option>
        </Select>
      </div>
      {loading ? <p>Loading…</p> : (
        <>
          <div className="product-grid">
            {products.content.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          {products.content.length === 0 && <p className="empty">No products found.</p>}
          <div className="pagination">
            <button disabled={page === 0} onClick={() => set('page', page - 1)}>← Prev</button>
            <span>Page {page + 1} of {products.totalPages || 1}</span>
            <button disabled={page + 1 >= products.totalPages} onClick={() => set('page', page + 1)}>Next →</button>
          </div>
        </>
      )}
    </div>
  )
}
