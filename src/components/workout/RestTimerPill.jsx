import { useEffect, useState, useRef } from 'react'

export default function RestTimerPill({ active, durationSec = 90, onDismiss }) {
  const [remaining, setRemaining] = useState(durationSec)
  const [flashed, setFlashed] = useState(false)
  const startRef = useRef(null)

  useEffect(() => {
    if (!active) { setRemaining(durationSec); setFlashed(false); return }
    startRef.current = Date.now()
    setFlashed(false)
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startRef.current) / 1000)
      const left = durationSec - elapsed
      setRemaining(left)
      if (left <= 0) {
        clearInterval(id)
        if (navigator.vibrate) try { navigator.vibrate([80, 60, 120]) } catch {}
        setFlashed(true)
        setTimeout(() => onDismiss?.(), 2000)
      }
    }, 250)
    return () => clearInterval(id)
  }, [active, durationSec, onDismiss])

  if (!active) return null

  const m = Math.floor(Math.max(0, remaining) / 60)
  const s = Math.max(0, remaining) % 60
  const label = `${m}:${String(s).padStart(2, '0')}`
  const done = remaining <= 0

  return (
    <div className="fixed bottom-20 left-0 right-0 z-30 flex justify-center pointer-events-none pb-[env(safe-area-inset-bottom)]">
      <button
        onClick={onDismiss}
        className={
          'pointer-events-auto px-5 py-2.5 rounded-full text-sm font-mono tabular-nums font-semibold shadow-lg border transition-all ' +
          (done
            ? 'bg-indigo-500 text-white border-indigo-300 ' + (flashed ? 'animate-pulse' : '')
            : 'bg-gray-900/90 backdrop-blur text-indigo-300 border-indigo-700/60')
        }
      >
        {done ? 'Rest complete · tap to dismiss' : `Rest ${label}`}
      </button>
    </div>
  )
}
