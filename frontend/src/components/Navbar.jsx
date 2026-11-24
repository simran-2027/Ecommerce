import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo"><img src="/logo.jpeg" alt="Kreya" className="logo-img" /></Link>
        <nav className={menu ? 'nav-links open' : 'nav-links'}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/products">Shop</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <>
              <NavLink to="/account">My Account</NavLink>
              <button className="link-btn" onClick={() => { logout(); navigate('/') }}>Logout</button>
            </>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>
        <div className="nav-actions">
          <Link to="/cart" className="cart-link">Cart {count > 0 && <span className="badge">{count}</span>}</Link>
          <button className="hamburger" onClick={() => setMenu(!menu)}>☰</button>
        </div>
      </div>
    </header>
  )
}
