import { createContext, useContext, useEffect, useState } from 'react'
import { Auth, getSession, setSession, subscribe } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setState] = useState(getSession)
  useEffect(() => subscribe(setState), [])

  const value = {
    user: session?.user ?? null,
    isAdmin: session?.user?.role === 'ADMIN',
    isClient: session?.user?.role === 'CLIENT',
    isWaiter: session?.user?.role === 'WAITER',
    isStaff: ['ADMIN', 'WAITER'].includes(session?.user?.role),
    async login(email, password) {
      const s = await Auth.login(email, password)
      setSession(s)
      return s.user
    },
    async register({ name, email, password }) {
      await Auth.register({ name, email, password })
      const s = await Auth.login(email, password)
      setSession(s)
      return s.user
    },
    async logout() {
      const rt = getSession()?.refreshToken
      setSession(null)
      if (rt) await Auth.logout(rt).catch(() => {})
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
