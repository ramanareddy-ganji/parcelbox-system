import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi } from '../services/api'
import { toast } from 'react-toastify'

interface User {
  userId: number
  email: string
  firstName: string
  lastName: string
  phone: string
  role: string
  customerId?: number
  customerCode?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  isManager: boolean
  isCustomer: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<{ role: string }>
  register: (data: any) => Promise<void>
  logout: () => void
  updateUser: (updated: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    const token = localStorage.getItem('accessToken')
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.clear()
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    const data = res.data.data
    localStorage.setItem('accessToken', data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    localStorage.setItem('user', JSON.stringify(data))
    setUser(data)
    toast.success(`Welcome back, ${data.firstName}!`)
    return data
  }

  const register = async (formData: any) => {
    const res = await authApi.register(formData)
    const data = res.data.data
    localStorage.setItem('accessToken', data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    localStorage.setItem('user', JSON.stringify(data))
    setUser(data)
    toast.success('Registration successful! Welcome to ParcelBox!')
  }

  const logout = () => {
    if (user) {
      authApi.logout(user.userId).catch(() => {})
    }
    localStorage.clear()
    setUser(null)
    toast.info('Logged out successfully')
  }

  const updateUser = (updated: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev
      const next = { ...prev, ...updated }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }

  const isAdmin = user?.role === 'ROLE_ADMIN'
  const isManager = user?.role === 'ROLE_MANAGER' || isAdmin
  const isCustomer = user?.role === 'ROLE_CUSTOMER'

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin,
      isManager,
      isCustomer,
      loading,
      login,
      register,
      logout,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
