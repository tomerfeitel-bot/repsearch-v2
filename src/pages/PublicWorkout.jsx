import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/ui/Avatar.jsx'
import { api } from '../lib/api.js'
import { useToast } from '../components/ui/Toast.jsx'
import { SEED_EXERCISES } from '../lib/exercises.js'
import { muscleColor } from '../lib/musclePalette.js'
import { timeAgo } from '../lib/timeAgo.js'

const REACTIONS = [
  { key: 'respect', label: 'Respect' },
  { key: 'fire', label: 'Fire' },
  { key: 'strong', label: 'Strong' },
]

const exerciseById = new Map(SEED_EXERCISES.map(e => [e.id, e]))

export default function PublicWorkout() {
  const { id } = useParams()
  const toast = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')
  const [commenting, setCommenting] = useState(false)

  async function load() {
    setLoading(true)
    try {
      setData(await api.get(`/public/workouts/${id}`))
    } catch (err) {
      toast(err.message || 'Failed to load workout', 'error')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const groups = useMemo(() => {
    const map = new Map()
    for (const set of data?.sets || []) {
      if (!map.has(set.exercise_id)) map.set(set.exercise_id, [])
      map.get(set.exercise_id).push(set)
    }
    return [...map.entries()]
  }, [data])

  async function toggleReaction(reaction) {
    try {
      await api.post('/reactions', { workout_id: id, reaction })
      await load()
    } catch (err) {
      toast(err.message || 'Failed to react', 'error')
    }
  }

  async function postComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    setCommenting(true)
    try {
      await api.post('/comments', { workout_id: id, body: comment.trim() })
      setComment('')
      await load()
    } catch (err) {
      toast(err.message || 'Failed to comment', 'error')
    } finally {
      setCommenting(false)
    }
  }

  if (loading) return <WorkoutSkeleton />
  if (!data) {
    return (
      <div className="min-h-screen pb-24 bg-gray-950 p-4">
        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-8 text-center text-sm text-gray-500">Workout not found.</div>
      </div>
    )
  }

  const { workout, owner, comments = [], reactions = {}, viewer_best = {} } = data
  const totalSets = data.sets?.length || 0

  return (
    <div className="min-h-screen pb-24 bg-gray-950">
      <header className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-gray-800 p-4">
        <Link to={`/user/${owner.username}`} className="flex items-center gap-2">
          <Avatar username={owner.username} size="sm" />
          <div>
            <div className="text-sm font-semibold text-white">{owner.username}</div>
            <div className="text-[11px] text-gray-500 font-mono">{workout.created_at ? timeAgo(workout.created_at) : workout.date}</div>
          </div>
        </Link>
      </header>

      <main className="p-4 space-y-4">
        <section className="rounded-2xl bg-gray-900 border border-gray-800 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-mono tabular-nums text-5xl font-bold text-white">{workout.duration_min || 0}<span className="text-base text-gray-500"> min</span></div>
              <div className="mt-2 text-sm text-gray-300">{workout.workout_day || workout.workout_split_type || 'Workout'} <span className="text-gray-500">· {totalSets} sets</span></div>
            </div>
            <span className="text-[11px] uppercase tracking-wider px-2 py-1 rounded-full bg-gray-800 text-gray-400">{workout.visibility}</span>
          </div>
          {workout.notes ? <p className="mt-4 text-sm text-gray-400 leading-relaxed">{workout.notes}</p> : null}
        </section>

        <section className="space-y-3">
          {groups.length === 0 ? (
            <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 text-center text-sm text-gray-500">No set data on this workout.</div>
          ) : groups.map(([exerciseId, sets]) => {
            const exercise = exerciseById.get(exerciseId)
            const best = viewer_best[exerciseId]
            return (
              <div key={exerciseId} className="rounded-2xl bg-gray-900 border border-gray-800 p-4" style={{ borderLeft: `4px solid ${muscleColor(exercise?.primary_muscle)}` }}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-white">{exercise?.name || exerciseId}</h2>
                    <p className="text-xs text-gray-500">{exercise?.primary_muscle || 'Exercise'} · {exercise?.equipment_type || 'Equipment'}</p>
                  </div>
                  <span className="text-xs font-mono text-gray-500">{sets.length} sets</span>
                </div>
                <div className="mt-3 space-y-2">
                  {sets.map((set, idx) => (
                    <div key={set.id || idx} className="grid grid-cols-[44px_1fr_auto] items-center gap-2 rounded-xl bg-gray-950 border border-gray-800 px-3 py-2">
                      <span className="text-xs text-gray-500">Set {set.set_number || idx + 1}</span>
                      <span className="font-mono tabular-nums text-sm text-gray-200">{set.weight_kg ?? '-'}kg × {set.reps ?? '-'}</span>
                      <span className="text-[11px] text-gray-500">{set.set_type || 'working'}</span>
                    </div>
                  ))}
                </div>
                {best && <div className="mt-3 text-xs text-indigo-300">Your best: {best.best_kg}kg × {best.best_reps}</div>}
              </div>
            )
          })}
        </section>

        <section className="rounded-2xl bg-gray-900 border border-gray-800 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Reactions</h2>
          <div className="mt-3 flex gap-2">
            {REACTIONS.map(r => (
              <button key={r.key} onClick={() => toggleReaction(r.key)} className="min-h-11 px-3 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 active:scale-[0.98] text-sm text-gray-200 transition">
                {r.label} <span className="font-mono text-gray-500">{reactions[r.key] || 0}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-gray-900 border border-gray-800 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Comments</h2>
          <div className="mt-3 space-y-3">
            {comments.length === 0 ? (
              <p className="text-sm text-gray-500">No comments yet.</p>
            ) : comments.map(c => (
              <div key={c.id} className="flex gap-2">
                <Avatar username={c.username} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-gray-300">{c.username}</div>
                  <div className="text-sm text-gray-400">{c.body}</div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={postComment} className="mt-4 flex gap-2">
            <input
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Add a comment"
              className="min-h-11 min-w-0 flex-1 rounded-xl bg-gray-950 border border-gray-800 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button disabled={commenting || !comment.trim()} className="min-h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 active:scale-[0.98] text-sm font-semibold text-white transition">
              Post
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}

function WorkoutSkeleton() {
  return (
    <div className="min-h-screen pb-24 bg-gray-950 p-4 space-y-4">
      <div className="h-20 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
      <div className="h-32 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
      <div className="h-56 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
    </div>
  )
}
