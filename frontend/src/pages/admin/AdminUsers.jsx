import { useEffect, useState } from 'react'
import api from '../../api.js'

export default function AdminUsers() {
  const [users, setUsers] = useState({ content: [], totalPages: 0 })
  const [page, setPage] = useState(0)

  const load = () => api.get('/admin/users', { params: { page, size: 20 } }).then(r => setUsers(r.data))
  useEffect(() => { load() }, [page])

  const toggle = async (u) => {
    await api.patch(`/admin/users/${u.id}/enabled`, null, { params: { enabled: !u.enabled } })
    load()
  }

  return (
    <div>
      <h1>Users</h1>
      <table className="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {users.content.map(u => (
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td>
              <td>{u.role}</td>
              <td>{u.enabled ? 'Active' : 'Disabled'}</td>
              <td><button className="link-btn" onClick={() => toggle(u)}>{u.enabled ? 'Disable' : 'Enable'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page + 1}</span>
        <button disabled={page + 1 >= users.totalPages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </div>
  )
}
