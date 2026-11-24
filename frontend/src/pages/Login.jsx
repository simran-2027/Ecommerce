import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const user = await login(form.email, form.password)
      const dest = location.state?.from?.pathname || (user.role === 'ADMIN' ? '/admin' : '/account')
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="container page auth-page">
      <form onSubmit={submit} className="form auth-form">
        <h1>Login</h1>
        <input type="email" placeholder="Email" required value={form.email}
               onChange={e => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" required value={form.password}
               onChange={e => setForm({ ...form, password: e.target.value })} />
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? '…' : 'Login'}</button>
        <p>New here? <Link to="/register" state={location.state}>Create an account</Link></p>
      </form>
    </div>
  )
}
