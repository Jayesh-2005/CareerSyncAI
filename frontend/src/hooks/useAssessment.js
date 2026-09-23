import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export function useAssessment() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getPrediction = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/ml/predict', payload)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed')
      return null
    } finally {
      setLoading(false)
    }
  }

  const submitAssessment = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/ml/predict', payload)
      navigate('/career-result', { state: { prediction: response.data } })
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed')
      return null
    } finally {
      setLoading(false)
    }
  }

  return { submitAssessment, getPrediction, loading, error }
}
