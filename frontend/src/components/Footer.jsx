import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>Kreya</h3>
          <p>Pure honey, dry fruits and natural wellness products — straight from nature to your home.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All Products</Link>
          <Link to="/products?featured=1">Featured</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/track-order">Track Order</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login / Register</Link>
          <Link to="/account">My Orders</Link>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Kreya. All rights reserved.</div>
    </footer>
  )
}
