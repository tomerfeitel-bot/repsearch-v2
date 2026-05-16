import { useEffect, useState } from 'react'
import { splitDaysForProfile } from '../../lib/splits.js'
import { useAuth } from '../../hooks/useAuth.jsx'
import { Sheet } from '../ui/Sheet.jsx'
import { api } from '../../lib/api.js'

const DAY_HINTS = {
  Push: 'Chest, Shoulders, Triceps',
  Pull: 'Back, Biceps, Rear Delts',
  Legs: 'Quads, Hamstrings, Glutes, Calves',
  Upper: 'Chest, Back, Shoulders, Arms',
  Lower: 'Quads, Hamstrings, Glutes, Calves',
  'Full Body': 'Everything in one session',
  Chest: 'Chest day',
  Back: 'Back day',
  Shoulders: 'Shoulder day',
  Arms: 'Biceps + Triceps',
  Other: 'Cardio, mobility, or off-split',
}

export default function StartScreen({ onStart }) {
  const { user } = useAuth()
  const days = splitDaysForProfile(user)
  const [recentOpen, setRecentOpen] = useState(false)
  const [recent, setRecent] = useState([])
  const [recentLoading, setRecentLoading] = useState(false)

  async function loadRecent() {
    setRecentOpen(true)
    if (recent.length) return
    setRecentLoading(true)
    try {
      const data = await api.get('/workouts?limit=15')
      setRecent(data.workouts || [])
    } catch {} finally {
      setRecentLoading(false)
    }
  }

  function repeatPast(w) {
    // Group sets by exercise, ordered by session_position then set_number
    const exMap = new Map()
    const order = []
    for (const s of w.sets || []) {
      if (!exMap.has(s.exercise_id)) {
        exMap.set(s.exercise_id, { exerciseId: s.exercise_id, exerciseName: s.exercise_id, primary_muscle: null, equipment_type: s.equipment_type, sets: [] })
        order.push(s.exercise_id)
      }
      // Don't pre-populate sets — Hevy's behavior is empty rows with ghosted previous-session hints.
    }
    onStart({
      dayLabel: w.workout_day || null,
      exercises: order.map(id => exMap.get(id)),
    })
    setRecentOpen(false)
  }

  return (
    <div className="px-4 pt-4 pb-24 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Start a workout</h1>
        <p className="text-sm text-gray-500 mt-1">Pick a split day or repeat a past session.</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Today's split</h2>
        <div className="space-y-2">
          {days.map(day => (
            <button
              key={day}
              onClick={() => onStart({ dayLabel: day, exercises: [] })}
              className="w-full text-left bg-gray-900 hover:bg-gray-850 active:bg-gray-800 border border-gray-800 hover:border-indigo-600/40 rounded-2xl p-4 transition-colors"
            >
              <div className="font-semibold text-white text-lg">{day}</div>
              <div className="text-xs text-gray-500 mt-0.5">{DAY_HINTS[day] || ''}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">More options</h2>
        <button
          onClick={loadRecent}
          className="w-full text-left bg-gray-900 hover:bg-gray-850 border border-gray-800 rounded-2xl p-4 transition-colors"
        >
          <div className="font-medium text-gray-200">Repeat a past workout</div>
          <div className="text-xs text-gray-500 mt-0.5">Start from any session you've logged.</div>
        </button>
        <button
          onClick={() => onStart({ exercises: [] })}
          className="text-sm text-gray-500 hover:text-gray-300 underline-offset-4 hover:underline px-2 py-2"
        >
          Start blank
        </button>
      </section>

      <Sheet open={recentOpen} onClose={() => setRecentOpen(false)} title="Repeat past workout">
        <div className="p-4 space-y-2 max-h-[60vh]">
          {recentLoading && <p className="text-center text-gray-500 text-sm py-6">Loading...</p>}
          {!recentLoading && recent.length === 0 && (
            <p className="text-center text-gray-500 text-sm py-6">No past workouts yet.</p>
          )}
          {recent.map(w => {
            const exerciseCount = new Set((w.sets || []).map(s => s.exercise_id)).size
            return (
              <button
                key={w.id}
                onClick={() => repeatPast(w)}
                className="w-full text-left p-3 rounded-xl bg-gray-800 hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium text-white">{w.workout_day || 'Workout'}</div>
                  <div className="text-xs text-gray-500 font-mono">{w.date}</div>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{exerciseCount} exercises · {w.duration_min}min</div>
              </button>
            )
          })}
        </div>
      </Sheet>
    </div>
  )
}
