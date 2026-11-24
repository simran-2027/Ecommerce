import { useEffect, useState } from 'react'
import api from '../../api.js'

export default function AdminSettings() {
  const [settings, setSettings] = useState({ shippingFee: '', freeShippingThreshold: '', codEnabled: 'true' })
  const [content, setContent] = useState({ announcementText: '', heroTitle: '', heroSubtitle: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/admin/settings').then(r => {
      setSettings(r.data)
      setContent({
        announcementText: r.data.announcementText || '',
        heroTitle: r.data.heroTitle || '',
        heroSubtitle: r.data.heroSubtitle || '',
      })
    }).catch(() => {})
  }, [])

  const save = async (e) => {
    e.preventDefault()
    setLoading(true); setMsg('')
    try {
      const { data } = await api.put('/admin/settings', { ...settings, ...content })
      setSettings(data)
      setMsg('Settings saved.')
    } catch {
      setMsg('Failed to save settings.')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <h1>Settings</h1>
      <form onSubmit={save} className="form settings-form">
        <h3>Shipping & Payments</h3>
        <label>
          Shipping fee (₹)
          <input type="number" step="0.01" min="0" required value={settings.shippingFee}
                 onChange={e => setSettings({ ...settings, shippingFee: e.target.value })} />
        </label>
        <label>
          Free shipping above (₹) — set 0 to disable
          <input type="number" step="0.01" min="0" required value={settings.freeShippingThreshold}
                 onChange={e => setSettings({ ...settings, freeShippingThreshold: e.target.value })} />
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={settings.codEnabled === 'true'}
                 onChange={e => setSettings({ ...settings, codEnabled: e.target.checked ? 'true' : 'false' })} />
          Enable Cash on Delivery (COD) at checkout
        </label>

        <h3>Website Content</h3>
        <label>
          Announcement bar text (leave empty to hide)
          <input value={content.announcementText} placeholder="e.g. Free shipping on orders above ₹999"
                 onChange={e => setContent({ ...content, announcementText: e.target.value })} />
        </label>
        <label>
          Hero title
          <input value={content.heroTitle}
                 onChange={e => setContent({ ...content, heroTitle: e.target.value })} />
        </label>
        <label>
          Hero subtitle
          <input value={content.heroSubtitle}
                 onChange={e => setContent({ ...content, heroSubtitle: e.target.value })} />
        </label>

        <p className="hint">Shipping fee is added to the order total at checkout. Free shipping applies when subtotal ≥ threshold. Individual products can also disable COD from the product form.</p>
        {msg && <p className="form-msg">{msg}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save Settings'}</button>
      </form>
    </div>
  )
}
