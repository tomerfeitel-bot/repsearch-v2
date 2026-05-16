import { useState, useMemo } from 'react'
import SetRow from './SetRow.jsx'
import { muscleColor } from '../../lib/musclePalette.js'

const RESEARCH_FIELDS = [
  { key: 'rir',                 label: 'RIR',         type: 'number',  step: '1' },
  { key: 'rom_category',        label: 'ROM',         type: 'select',  options: ['', 'full', 'partial', 'lengthened', 'shortened'] },
  { key: 'intensity_technique', label: 'Technique',   type: 'select',  options: ['', 'straight', 'drop_set', 'rest_pause', 'myo_rep', 'cluster', 'partial', 'paused'] },
  { key: 'tempo_tag',           label: 'Tempo',       type: 'select',  options: ['', 'controlled', 'explosive', '3010', '2020', 'paused'] },
]

export default function ExerciseCard({
  exercise,            // { exerciseId, exerciseName, primary_muscle, equipment_type, sets, originalIdx }
  index,               // originalIdx in the workout (used by hook functions)
  prevSession,         // [{ weight_kg, reps }, ...] — last session's sets for this exercise
  pinnedFields,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onPinField,
  onUnpinField,
  onPickRestSec,
  onOpenPrevious,
  onSetCompleted,      // (set) => void — triggers rest timer in parent
}) {
  const [expandedSet, setExpandedSet] = useState(null)
  const muscle = exercise.primary_muscle
  const lastTop = prevSession?.length
    ? prevSession.reduce((best, s) => (s.weight_kg ?? 0) > (best.weight_kg ?? 0) ? s : best, prevSession[0])
    : null

  // Apply pinned values: for each set after the first that *set* a pinned field's value,
  // missing field on subsequent sets inherits that value (display only via pinnedPills).
  const pinnedByIndex = useMemo(() => {
    const pinned = [...pinnedFields]
    const lastValueOf = {}
    return exercise.sets.map(s => {
      const pills = []
      for (const f of pinned) {
        if (s[f] != null && s[f] !== '') {
          lastValueOf[f] = s[f]
        } else if (lastValueOf[f] != null) {
          pills.push({ field: f, value: lastValueOf[f] })
        }
      }
      return pills
    })
  }, [exercise.sets, pinnedFields])

  function handleToggleDone(setIdx) {
    const s = exercise.sets[setIdx]
    const newDone = !s.done
    onUpdateSet(index, setIdx, { done: newDone })
    if (newDone) {
      onSetCompleted?.(s)
    }
  }

  function handleLongPress(setIdx) {
    const s = exercise.sets[setIdx]
    const action = window.confirm(
      `Set ${setIdx + 1}\n\nMark as warmup? Cancel to delete instead.`,
    )
    if (action) {
      onUpdateSet(index, setIdx, { set_type: s.set_type === 'warmup' ? 'working' : 'warmup' })
    } else {
      if (window.confirm('Delete this set?')) onRemoveSet(index, setIdx)
    }
  }

  return (
    <div className="bg-gray-900 rounded-2xl mb-3 overflow-hidden">
      <div className="flex" style={{ borderLeft: `4px solid ${muscleColor(muscle)}` }}>
        <div className="flex-1 p-3 pl-3 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-white truncate">{exercise.exerciseName}</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {muscle}{exercise.equipment_type ? ` · ${exercise.equipment_type}` : ''}
              </div>
            </div>
            {lastTop && (
              <button
                onClick={() => onOpenPrevious?.(exercise)}
                className="text-xs text-gray-400 hover:text-indigo-300 text-right shrink-0"
              >
                <div className="font-mono tabular-nums">{lastTop.weight_kg}kg × {lastTop.reps}</div>
                <div className="text-[10px] text-gray-600">Last top</div>
              </button>
            )}
          </div>

          {/* Set rows */}
          <div className="mt-3 space-y-0">
            {exercise.sets.length === 0 ? (
              <div className="text-xs text-gray-600 italic py-2">No sets yet.</div>
            ) : (
              exercise.sets.map((s, sIdx) => (
                <div key={s.id}>
                  <SetRow
                    set={s}
                    setNumber={sIdx + 1}
                    prev={prevSession?.[sIdx]}
                    pinnedPills={pinnedByIndex[sIdx]}
                    onChange={(patch) => onUpdateSet(index, sIdx, patch)}
                    onToggleDone={() => handleToggleDone(sIdx)}
                    onLongPress={() => handleLongPress(sIdx)}
                    onExpand={() => setExpandedSet(expandedSet === sIdx ? null : sIdx)}
                    expanded={expandedSet === sIdx}
                  />
                  {expandedSet === sIdx && (
                    <ExpandedFields
                      set={s}
                      onChange={(patch) => onUpdateSet(index, sIdx, patch)}
                      pinnedFields={pinnedFields}
                      onPin={onPinField}
                      onUnpin={onUnpinField}
                    />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Add set */}
          <button
            onClick={() => onAddSet(index)}
            className="mt-2 w-full py-2 rounded-lg bg-gray-800/60 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors"
          >
            + Add set
          </button>
        </div>
      </div>
    </div>
  )
}

function ExpandedFields({ set, onChange, pinnedFields, onPin, onUnpin }) {
  return (
    <div className="mt-2 mb-2 pl-11 pr-2 grid grid-cols-2 gap-2 pb-2">
      {RESEARCH_FIELDS.map(f => {
        const isPinned = pinnedFields.has(f.key)
        return (
          <div key={f.key} className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">{f.label}</label>
              <button
                onClick={() => isPinned ? onUnpin(f.key) : onPin(f.key)}
                className={'text-xs ' + (isPinned ? 'text-indigo-400' : 'text-gray-600 hover:text-gray-400')}
                title={isPinned ? 'Unpin (stop carrying value)' : 'Pin (carry value to next sets)'}
              >
                {isPinned ? '📌' : '📍'}
              </button>
            </div>
            {f.type === 'number' ? (
              <input
                type="number"
                step={f.step}
                value={set[f.key] ?? ''}
                onChange={e => onChange({ [f.key]: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full bg-gray-800 border border-gray-700 focus:border-indigo-600 rounded-lg px-2 py-1.5 text-sm text-white outline-none"
              />
            ) : (
              <select
                value={set[f.key] ?? ''}
                onChange={e => onChange({ [f.key]: e.target.value || null })}
                className="w-full bg-gray-800 border border-gray-700 focus:border-indigo-600 rounded-lg px-2 py-1.5 text-sm text-white outline-none"
              >
                {f.options.map(o => <option key={o || 'none'} value={o}>{o || '—'}</option>)}
              </select>
            )}
          </div>
        )
      })}
    </div>
  )
}
