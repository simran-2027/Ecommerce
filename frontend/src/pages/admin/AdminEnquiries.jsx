import { useEffect, useState } from 'react'
import api from '../../api.js'

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState({ content: [], totalPages: 0 })
  const [page, setPage] = useState(0)

  const load = () => api.get('/admin/enquiries', { params: { page, size: 20 } }).then(r => setEnquiries(r.data))
  useEffect(() => { load() }, [page])

  const toggle = async (e) => {
    await api.patch(`/admin/enquiries/${e.id}/resolved`, null, { params: { resolved: !e.resolved } })
    load()
  }

  return (
    <div>
      <h1>Enquiries</h1>
      {enquiries.content.length === 0 && <p>No enquiries yet.</p>}
      {enquiries.content.map(e => (
        <div key={e.id} className="enquiry-card">
          <div className="order-head">
            <strong>{e.name}</strong> <span>{e.email}</span> <span>{e.phone}</span>
            <span className={`status ${e.resolved ? 'status-delivered' : 'status-pending'}`}>
              {e.resolved ? 'Resolved' : 'Open'}
            </span>
          </div>
          {e.subject && <p><em>{e.subject}</em></p>}
          <p>{e.message}</p>
          <small>{new Date(e.createdAt).toLocaleString('en-IN')}</small>
          <button className="link-btn" onClick={() => toggle(e)}>{e.resolved ? 'Reopen' : 'Mark resolved'}</button>
        </div>
      ))}
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page + 1}</span>
        <button disabled={page + 1 >= enquiries.totalPages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </div>
  )
}
