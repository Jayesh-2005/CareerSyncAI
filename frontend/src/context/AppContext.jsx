import { createContext, useContext, useMemo, useState, useEffect } from 'react'
import api from '../services/api'

const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('token'))
  })

  const [user, setUser] = useState(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        return JSON.parse(userStr)
      } catch (e) {
        console.error('Failed to parse user data from localStorage', e)
        return null
      }
    }
    return null
  })

  const [theme, setTheme] = useState('dark')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    
    if (token) {
      api.get('/api/profile')
        .then((res) => {
          if (res.data?.profile) {
            setUser(res.data.profile)
            localStorage.setItem('user', JSON.stringify(res.data.profile))
          }
        })
        .catch((err) => {
          console.error('Failed to sync profile from backend:', err)
          if (err.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            setIsAuthenticated(false)
            setUser(null)
          }
        })
    }
  }, [])

  const value = useMemo(
    () => ({
      isAuthenticated,
      setIsAuthenticated,
      user,
      setUser,
      theme,
      setTheme,
      notificationsEnabled,
      setNotificationsEnabled,
    }),
    [isAuthenticated, user, theme, notificationsEnabled],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useAppContext = () => useContext(AppContext)
