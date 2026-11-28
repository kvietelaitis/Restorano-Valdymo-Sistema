import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/** Cart belongs to one location at a time: { restaurantId, restaurantName, lines: [{ item, quantity }] } */
const CartContext = createContext(null)
const KEY = 'smukle.cart'
const EMPTY = { restaurantId: null, restaurantName: '', lines: [] }

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? EMPTY } catch { return EMPTY }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(load)
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(0)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)) } catch { /* ignore */ }
  }, [cart])

  const value = useMemo(() => {
    const count = cart.lines.reduce((n, l) => n + l.quantity, 0)
    const total = cart.lines.reduce((n, l) => n + l.quantity * Number(l.item.price), 0)
    return {
      cart, count, total, open, setOpen, bump,
      /** true if adding from this restaurant would replace a cart from another location */
      conflicts: (restaurant) => cart.lines.length > 0 && cart.restaurantId !== restaurant.id,
      add(restaurant, item, quantity = 1) {
        setCart((c) => {
          const base = c.restaurantId === restaurant.id ? c : { restaurantId: restaurant.id, restaurantName: restaurant.name, lines: [] }
          const existing = base.lines.find((l) => l.item.id === item.id)
          const lines = existing
            ? base.lines.map((l) => (l.item.id === item.id ? { ...l, quantity: Math.min(50, l.quantity + quantity) } : l))
            : [...base.lines, { item, quantity }]
          return { ...base, lines }
        })
        setBump((b) => b + 1)
      },
      setQuantity(itemId, quantity) {
        setCart((c) => ({
          ...c,
          lines: quantity <= 0 ? c.lines.filter((l) => l.item.id !== itemId)
            : c.lines.map((l) => (l.item.id === itemId ? { ...l, quantity: Math.min(50, quantity) } : l)),
        }))
      },
      clear: () => setCart(EMPTY),
    }
  }, [cart, open, bump])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
