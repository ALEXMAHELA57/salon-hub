import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, getTokens, setTokens } from './api.js'

const C = createContext()
export const useStore = () => useContext(C)

export function Store({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('sh_cart')) || [] } catch { return [] } })
  useEffect(() => { try { localStorage.setItem('sh_cart', JSON.stringify(cart)) } catch {} }, [cart])

  const me = useCallback(() => api('/auth/me/').then(setUser).catch(() => setUser(null)), [])
  useEffect(() => { (getTokens() ? me() : Promise.resolve()).finally(() => setReady(true)) }, [me])

  const login = async (username, password) => {
    setTokens(await api('/auth/token/', { method: 'POST', body: { username, password }, auth: false }))
    await me()
  }
  const logout = () => { setTokens(null); setUser(null) }
  const add = (p) => setCart((c) => c.find((x) => x.id === p.id)
    ? c.map((x) => x.id === p.id ? { ...x, qty: Math.min(x.qty + 1, 50) } : x)
    : [...c, { id: p.id, name: p.name, price: +p.price, qty: 1 }])
  const setQty = (id, qty) => setCart((c) => c.map((x) => x.id === id ? { ...x, qty: Math.max(1, Math.min(50, qty)) } : x))
  const remove = (id) => setCart((c) => c.filter((x) => x.id !== id))

  return <C.Provider value={{ user, ready, me, login, logout, cart, add, setQty, remove, clear: () => setCart([]) }}>{children}</C.Provider>
}