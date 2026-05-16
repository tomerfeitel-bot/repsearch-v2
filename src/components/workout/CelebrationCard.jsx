import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function CelebrationCard({ visible, prsHit = [], totalSets, durationMin, onDone }) {
  const rootRef = useRef(null)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!visible) return
    const el = rootRef.current
    if (!el) return
    gsap.fromTo(el,
      { scale: 0.92, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.6)' },
    )
    const t = setTimeout(() => onDoneRef.current?.(), 2500)
    return () => clearTimeout(t)
  }, [visible])

  if (!visible) return null

  const hasPR = prsHit.length > 0

  return (
    <div className="fixed inset-0 z-50 bg-gray-950/95 backdrop-blur flex items-center justify-center p-6">
      <div ref={rootRef} className="max-w-sm w-full text-center space-y-6">
        <div className="space-y-2">
          <div className="text-6xl">{hasPR ? '🏆' : '✓'}</div>
          <h2 className="text-3xl font-bold text-white">{hasPR ? 'New PR!' : 'Session complete'}</h2>
        </div>
        <div className="flex items-center justify-center gap-8">
          <Stat label="Sets" value={totalSets} />
          <Stat label="Minutes" value={durationMin} />
        </div>
        {hasPR && (
          <div className="space-y-2 pt-2">
            {prsHit.map((pr, i) => (
              <div key={i} className="bg-indigo-600/15 border border-indigo-700/50 rounded-xl px-4 py-3 text-left">
                <div className="text-sm text-indigo-200 font-medium">{pr.exercise_name || pr.exercise_id}</div>
                <div className="font-mono tabular-nums text-white text-lg">{pr.weight_kg}kg × {pr.reps}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-3xl font-bold text-white font-mono tabular-nums">{value}</div>
      <div className="text-xs uppercase tracking-wider text-gray-500 mt-1">{label}</div>
    </div>
  )
}
