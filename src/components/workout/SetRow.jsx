import { useEffect, useRef, useState } from 'react'

const SET_TYPE_LABEL = {
  warmup: 'W',
  working: '',
  drop: 'D',
  amrap: 'A',
  rest_pause: 'RP',
  cluster: 'C',
}

export default function SetRow({
  set,
  setNumber,
  prev,                  // previous session's set (ghost) — { weight_kg, reps }
  pinnedPills = [],      // [{ field, value }] from prior sets in this session
  onChange,
  onToggleDone,
  onLongPress,
  onExpand,
  expanded,
}) {
  const checkRef = useRef(null)
  const longPressTimer = useRef(null)
  const [bounce, setBounce] = useState(false)

  // Bounce animation on done toggle ON
  useEffect(() => {
    if (set.done && checkRef.current) {
      setBounce(true)
      const t = setTimeout(() => setBounce(false), 200)
      return () => clearTimeout(t)
    }
  }, [set.done])

  function handleCheckPress() {
    onToggleDone()
  }

  function startLongPress() {
    longPressTimer.current = setTimeout(() => {
      onLongPress?.()
    }, 500)
  }
  function cancelLongPress() {
    clearTimeout(longPressTimer.current)
  }

  // Tap-to-fill ghosted previous value: if input is empty AND user taps, copy prev.
  function focusWeight(e) {
    if ((set.weight_kg == null || set.weight_kg === '') && prev?.weight_kg != null) {
      onChange({ weight_kg: prev.weight_kg })
      // Move cursor to end after value populates
      setTimeout(() => e.target.select?.(), 0)
    }
  }
  function focusReps(e) {
    if ((set.reps == null || set.reps === '') && prev?.reps != null) {
      onChange({ reps: prev.reps })
      setTimeout(() => e.target.select?.(), 0)
    }
  }

  const typeLabel = SET_TYPE_LABEL[set.set_type] || ''

  return (
    <div
      className={
        'transition-opacity duration-200 ' +
        (set.done ? 'opacity-60' : 'opacity-100')
      }
    >
      <div className="flex items-center gap-2 py-1.5">
        {/* Set number / type badge */}
        <button
          onClick={() => onChange({ set_type: cycleSetType(set.set_type) })}
          className="w-9 text-center text-sm font-semibold text-gray-400 hover:text-gray-200"
          title="Tap to change set type"
        >
          {typeLabel || setNumber}
        </button>

        {/* Weight */}
        <div className="flex-1 relative">
          <input
            type="number"
            inputMode="decimal"
            step="2.5"
            value={set.weight_kg ?? ''}
            onFocus={focusWeight}
            onChange={e => onChange({ weight_kg: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder={prev?.weight_kg != null ? String(prev.weight_kg) : '—'}
            className={
              'w-full text-center bg-gray-900 border border-gray-800 focus:border-indigo-600 rounded-lg py-2 text-white font-mono tabular-nums outline-none ' +
              ((set.weight_kg == null || set.weight_kg === '') ? 'placeholder:text-gray-600' : '')
            }
          />
        </div>

        <span className="text-gray-600 text-sm font-mono">×</span>

        {/* Reps */}
        <div className="flex-1 relative">
          <input
            type="number"
            inputMode="numeric"
            value={set.reps ?? ''}
            onFocus={focusReps}
            onChange={e => onChange({ reps: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder={prev?.reps != null ? String(prev.reps) : '—'}
            className={
              'w-full text-center bg-gray-900 border border-gray-800 focus:border-indigo-600 rounded-lg py-2 text-white font-mono tabular-nums outline-none ' +
              ((set.reps == null || set.reps === '') ? 'placeholder:text-gray-600' : '')
            }
          />
        </div>

        {/* Check */}
        <button
          ref={checkRef}
          onClick={handleCheckPress}
          onPointerDown={startLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          className={
            'w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-200 ' +
            (bounce ? 'scale-110' : 'scale-100') + ' ' +
            (set.done
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-gray-800 text-gray-600 hover:bg-gray-700 hover:text-gray-400')
          }
          aria-label={set.done ? 'Mark set incomplete' : 'Mark set complete'}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </button>

        {/* Expand */}
        <button
          onClick={onExpand}
          className={'w-7 h-7 flex items-center justify-center rounded-md text-gray-500 hover:text-gray-300 transition-colors ' + (expanded ? 'rotate-45' : '')}
          aria-label="More options"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Pinned-value pills row */}
      {pinnedPills.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-11 pb-1.5">
          {pinnedPills.map(p => (
            <span key={p.field} className="px-2 py-0.5 rounded-full bg-indigo-600/15 text-indigo-300 text-[10px] font-medium">
              {p.field}: {String(p.value)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const SET_TYPES = ['working', 'warmup', 'drop', 'amrap', 'rest_pause', 'cluster']
function cycleSetType(current) {
  const idx = SET_TYPES.indexOf(current)
  return SET_TYPES[(idx + 1) % SET_TYPES.length]
}
