import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const user = await register(form)
      const dest = location.state?.from?.pathname || (user.role === 'ADMIN' ? '/admin' : '/account')
      navigate(dest, { replace: true })
    } catch (err) {
      const d = err.response?.data
      setError(d?.error === 'Validation failed' ? JSON.stringify(d.fields) : (d?.error || 'Registration failed'))
    } finally { setLoading(false) }
  }

  return (
    <div className="container page auth-page">
      <form onSubmit={submit} className="form auth-form">
        <h1>Create Account</h1>
        <input placeholder="Full name" required value={form.name}
               onChange={e => setForm({ ...form, name: e.target.value })} />
        <input type="email" placeholder="Email" required value={form.email}
               onChange={e => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Phone (optional)" value={form.phone}
               onChange={e => setForm({ ...form, phone: e.target.value })} />
        <input type="password" placeholder="Password (min 6 chars)" required minLength={6} value={form.password}
               onChange={e => setForm({ ...form, password: e.target.value })} />
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? '…' : 'Register'}</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  )
}
