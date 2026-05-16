import { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../lib/api.js'

export function useDailyCheckin(toast) {
  const [todayLog, setTodayLog] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const timerRef = useRef(null)

  const today = new Date().toISOString().slice(0, 10)

  const loadToday = useCallback(async () => {
    try {
      const data = await api.get(`/daily-log/${today}`)
      setTodayLog(data.log || null)
      return data.log
    } catch {
      setTodayLog(null)
      return null
    }
  }, [today])

  // Called when user lands on /community — schedule modal if no check-in yet
  const scheduleModalIfNeeded = useCallback(() => {
    clearTimeout(timerRef.current)
    if (todayLog) return
    timerRef.current = setTimeout(() => setShowModal(true), 1200)
  }, [todayLog])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const submitCheckin = useCallback(async (payload) => {
    setLoading(true)
    try {
      const data = await api.post('/daily-log', { ...payload, date: today })
      setTodayLog(data.log)
      setShowModal(false)
      return data.log
    } catch (err) {
      if (toast) toast(err.message || 'Failed to save check-in', 'error')
      return null
    } finally {
      setLoading(false)
    }
  }, [today, toast])

  const dismissModal = useCallback(() => {
    clearTimeout(timerRef.current)
    setShowModal(false)
  }, [])

  return {
    todayLog,
    showModal,
    loading,
    loadToday,
    scheduleModalIfNeeded,
    submitCheckin,
    dismissModal,
  }
}
