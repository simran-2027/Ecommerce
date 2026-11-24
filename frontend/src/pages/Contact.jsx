import { useState } from 'react'
import api from '../api.js'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [status, setStatus] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/contact', form)
      setStatus('Thank you! We will get back to you soon.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      setStatus('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="container page contact">
      <h1>Contact Us</h1>
      <div className="contact-grid">
        <div>
          <h3>Get in touch</h3>
          <p>Email: hello@kreya.com</p>
          <p>Phone: +91 98765 43210</p>
          <p>Mon–Sat, 10am–7pm IST</p>
        </div>
        <form onSubmit={submit} className="form">
          <input placeholder="Name *" required value={form.name}
                 onChange={e => setForm({ ...form, name: e.target.value })} />
          <input type="email" placeholder="Email *" required value={form.email}
                 onChange={e => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Phone" value={form.phone}
                 onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Subject" value={form.subject}
                 onChange={e => setForm({ ...form, subject: e.target.value })} />
          <textarea placeholder="Message *" required rows={5} value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })} />
          <button className="btn btn-primary">Send Message</button>
          {status && <p className="form-msg">{status}</p>}
        </form>
      </div>
    </div>
  )
}
