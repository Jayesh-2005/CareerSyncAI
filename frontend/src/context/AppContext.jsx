import { createContext, useContext, useMemo, useState, useEffect } from 'react'

const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('dark')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    setIsAuthenticated(Boolean(token))
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (e) {
        console.error('Failed to parse user data from localStorage', e)
      }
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
