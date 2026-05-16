import { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from 'react'
import { api } from '../lib/api.js'
import { nanoid } from '../lib/nanoid.js'
import { useAuth } from './useAuth.jsx'
import { useToast } from '../components/ui/Toast.jsx'

const PERSIST_KEY = 'repsearch_pinned_fields'

function loadPinned() {
  try { return new Set(JSON.parse(localStorage.getItem(PERSIST_KEY)) || []) } catch { return new Set() }
}
function savePinned(set) {
  localStorage.setItem(PERSIST_KEY, JSON.stringify([...set]))
}

function freshSet(overrides = {}) {
  return {
    id: nanoid(),
    set_type: 'working',
    weight_kg: null,
    reps: null,
    rir: null,
    failure: false,
    client_ts: Date.now(),
    done: false,
    ...overrides,
  }
}

const WorkoutContext = createContext(null)

export function WorkoutProvider({ children }) {
  const { token } = useAuth()
  const toast = useToast()
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(true)
  const [collapsed, setCollapsed] = useState(new Set())
  const [pinnedFields, setPinnedFields] = useState(loadPinned)
  const [elapsedSec, setElapsedSec] = useState(0)
  const timerRef = useRef(null)
  const debounceRef = useRef(null)
  const workoutRef = useRef(workout)
  workoutRef.current = workout

  // Load active workout when authenticated; clear when not.
  useEffect(() => {
    let cancelled = false
    if (!token) { setWorkout(null); setLoading(false); return }
    setLoading(true)
    api.get('/active-workout')
      .then(d => { if (!cancelled && d.state) setWorkout(d.state) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token])

  // Elapsed timer
  useEffect(() => {
    if (!workout) { clearInterval(timerRef.current); setElapsedSec(0); return }
    const tick = () => setElapsedSec(Math.floor((Date.now() - new Date(workout.startedAt).getTime()) / 1000))
    tick()
    timerRef.current = setInterval(tick, 1000)
    return () => clearInterval(timerRef.current)
  }, [workout?.startedAt])

  const scheduleSync = useCallback((nextState) => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (!nextState) {
        api.del('/active-workout').catch(() => {})
      } else {
        api.put('/active-workout', { state: nextState }).catch(() => {})
      }
    }, 1000)
  }, [])

  const update = useCallback((fn) => {
    setWorkout(prev => {
      const next = fn(prev)
      scheduleSync(next)
      return next
    })
  }, [scheduleSync])

  const startWorkout = useCallback((opts = {}) => {
    const { name = null, dayLabel = null, exercises: templateExercises = [] } = opts
    const w = {
      startedAt: new Date().toISOString(),
      name,
      dayLabel,
      exercises: templateExercises.map(e => ({
        exerciseId: e.exerciseId || e.exercise_id || e.id,
        exerciseName: e.exerciseName || e.name || '',
        primary_muscle: e.primary_muscle || null,
        equipment_type: e.equipment_type || null,
        sets: [],
      })),
    }
    setCollapsed(new Set())
    update(() => w)
  }, [update])

  const addExercise = useCallback((exercise) => {
    update(prev => {
      if (!prev) return prev
      const already = prev.exercises.findIndex(e => e.exerciseId === (exercise.id || exercise.exerciseId))
      if (already !== -1) return prev
      return {
        ...prev,
        exercises: [...prev.exercises, {
          exerciseId: exercise.id || exercise.exerciseId,
          exerciseName: exercise.name || exercise.exerciseName || '',
          primary_muscle: exercise.primary_muscle || null,
          equipment_type: exercise.equipment_type || null,
          sets: [],
        }],
      }
    })
  }, [update])

  const removeExercise = useCallback((exerciseIdx) => {
    update(prev => {
      if (!prev) return prev
      const exercises = prev.exercises.filter((_, i) => i !== exerciseIdx)
      return { ...prev, exercises }
    })
  }, [update])

  const addSet = useCallback((exerciseIdx, overrides = {}) => {
    update(prev => {
      if (!prev) return prev
      const exercises = prev.exercises.map((ex, i) => {
        if (i !== exerciseIdx) return ex
        const lastSet = ex.sets[ex.sets.length - 1]
        return {
          ...ex,
          sets: [...ex.sets, freshSet({
            weight_kg: lastSet?.weight_kg ?? null,
            reps: lastSet?.reps ?? null,
            set_type: lastSet?.set_type ?? 'working',
            client_ts: Date.now(),
            ...overrides,
          })],
        }
      })
      return { ...prev, exercises }
    })
  }, [update])

  const removeSet = useCallback((exerciseIdx, setIdx) => {
    update(prev => {
      if (!prev) return prev
      const exercises = prev.exercises.map((ex, i) => {
        if (i !== exerciseIdx) return ex
        return { ...ex, sets: ex.sets.filter((_, j) => j !== setIdx) }
      })
      return { ...prev, exercises }
    })
  }, [update])

  const updateSet = useCallback((exerciseIdx, setIdx, patch) => {
    update(prev => {
      if (!prev) return prev
      const exercises = prev.exercises.map((ex, i) => {
        if (i !== exerciseIdx) return ex
        return {
          ...ex,
          sets: ex.sets.map((s, j) => j !== setIdx ? s : { ...s, ...patch }),
        }
      })
      return { ...prev, exercises }
    })
  }, [update])

  const toggleCollapsed = useCallback((idx) => {
    setCollapsed(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx); else next.add(idx)
      return next
    })
  }, [])

  const pinField = useCallback((field) => {
    setPinnedFields(prev => {
      const next = new Set(prev)
      next.add(field)
      savePinned(next)
      return next
    })
  }, [])

  const unpinField = useCallback((field) => {
    setPinnedFields(prev => {
      const next = new Set(prev)
      next.delete(field)
      savePinned(next)
      return next
    })
  }, [])

  const finishWorkout = useCallback(async (meta = {}, options = {}) => {
    const w = workoutRef.current
    if (!w) return null
    // session_position computed by backend from set_number + timestamps; here we just send the sets in order.
    const allSets = []
    for (const ex of w.exercises) {
      ex.sets.forEach((s, idx) => {
        if (!s.done && s.weight_kg == null && s.reps == null) return
        allSets.push({
          exercise_id: ex.exerciseId,
          set_number: idx + 1,
          set_type: s.set_type,
          weight_kg: s.weight_kg,
          reps: s.reps,
          rir: s.rir,
          failure: s.failure ? 1 : 0,
          rom_category: s.rom_category || null,
          tempo_tag: s.tempo_tag || null,
          intensity_technique: s.intensity_technique || null,
          machine_brand: s.machine_brand || null,
          machine_model: s.machine_model || null,
          equipment_type: s.equipment_type || ex.equipment_type || null,
          pain_flag: s.pain_flag ? 1 : 0,
          variation_details: s.variation_details || null,
          client_ts: s.client_ts,
        })
      })
    }
    const durationMin = Math.max(1, Math.round(elapsedSec / 60))
    try {
      const result = await api.post('/workouts', {
        date: w.startedAt.slice(0, 10),
        start_time: w.startedAt,
        duration_min: durationMin,
        workout_day: w.dayLabel || null,
        sets: allSets,
        ...meta,
      })
      clearTimeout(debounceRef.current)
      await api.del('/active-workout').catch(() => {})
      if (!options.keepLocal) {
        setWorkout(null)
        setCollapsed(new Set())
      }
      return result
    } catch (err) {
      toast(err.message || 'Failed to save workout', 'error')
      return null
    }
  }, [elapsedSec, toast])

  const clearLocalWorkout = useCallback(() => {
    setWorkout(null)
    setCollapsed(new Set())
  }, [])

  const discardWorkout = useCallback(async () => {
    clearTimeout(debounceRef.current)
    await api.del('/active-workout').catch(() => {})
    setWorkout(null)
    setCollapsed(new Set())
  }, [])

  const sortedExercises = useMemo(() => {
    if (!workout) return []
    const withIdx = workout.exercises.map((ex, originalIdx) => ({ ...ex, originalIdx }))
    const withSets = withIdx.filter(ex => ex.sets.length > 0)
    const withoutSets = withIdx.filter(ex => ex.sets.length === 0)
    withSets.sort((a, b) => {
      const aTs = Math.min(...a.sets.map(s => s.client_ts))
      const bTs = Math.min(...b.sets.map(s => s.client_ts))
      return aTs - bTs
    })
    return [...withSets, ...withoutSets]
  }, [workout])

  const value = {
    workout,
    loading,
    sortedExercises,
    collapsed,
    pinnedFields,
    elapsedSec,
    startWorkout,
    addExercise,
    removeExercise,
    addSet,
    removeSet,
    updateSet,
    toggleCollapsed,
    pinField,
    unpinField,
    finishWorkout,
    clearLocalWorkout,
    discardWorkout,
  }

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext)
  if (!ctx) throw new Error('useWorkout must be used inside <WorkoutProvider>')
  return ctx
}
