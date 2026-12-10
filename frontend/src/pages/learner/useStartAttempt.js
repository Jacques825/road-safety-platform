import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useErrorMessage } from '../../components/ui/Feedback'
import { api } from '../../services/api'

/** Start a quiz or exam and open it. Returns { start, starting, startError }. */
export function useStartAttempt() {
  const navigate = useNavigate()
  const toMessage = useErrorMessage()
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState(null)

  async function start(payload) {
    setStarting(true)
    setStartError(null)
    try {
      const attempt = await api.post('/attempts/', payload)
      navigate(attempt.kind === 'mock_exam' ? `/app/exam/${attempt.id}` : `/app/practice/${attempt.id}`)
    } catch (error) {
      setStartError({ message: toMessage(error), code: error.code })
    } finally {
      setStarting(false)
    }
  }

  return { start, starting, startError }
}
