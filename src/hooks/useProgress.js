import { useState, useCallback } from 'react'
import { api } from '../lib/api.js'

export function useProgress(toast) {
  const [workouts, setWorkouts] = useState([])
  const [workoutsMeta, setWorkoutsMeta] = useState({ total: 0, offset: 0, hasMore: false })
  const [workoutsLoading, setWorkoutsLoading] = useState(false)

  const [prs, setPrs] = useState([])
  const [prsLoading, setPrsLoading] = useState(false)

  const [bodyMetrics, setBodyMetrics] = useState([])
  const [bodyMetricsLoading, setBodyMetricsLoading] = useState(false)

  const loadWorkouts = useCallback(async (opts = {}) => {
    const { limit = 25, offset = 0, from, to, day, replace = true } = opts
    setWorkoutsLoading(true)
    try {
      const qs = new URLSearchParams({ limit, offset })
      if (from) qs.set('from', from)
      if (to) qs.set('to', to)
      if (day) qs.set('day', day)
      const data = await api.get(`/workouts?${qs}`)
      setWorkouts(prev => replace ? data.workouts : [...prev, ...data.workouts])
      setWorkoutsMeta({
        total: data.total,
        offset: offset + data.workouts.length,
        hasMore: offset + data.workouts.length < data.total,
      })
    } catch (err) {
      if (toast) toast(err.message || 'Failed to load workouts', 'error')
    } finally {
      setWorkoutsLoading(false)
    }
  }, [toast])

  const loadMoreWorkouts = useCallback((opts = {}) => {
    loadWorkouts({ ...opts, offset: workoutsMeta.offset, replace: false })
  }, [loadWorkouts, workoutsMeta.offset])

  const loadPrs = useCallback(async () => {
    setPrsLoading(true)
    try {
      const data = await api.get('/prs')
      setPrs(data.prs || [])
    } catch (err) {
      if (toast) toast(err.message || 'Failed to load PRs', 'error')
    } finally {
      setPrsLoading(false)
    }
  }, [toast])

  const loadBodyMetrics = useCallback(async () => {
    setBodyMetricsLoading(true)
    try {
      const data = await api.get('/body-metrics')
      setBodyMetrics(data.history || [])
    } catch (err) {
      if (toast) toast(err.message || 'Failed to load body metrics', 'error')
    } finally {
      setBodyMetricsLoading(false)
    }
  }, [toast])

  const logBodyMetric = useCallback(async (payload) => {
    try {
      const data = await api.post('/body-metrics', payload)
      const entry = data.entry
      setBodyMetrics(prev => {
        const existing = prev.findIndex(m => m.date === entry?.date)
        if (existing !== -1) {
          const next = [...prev]; next[existing] = entry; return next
        }
        return [entry, ...prev]
      })
      return entry
    } catch (err) {
      if (toast) toast(err.message || 'Failed to log body metric', 'error')
      return null
    }
  }, [toast])

  return {
    workouts,
    workoutsMeta,
    workoutsLoading,
    loadWorkouts,
    loadMoreWorkouts,
    prs,
    prsLoading,
    loadPrs,
    bodyMetrics,
    bodyMetricsLoading,
    loadBodyMetrics,
    logBodyMetric,
  }
}
