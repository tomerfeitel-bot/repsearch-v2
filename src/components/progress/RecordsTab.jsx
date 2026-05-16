import { useMemo } from 'react'
import { PROGRESS_CARD, PROGRESS_BORDER, PROGRESS_TEXT, PROGRESS_MUTED, splitColor } from '../../lib/progressTheme.js'
import { SEED_EXERCISES } from '../../lib/exercises.js'

// Map exercise to a split for the colored bar — mirror LiftsTab's heuristic.
const MUSCLE_TO_SPLIT = {
  Chest:'Push','Upper Chest':'Push','Mid Chest':'Push','Lower Chest':'Push',
  Shoulders:'Push','Front Delts':'Push','Side Delts':'Push','Triceps':'Push',
  Back:'Pull','Lats':'Pull','Upper Back':'Pull','Lower Back':'Pull','Traps':'Pull',
  'Rear Delts':'Pull','Biceps':'Pull','Forearms':'Pull',
  Quads:'Legs',Hamstrings:'Legs',Glutes:'Legs',Calves:'Legs',
}
function splitFor(pr) {
  return MUSCLE_TO_SPLIT[pr.primary_muscle] || 'Other'
}

export default function RecordsTab({ prs }) {
  const hero = useMemo(() => {
    if (!prs.length) return null
    return prs.reduce((best, p) => (p.weight_kg > (best?.weight_kg || 0) ? p : best), null)
  }, [prs])

  const enriched = useMemo(() => {
    const byId = new Map(SEED_EXERCISES.map(e => [e.id, e]))
    return prs.map(p => ({
      ...p,
      exercise_name: p.exercise_name || byId.get(p.exercise_id)?.name || p.exercise_id,
      primary_muscle: p.primary_muscle || byId.get(p.exercise_id)?.primary_muscle,
    }))
  }, [prs])

  return (
    <div className="space-y-4">
      {hero && (
        <div
          className="rounded-2xl p-5 text-white"
          style={{ background: 'linear-gradient(135deg, #2a2520 0%, #4a3a30 100%)' }}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-70">All-time best</div>
          <div className="mt-2 font-mono font-bold" style={{ fontSize: '3rem', lineHeight: 1 }}>
            {hero.weight_kg}<span className="text-xl ml-1">kg</span>
          </div>
          <div className="mt-2 font-medium">{hero.exercise_name || hero.exercise_id} <span className="opacity-70 font-normal">× {hero.reps}</span></div>
          <div className="text-xs mt-1 opacity-60">{hero.date}</div>
        </div>
      )}

      {enriched.length === 0 ? (
        <div className="rounded-2xl p-8 text-center" style={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}`, color: PROGRESS_MUTED }}>
          No personal records yet. Log a working set to start tracking PRs.
        </div>
      ) : (
        <div className="space-y-2">
          {enriched.map(pr => {
            const split = splitFor(pr)
            return (
              <div
                key={pr.id}
                className="rounded-xl p-3 pl-4 flex items-center justify-between"
                style={{ background: PROGRESS_CARD, borderLeft: `4px solid ${splitColor(split)}`, border: `1px solid ${PROGRESS_BORDER}`, borderLeftWidth: 4 }}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate" style={{ color: PROGRESS_TEXT }}>{pr.exercise_name}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: PROGRESS_MUTED }}>{pr.primary_muscle || ''} · {pr.date}</div>
                </div>
                <div className="font-mono tabular-nums text-right shrink-0 ml-2">
                  <div className="font-bold" style={{ color: PROGRESS_TEXT }}>{pr.weight_kg}kg</div>
                  <div className="text-xs" style={{ color: PROGRESS_MUTED }}>× {pr.reps}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
