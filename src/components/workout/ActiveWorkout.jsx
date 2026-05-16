import { useEffect, useMemo, useState } from 'react'
import ExerciseCard from './ExerciseCard.jsx'
import AddExerciseSheet from './AddExerciseSheet.jsx'
import FinishSheet from './FinishSheet.jsx'
import RestTimerPill from './RestTimerPill.jsx'
import CelebrationCard from './CelebrationCard.jsx'
import { useWorkout } from '../../hooks/useWorkout.jsx'
import { useNavigate } from 'react-router-dom'
import { SEED_EXERCISES } from '../../lib/exercises.js'
import { topLevelGroup, muscleColor } from '../../lib/musclePalette.js'
import { formatElapsed } from '../../lib/formatTime.js'
import { api } from '../../lib/api.js'

export default function ActiveWorkout() {
  const wo = useWorkout()
  const navigate = useNavigate()
  const [addOpen, setAddOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [restActive, setRestActive] = useState(false)
  const [celebration, setCelebration] = useState(null)
  const [lastSession, setLastSession] = useState({}) // { exerciseId: [{weight_kg, reps}, ...] }

  // Fetch the user's last 20 workouts and capture the most recent session per exercise (for ghosted hints)
  useEffect(() => {
    if (!wo.workout) return
    let cancelled = false
    api.get('/workouts?limit=20').then(data => {
      if (cancelled) return
      // workouts come back date DESC, created_at DESC. The first workout containing an exercise wins.
      const map = {}
      for (const w of data.workouts || []) {
        for (const s of w.sets || []) {
          if (map[s.exercise_id]) continue // already captured a more-recent session
          // collect ALL sets from THIS workout for THIS exercise
          const exSets = (w.sets || [])
            .filter(x => x.exercise_id === s.exercise_id && x.weight_kg != null)
            .sort((a, b) => (a.session_position - b.session_position) || (a.set_number - b.set_number))
            .map(x => ({ weight_kg: x.weight_kg, reps: x.reps }))
          if (exSets.length) map[s.exercise_id] = exSets
        }
      }
      setLastSession(map)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [wo.workout?.startedAt])

  // Hydrate render rows with muscle/equipment from seed catalog
  const renderRows = useMemo(() => {
    if (!wo.workout) return []
    const byId = new Map(SEED_EXERCISES.map(e => [e.id, e]))
    return wo.sortedExercises.map(ex => {
      const seed = byId.get(ex.exerciseId)
      return {
        ...ex,
        exerciseName: ex.exerciseName || seed?.name || ex.exerciseId,
        primary_muscle: ex.primary_muscle || seed?.primary_muscle || null,
        equipment_type: ex.equipment_type || seed?.equipment_type || null,
      }
    })
  }, [wo.sortedExercises])

  // Live totals
  const totals = useMemo(() => {
    let totalSets = 0
    let volume = 0
    const byGroup = {}
    for (const ex of renderRows) {
      const group = topLevelGroup(ex.primary_muscle)
      for (const s of ex.sets) {
        if (s.set_type === 'warmup') continue
        totalSets += 1
        if (s.weight_kg && s.reps) volume += Number(s.weight_kg) * Number(s.reps)
        if (group) byGroup[group] = (byGroup[group] || 0) + 1
      }
    }
    const groupChips = Object.entries(byGroup)
      .sort((a, b) => b[1] - a[1])
      .map(([group, n]) => ({ group, n }))
    return { totalSets, volume, groupChips }
  }, [renderRows])

  if (!wo.workout) return null

  function handleSetCompleted(/* set */) {
    setRestActive(false)
    // restart pill on next tick so useEffect detects edge
    setTimeout(() => setRestActive(true), 0)
  }

  async function handleFinish(meta) {
    setSaving(true)
    const result = await wo.finishWorkout(meta, { keepLocal: true })
    setSaving(false)
    setFinishOpen(false)
    if (!result) return
    const prsHit = (result.prsHit || []).map(pr => ({
      ...pr,
      exercise_name: SEED_EXERCISES.find(e => e.id === pr.exercise_id)?.name || pr.exercise_id,
    }))
    setCelebration({
      prsHit,
      totalSets: totals.totalSets,
      durationMin: Math.max(1, Math.round(wo.elapsedSec / 60)),
    })
  }

  function handleCelebrationDone() {
    const ids = celebration?.prsHit.map(p => p.exercise_id).join(',') || ''
    setCelebration(null)
    wo.clearLocalWorkout()
    navigate(`/progress?tab=lifts${ids ? `&highlight=${encodeURIComponent(ids)}` : ''}`, { replace: true })
  }

  async function handleDiscard() {
    if (!window.confirm('Discard this workout? All logged sets will be lost.')) return
    await wo.discardWorkout()
  }

  return (
    <div className="pb-32">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
          <button
            onClick={handleDiscard}
            className="text-sm text-gray-500 hover:text-red-400 px-2 py-1"
            aria-label="Discard"
          >
            Discard
          </button>
          <div className="text-center">
            <div className="text-2xl font-mono tabular-nums font-bold text-white">{formatElapsed(wo.elapsedSec)}</div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mt-0.5">
              <span className="font-mono tabular-nums">{totals.totalSets}</span> sets · <span className="font-mono tabular-nums">{Math.round(totals.volume)}</span> kg
            </div>
          </div>
          <button
            onClick={() => setFinishOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Finish
          </button>
        </div>
        {totals.groupChips.length > 0 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5 overflow-x-auto no-scrollbar">
            {totals.groupChips.map(({ group, n }) => (
              <span
                key={group}
                className="px-2 py-1 rounded-full text-[10px] font-medium border whitespace-nowrap"
                style={{ borderColor: muscleColor(group), color: muscleColor(group) }}
              >
                {group} <span className="font-mono tabular-nums opacity-80">{n}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="px-3 pt-3">
        {wo.workout.dayLabel && (
          <div className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 px-1">
            {wo.workout.dayLabel} day
          </div>
        )}
        {renderRows.length === 0 && (
          <div className="text-center py-10 text-gray-500 text-sm">
            No exercises yet. Tap <span className="text-indigo-400">+ Add exercise</span> below.
          </div>
        )}
        {renderRows.map(ex => (
          <ExerciseCard
            key={ex.exerciseId}
            exercise={ex}
            index={ex.originalIdx}
            prevSession={lastSession[ex.exerciseId] || null}
            pinnedFields={wo.pinnedFields}
            onUpdateSet={wo.updateSet}
            onAddSet={wo.addSet}
            onRemoveSet={wo.removeSet}
            onPinField={wo.pinField}
            onUnpinField={wo.unpinField}
            onSetCompleted={handleSetCompleted}
          />
        ))}

        <button
          onClick={() => setAddOpen(true)}
          className="w-full py-4 rounded-2xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-700/40 text-indigo-300 font-medium transition-colors"
        >
          + Add exercise
        </button>
      </div>

      <AddExerciseSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onPick={(ex) => wo.addExercise(ex)}
        excludeIds={renderRows.map(e => e.exerciseId)}
      />
      <FinishSheet open={finishOpen} onClose={() => setFinishOpen(false)} onSave={handleFinish} saving={saving} />
      <RestTimerPill active={restActive} durationSec={90} onDismiss={() => setRestActive(false)} />
      <CelebrationCard
        visible={!!celebration}
        prsHit={celebration?.prsHit || []}
        totalSets={celebration?.totalSets || 0}
        durationMin={celebration?.durationMin || 0}
        onDone={handleCelebrationDone}
      />
    </div>
  )
}
