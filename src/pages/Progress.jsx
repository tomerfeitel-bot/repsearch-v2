import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress.js'
import { useToast } from '../components/ui/Toast.jsx'
import HistoryTab from '../components/progress/HistoryTab.jsx'
import LiftsTab from '../components/progress/LiftsTab.jsx'
import BodyTab from '../components/progress/BodyTab.jsx'
import RecordsTab from '../components/progress/RecordsTab.jsx'
import { PROGRESS_BG, PROGRESS_TEXT, PROGRESS_BORDER, PROGRESS_CARD, PROGRESS_MUTED } from '../lib/progressTheme.js'

const TABS = ['history', 'lifts', 'body', 'records']

export default function Progress() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'history'
  const highlight = useMemo(() => (params.get('highlight') || '').split(',').filter(Boolean), [params])

  const {
    workouts, workoutsLoading, loadWorkouts,
    prs, loadPrs,
    bodyMetrics, loadBodyMetrics, logBodyMetric,
  } = useProgress(toast)

  // Load workouts + PRs once. Body metrics lazy-loaded when tab opens.
  useEffect(() => {
    loadWorkouts({ limit: 100 })
    loadPrs()
  }, [loadWorkouts, loadPrs])

  useEffect(() => {
    if (tab === 'body' && bodyMetrics.length === 0) loadBodyMetrics()
  }, [tab, bodyMetrics.length, loadBodyMetrics])

  function setTab(t) {
    const next = new URLSearchParams(params)
    next.set('tab', t)
    if (t !== 'lifts') next.delete('highlight')
    setParams(next, { replace: true })
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: PROGRESS_BG, color: PROGRESS_TEXT }}>
      <header className="sticky top-0 z-10 backdrop-blur" style={{ background: `${PROGRESS_BG}ee`, borderBottom: `1px solid ${PROGRESS_BORDER}` }}>
        <div className="px-4 pt-4 pb-2">
          <h1 className="font-serif font-bold text-3xl" style={{ color: PROGRESS_TEXT }}>Progress</h1>
        </div>
        <div className="px-4 pb-3 flex gap-1.5">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors capitalize"
              style={{
                background: tab === t ? PROGRESS_TEXT : 'transparent',
                color: tab === t ? PROGRESS_CARD : PROGRESS_MUTED,
                border: `1px solid ${tab === t ? PROGRESS_TEXT : PROGRESS_BORDER}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <main className="p-4">
        {tab === 'history' && (workoutsLoading && workouts.length === 0
          ? <Skeleton />
          : <HistoryTab workouts={workouts} />
        )}
        {tab === 'lifts' && <LiftsTab workouts={workouts} highlight={highlight} />}
        {tab === 'body' && <BodyTab history={bodyMetrics} onLog={logBodyMetric} />}
        {tab === 'records' && <RecordsTab prs={prs} />}
      </main>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="space-y-3">
      <div className="h-24 rounded-2xl animate-pulse" style={{ background: PROGRESS_CARD }} />
      <div className="h-64 rounded-2xl animate-pulse" style={{ background: PROGRESS_CARD }} />
      <div className="h-32 rounded-2xl animate-pulse" style={{ background: PROGRESS_CARD }} />
    </div>
  )
}
