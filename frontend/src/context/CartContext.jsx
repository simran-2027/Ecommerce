import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../api.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(null)
  const [count, setCount] = useState(0)

  const refresh = useCallback(async () => {
    if (!user) { setCart(null); setCount(0); return }
    try {
      const { data } = await api.get('/cart')
      setCart(data)
      setCount(data.items.reduce((s, i) => s + i.quantity, 0))
    } catch { /* ignore */ }
  }, [user])

  useEffect(() => { refresh() }, [refresh])

  const add = async (productId, quantity = 1) => {
    const { data } = await api.post('/cart/items', { productId, quantity })
    setCart(data)
    setCount(data.items.reduce((s, i) => s + i.quantity, 0))
    return data
  }

  const updateQty = async (productId, quantity) => {
    const { data } = await api.put(`/cart/items/${productId}`, null, { params: { quantity } })
    setCart(data)
    setCount(data.items.reduce((s, i) => s + i.quantity, 0))
    return data
  }

  const remove = async (productId) => updateQty(productId, 0)

  const clear = async () => {
    await api.delete('/cart')
    setCart({ items: [] })
    setCount(0)
  }

  const subtotal = cart?.items.reduce(
    (s, i) => s + Number(i.product.price) * i.quantity, 0) || 0

  return (
    <CartContext.Provider value={{ cart, count, subtotal, refresh, add, updateQty, remove, clear }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
