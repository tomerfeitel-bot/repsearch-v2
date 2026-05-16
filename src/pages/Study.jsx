import { useEffect, useRef, useState, useCallback } from 'react'
import { useResearch } from '../hooks/useResearch.js'
import { useAuth } from '../hooks/useAuth.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import FeaturedQuestions from '../components/study/FeaturedQuestions.jsx'
import FindingsRow from '../components/study/FindingsRow.jsx'
import Explorer from '../components/study/Explorer.jsx'
import {
  STUDY_BG, STUDY_BORDER, STUDY_TEXT, STUDY_MUTED, STUDY_ACCENT,
} from '../lib/researchTheme.js'

const DEFAULT_FILTERS_A = []
const DEFAULT_FILTERS_B = []

// Reconstruct findings's underlying query into Explorer state.
// Findings rows store query_json with the same shape we send to the engine.
function findingToExplorer(f) {
  const q = f.query_json || {}
  if (q.cohortA && q.cohortB) {
    return {
      mode: 'compare',
      filtersA: q.cohortA.filters || [],
      filtersB: q.cohortB.filters || [],
      cohortALabel: q.cohortA.label || 'A',
      cohortBLabel: q.cohortB.label || 'B',
      groupBy: q.groupBy,
      measure: q.measure,
      exerciseId: q.exerciseId || '',
    }
  }
  return {
    mode: 'single',
    filtersA: q.filters || [],
    filtersB: [],
    groupBy: q.groupBy,
    measure: q.measure,
    exerciseId: q.exerciseId || '',
  }
}

function featuredToExplorer(q) {
  if (q.type === 'compare') {
    return {
      mode: 'compare',
      filtersA: q.query.cohortA.filters || [],
      filtersB: q.query.cohortB.filters || [],
      cohortALabel: q.query.cohortA.label || 'A',
      cohortBLabel: q.query.cohortB.label || 'B',
      groupBy: q.query.groupBy,
      measure: q.query.measure,
      exerciseId: q.query.exerciseId || '',
    }
  }
  return {
    mode: 'single',
    filtersA: q.query.filters || [],
    filtersB: [],
    groupBy: q.query.groupBy,
    measure: q.query.measure,
    exerciseId: q.query.exerciseId || '',
  }
}

export default function Study() {
  const toast = useToast()
  const { user } = useAuth()
  const research = useResearch(toast)
  const explorerRef = useRef(null)

  // Explorer state lives here so featured/findings can drive it.
  const [mode, setMode] = useState('single')
  const [filtersA, setFiltersA] = useState(DEFAULT_FILTERS_A)
  const [filtersB, setFiltersB] = useState(DEFAULT_FILTERS_B)
  const [cohortALabel, setCohortALabel] = useState('A')
  const [cohortBLabel, setCohortBLabel] = useState('B')
  const [groupBy, setGroupBy] = useState('split_type')
  const [measure, setMeasure] = useState('progression_rate')
  const [exerciseId, setExerciseId] = useState('')
  const [minCohort, setMinCohort] = useState(10)
  const [showPersonal, setShowPersonal] = useState(false)

  useEffect(() => {
    research.loadFeaturedQuestions()
    research.loadFindings()
  }, [research.loadFeaturedQuestions, research.loadFindings])

  const applyAndRun = useCallback((s) => {
    setMode(s.mode)
    setFiltersA(s.filtersA)
    setFiltersB(s.filtersB)
    if (s.cohortALabel) setCohortALabel(s.cohortALabel)
    if (s.cohortBLabel) setCohortBLabel(s.cohortBLabel)
    if (s.groupBy) setGroupBy(s.groupBy)
    if (s.measure) setMeasure(s.measure)
    setExerciseId(s.exerciseId || '')
    // Run with the just-loaded config (state updates async, so pass explicitly).
    if (s.mode === 'compare') {
      research.compareCohorts({
        cohortA: { label: s.cohortALabel || 'A', filters: s.filtersA },
        cohortB: { label: s.cohortBLabel || 'B', filters: s.filtersB },
        groupBy: s.groupBy, measure: s.measure, exerciseId: s.exerciseId || undefined, minCohort,
      })
    } else {
      research.runQuery({
        filters: s.filtersA,
        groupBy: s.groupBy, measure: s.measure, exerciseId: s.exerciseId || undefined, minCohort,
      })
    }
    // Scroll to explorer
    setTimeout(() => explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }, [research, minCohort])

  function handleFeatured(q) { applyAndRun(featuredToExplorer(q)) }
  function handleFinding(f) {
    const state = findingToExplorer(f)
    if (!state.groupBy || !state.measure) {
      toast('This finding has no replayable query.', 'info')
      return
    }
    applyAndRun(state)
  }

  function handleRun(payload) {
    if (payload.mode === 'compare') {
      research.compareCohorts({
        cohortA: payload.cohortA,
        cohortB: payload.cohortB,
        groupBy: payload.groupBy,
        measure: payload.measure,
        exerciseId: payload.exerciseId,
        minCohort: payload.minCohort,
      })
    } else {
      research.runQuery({
        filters: payload.filters,
        groupBy: payload.groupBy,
        measure: payload.measure,
        exerciseId: payload.exerciseId,
        minCohort: payload.minCohort,
      })
    }
  }

  const loading = research.queryLoading || research.compareLoading

  return (
    <div className="min-h-screen pb-32" style={{ background: STUDY_BG, color: STUDY_TEXT }}>
      <header
        className="sticky top-0 z-20 px-4 pt-4 pb-3"
        style={{ background: STUDY_BG, borderBottom: `1px solid ${STUDY_BORDER}` }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Study</h1>
        <p className="text-xs" style={{ color: STUDY_MUTED }}>Real data from real lifters.</p>
      </header>

      <div className="px-4 py-5 space-y-8">
        <section>
          <SectionHeader title="Featured questions" subtitle="Pre-built investigations across the opt-in population." />
          <FeaturedQuestions questions={research.featuredQuestions} onSelect={handleFeatured} />
        </section>

        <section>
          <SectionHeader title="Findings" subtitle="Auto-discovered correlations from the weekly batch." />
          <FindingsRow findings={research.findings} loading={research.findingsLoading} onSelect={handleFinding} />
        </section>

        <Explorer
          ref={explorerRef}
          mode={mode}
          setMode={setMode}
          filtersA={filtersA}
          setFiltersA={setFiltersA}
          filtersB={filtersB}
          setFiltersB={setFiltersB}
          cohortALabel={cohortALabel}
          setCohortALabel={setCohortALabel}
          cohortBLabel={cohortBLabel}
          setCohortBLabel={setCohortBLabel}
          groupBy={groupBy}
          setGroupBy={setGroupBy}
          measure={measure}
          setMeasure={setMeasure}
          exerciseId={exerciseId}
          setExerciseId={setExerciseId}
          minCohort={minCohort}
          setMinCohort={setMinCohort}
          onRun={handleRun}
          loading={loading}
          result={research.queryResult}
          compareResult={research.compareResult}
          user={user}
          showPersonal={showPersonal}
          setShowPersonal={setShowPersonal}
        />

        {user && !user.research_opt_in && (
          <div className="rounded-xl p-4 text-xs" style={{ background: 'rgba(124, 169, 130, 0.08)', border: `1px solid ${STUDY_ACCENT}`, color: STUDY_TEXT }}>
            You haven't opted in to research. Your data isn't contributing to these results yet. You can toggle this in Profile → Settings.
          </div>
        )}
      </div>
    </div>
  )
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold uppercase tracking-widest" style={{ color: STUDY_TEXT }}>{title}</h2>
      {subtitle && <p className="text-[11px]" style={{ color: STUDY_MUTED }}>{subtitle}</p>}
    </div>
  )
}

