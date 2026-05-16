import { useState, useMemo } from 'react'
import { Sheet } from '../ui/Sheet.jsx'
import { SEED_EXERCISES } from '../../lib/exercises.js'
import { muscleColor } from '../../lib/musclePalette.js'

export default function AddExerciseSheet({ open, onClose, onPick, excludeIds = [] }) {
  const [query, setQuery] = useState('')
  const excludeSet = useMemo(() => new Set(excludeIds), [excludeIds])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SEED_EXERCISES
      .filter(e => !excludeSet.has(e.id))
      .filter(e => !q || e.name.toLowerCase().includes(q) || e.primary_muscle.toLowerCase().includes(q))
      .slice(0, 80)
  }, [query, excludeSet])

  return (
    <Sheet open={open} onClose={onClose} title="Add exercise">
      <div className="p-4 space-y-3">
        <input
          autoFocus
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search exercise or muscle"
          className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none"
        />
        <div className="space-y-1 max-h-[60vh] overflow-y-auto -mx-1 px-1 pb-4">
          {filtered.length === 0 && (
            <p className="text-center text-sm text-gray-500 py-8">No exercises match.</p>
          )}
          {filtered.map(ex => (
            <button
              key={ex.id}
              onClick={() => { onPick(ex); onClose() }}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-900 active:bg-gray-800 transition-colors text-left"
            >
              <span
                className="w-1 self-stretch rounded-full"
                style={{ background: muscleColor(ex.primary_muscle) }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-white font-medium truncate">{ex.name}</div>
                <div className="text-xs text-gray-500">{ex.primary_muscle} · {ex.equipment_type}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}
