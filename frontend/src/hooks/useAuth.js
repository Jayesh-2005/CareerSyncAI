import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAppContext } from '../context/AppContext'

export function useAuth() {
  const navigate = useNavigate()
  const { setIsAuthenticated, setUser } = useAppContext()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const signup = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/auth/register', payload)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed')
      return null
    } finally {
      setLoading(false)
    }
  }

  const login = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/auth/login', payload)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      setIsAuthenticated(true)
      setUser(response.data.user)
      if (response.data.user?.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/dashboard')
      }
      return response.data
    } catch (err) {
      console.error('Login error:', err)
      console.error('Error response:', err.response)
      console.error('Error data:', err.response?.data)
      setError(err.response?.data?.message || err.message || 'Login failed')
      return null
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
    setUser(null)
    navigate('/login')
  }

  return { signup, login, logout, loading, error }
}
