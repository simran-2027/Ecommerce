import { useEffect, useState } from 'react'
import api from '../../api.js'
import { inr } from '../../components/ProductCard.jsx'

const empty = { name: '', description: '', price: '', mrp: '', stock: 0, imageUrl: '', categoryName: '', featured: false, active: true, codAvailable: true }

export default function AdminProducts() {
  const [products, setProducts] = useState({ content: [], totalPages: 0 })
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(empty)

  const load = () => api.get('/admin/products', { params: { page, size: 20 } }).then(r => setProducts(r.data))
  useEffect(() => { load() }, [page])

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form, price: Number(form.price), mrp: form.mrp ? Number(form.mrp) : null, stock: Number(form.stock) }
    if (editing) await api.put(`/admin/products/${editing}`, payload)
    else await api.post('/admin/products', payload)
    setEditing(null); setShowForm(false); setForm(empty); load()
  }

  const remove = async (id) => {
    if (confirm('Delete this product?')) { await api.delete(`/admin/products/${id}`); load() }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Products</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(empty); setShowForm(true) }}>+ Add Product</button>
      </div>
      {showForm && (
        <form onSubmit={save} className="form product-form">
          <input placeholder="Name *" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Price (₹) *" type="number" step="0.01" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          <input placeholder="MRP (₹)" type="number" step="0.01" value={form.mrp} onChange={e => setForm({ ...form, mrp: e.target.value })} />
          <input placeholder="Stock" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
          <input placeholder="Image URL" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
          <input placeholder="Category name" value={form.categoryName} onChange={e => setForm({ ...form, categoryName: e.target.value })} />
          <label className="checkbox"><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
          <label className="checkbox"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} /> Active</label>
          <label className="checkbox"><input type="checkbox" checked={form.codAvailable} onChange={e => setForm({ ...form, codAvailable: e.target.checked })} /> COD available</label>
          <button className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
          <button type="button" className="link-btn" onClick={() => { setEditing(null); setShowForm(false); setForm(empty) }}>Cancel</button>
        </form>
      )}
      <table className="admin-table">
        <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {products.content.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.category?.name}</td>
              <td>{inr(p.price)}</td>
              <td>{p.stock}</td>
              <td>{p.active ? 'Active' : 'Hidden'}</td>
              <td>
                <span className="row-actions">
                  <button className="link-btn" onClick={() => { setEditing(p.id); setShowForm(true); setForm({ ...empty, ...p, price: p.price, mrp: p.mrp ?? '', categoryName: p.category?.name || '' }) }}>Edit</button>
                  <button className="link-btn danger" onClick={() => remove(p.id)}>Delete</button>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page + 1}</span>
        <button disabled={page + 1 >= products.totalPages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </div>
  )
}
