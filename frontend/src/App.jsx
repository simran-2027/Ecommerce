import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import useSeo from './useSeo.js'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import MyAccount from './pages/MyAccount.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminProducts from './pages/admin/AdminProducts.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import AdminEnquiries from './pages/admin/AdminEnquiries.jsx'
import AdminPayments from './pages/admin/AdminPayments.jsx'
import AdminReports from './pages/admin/AdminReports.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import TrackOrder from './pages/TrackOrder.jsx'

const ROUTE_SEO = {
  '/': ['Home', 'Pure honey, dry fruits and natural wellness products'],
  '/products': ['Shop', 'Browse our collection of honey, dry fruits, oils, teas and spices'],
  '/about': ['About Us', 'Learn about Kreya'],
  '/contact': ['Contact Us', 'Get in touch with the Kreya team'],
  '/track-order': ['Track Order', 'Track your Kreya order'],
  '/login': ['Login', 'Sign in to your Kreya account'],
  '/register': ['Create Account', 'Create your Kreya account'],
  '/cart': ['Cart', 'Review your cart'],
  '/checkout': ['Checkout', 'Complete your order'],
  '/order-success': ['Order Confirmed', 'Your order was placed'],
  '/account': ['My Account', 'Orders, addresses and wishlist'],
  '/admin': ['Admin', 'Kreya admin panel'],
}

export default function App() {
  const { pathname } = useLocation()
  const base = '/' + pathname.split('/')[1]
  const [title, desc] = ROUTE_SEO[base] || ROUTE_SEO['/']
  useSeo(title, desc)
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/order-success" element={<RequireAuth><OrderSuccess /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><MyAccount /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="enquiries" element={<AdminEnquiries />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
