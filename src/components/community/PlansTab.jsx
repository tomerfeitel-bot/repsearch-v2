import { useEffect, useState } from 'react'
import { Avatar } from '../ui/Avatar.jsx'
import { api } from '../../lib/api.js'
import { useWorkout } from '../../hooks/useWorkout.jsx'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../ui/Toast.jsx'

const SUB_TABS = [
  { v: 'templates', label: 'Templates' },
  { v: 'programs',  label: 'Programs' },
]

const PROGRAM_SORTS = [
  { v: 'following',  label: 'Following' },
  { v: 'enrolled',   label: 'Most enrolled' },
  { v: 'progression',label: 'Highest progression' },
]

export default function PlansTab() {
  const [sub, setSub] = useState('templates')

  return (
    <div className="px-4 pt-4">
      <div className="flex gap-1 mb-4 p-1 rounded-full bg-gray-900 border border-gray-800 w-fit">
        {SUB_TABS.map(t => (
          <button
            key={t.v}
            onClick={() => setSub(t.v)}
            className={
              'px-4 py-1.5 rounded-full text-sm font-medium transition-colors ' +
              (sub === t.v ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200')
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      {sub === 'templates' && <Templates />}
      {sub === 'programs' && <Programs />}
    </div>
  )
}

function Templates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const { startWorkout } = useWorkout()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/templates')
      .then(d => setTemplates(d.templates || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Skeleton />
  if (!templates.length) return <Empty>No templates yet. Save a workout as a template after finishing.</Empty>

  async function startFromTemplate(t) {
    try {
      const data = await api.get(`/templates/${t.id}`)
      const exercises = (data.exercises || []).map(e => ({
        exerciseId: e.exercise_id,
        exerciseName: e.exercise_name || e.exercise_id,
        primary_muscle: e.primary_muscle,
        equipment_type: e.equipment_type,
      }))
      startWorkout({ name: t.name, dayLabel: t.workout_day || null, exercises })
      navigate('/workout')
    } catch {}
  }

  return (
    <div className="space-y-2 pb-4">
      {templates.map(t => (
        <div key={t.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-medium text-white truncate">{t.name}</div>
            <div className="text-xs text-gray-500">
              {t.workout_day ? `${t.workout_day} · ` : ''}used {t.usage_count || 0}×
            </div>
          </div>
          <button
            onClick={() => startFromTemplate(t)}
            className="px-3 py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-700/40 text-indigo-300 text-xs font-medium"
          >
            Start workout
          </button>
        </div>
      ))}
    </div>
  )
}

function Programs() {
  const [sort, setSort] = useState('enrolled')
  const [programs, setPrograms] = useState([])
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    api.get(`/programs?sort=${sort}`)
      .then(d => setPrograms(d.programs || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [sort])

  async function enroll(p) {
    try {
      await api.post(`/programs/${p.id}/start`)
      toast(`Started ${p.name}`, 'success')
    } catch (err) {
      toast(err.message || 'Failed to start program', 'error')
    }
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {PROGRAM_SORTS.map(s => (
          <button
            key={s.v}
            onClick={() => setSort(s.v)}
            className={
              'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ' +
              (sort === s.v ? 'bg-gray-800 border-indigo-500 text-indigo-300' : 'bg-gray-900 border-gray-800 text-gray-400')
            }
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading && <Skeleton />}
      {!loading && !programs.length && (
        <Empty>
          {sort === 'following'
            ? "No programs from people you follow yet. Try Most enrolled →"
            : "No programs yet. Be the first to publish one."}
        </Empty>
      )}

      {programs.map(p => (
        <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Avatar username={p.creator_username || 'anon'} size="sm" />
            <span className="text-sm text-gray-300">{p.creator_username || 'unknown'}</span>
            {p.creator_verified ? <span className="text-xs text-indigo-300">✓</span> : null}
            <span className="ml-auto text-[10px] text-gray-500 uppercase tracking-wider">{p.weeks}wk</span>
          </div>
          <div>
            <div className="font-bold text-white text-lg leading-tight">{p.name}</div>
            {p.description && <div className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</div>}
          </div>
          <div className="flex items-center gap-3 text-[11px] text-gray-400">
            <span><span className="font-mono tabular-nums text-gray-200">{p.enrollment_count || 0}</span> enrolled</span>
            {p.avg_progression != null && (
              <span><span className="font-mono tabular-nums text-green-400">+{(p.avg_progression * 100).toFixed(1)}%</span>/wk avg</span>
            )}
          </div>
          <button
            onClick={() => enroll(p)}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
          >
            Start program
          </button>
        </div>
      ))}
    </div>
  )
}

function Empty({ children }) {
  return <div className="text-center py-12 text-sm text-gray-500">{children}</div>
}

function Skeleton() {
  return (
    <div className="space-y-2">
      <div className="h-20 bg-gray-900 rounded-2xl animate-pulse" />
      <div className="h-20 bg-gray-900 rounded-2xl animate-pulse" />
    </div>
  )
}
