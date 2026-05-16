import { Link } from 'react-router-dom'
import { Avatar } from '../ui/Avatar.jsx'
import { SEED_EXERCISES } from '../../lib/exercises.js'
import { timeAgo } from '../../lib/timeAgo.js'

const LIFT_TARGETS = [
  { label: 'Bench', ids: ['bench_barbell', 'bench_dumbbell', 'smith_bench'] },
  { label: 'Squat', ids: ['squat_barbell', 'squat_front', 'smith_squat', 'hack_squat'] },
  { label: 'Deadlift', ids: ['deadlift', 'deadlift_sumo'] },
  { label: 'OHP', ids: ['press_ohp', 'press_dumbbell_shoulder', 'shoulder_press_machine', 'smith_ohp'] },
]

const exerciseById = new Map(SEED_EXERCISES.map(e => [e.id, e]))

export default function ProfileSummary({ data, loading, privateView = false, onFollow, followBusy = false }) {
  if (loading) return <ProfileSkeleton />
  if (!data) {
    return <EmptyState copy="Profile not found." />
  }

  const { user, stats = {}, top_prs = [], recent_workouts = [], viewer = {} } = data

  if (privateView) {
    return (
      <div className="p-4">
        <Card className="text-center py-8">
          <Avatar username={user?.username} size="xl" className="mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white">{user?.username}</h2>
          <p className="mt-2 text-sm text-gray-400">Profile is private.</p>
          {!viewer.is_self && (
            <button
              onClick={onFollow}
              disabled={followBusy}
              className="mt-5 min-h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-60 text-sm font-semibold text-white transition"
            >
              {viewer.follows_them ? 'Following' : 'Follow'}
            </button>
          )}
        </Card>
      </div>
    )
  }

  const topLifts = LIFT_TARGETS.map(target => {
    const liftPrs = top_prs.filter(p => target.ids.includes(p.exercise_id))
    const best = liftPrs.reduce((acc, p) => Number(p.weight_kg) > Number(acc?.weight_kg || 0) ? p : acc, null)
    return { ...target, pr: best }
  })

  return (
    <div className="p-4 space-y-4">
      <IdentityCard user={user} stats={stats} viewer={viewer} onFollow={onFollow} followBusy={followBusy} />
      <StatsHero stats={stats} trainingAge={user?.training_age_years} />
      <TopLifts lifts={topLifts} />
      <CurrentProgram />
      <RecentWorkouts workouts={recent_workouts} username={user?.username} />
    </div>
  )
}

function IdentityCard({ user, stats, viewer, onFollow, followBusy }) {
  return (
    <Card>
      <div className="flex items-start gap-3">
        <Avatar username={user?.username} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white truncate">{user?.username}</h2>
            {user?.is_private ? <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">Private</span> : null}
          </div>
          <p className="mt-1 text-sm text-gray-400 leading-relaxed">{user?.bio || 'No bio yet.'}</p>
          <div className="mt-3 flex gap-4 text-xs text-gray-500">
            <span><b className="text-gray-200 font-mono">{stats.followers || 0}</b> followers</span>
            <span><b className="text-gray-200 font-mono">{stats.following || 0}</b> following</span>
          </div>
        </div>
        {!viewer?.is_self && onFollow && (
          <button
            onClick={onFollow}
            disabled={followBusy}
            className={'min-h-10 px-3 rounded-xl text-xs font-semibold transition active:scale-[0.98] disabled:opacity-60 ' + (viewer?.follows_them ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-indigo-600 text-white hover:bg-indigo-500')}
          >
            {viewer?.follows_them ? 'Following' : 'Follow'}
          </button>
        )}
      </div>
    </Card>
  )
}

function StatsHero({ stats, trainingAge }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Workouts" value={stats.workouts || 0} />
      <Stat label="Streak" value={stats.current_streak || 0} suffix="d" />
      <Stat label="Training age" value={trainingAge ?? '-'} suffix={trainingAge || trainingAge === 0 ? 'y' : ''} />
    </div>
  )
}

function Stat({ label, value, suffix = '' }) {
  return (
    <Card className="text-center">
      <div className="font-mono tabular-nums text-2xl font-bold text-white">{value}<span className="text-sm text-gray-500">{suffix}</span></div>
      <div className="mt-1 text-[11px] uppercase tracking-wider text-gray-500">{label}</div>
    </Card>
  )
}

function TopLifts({ lifts }) {
  return (
    <section>
      <SectionTitle>Top lifts</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {lifts.map(lift => (
          <Card key={lift.label}>
            <div className="text-xs uppercase tracking-wider text-gray-500">{lift.label}</div>
            {lift.pr ? (
              <>
                <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-white">{lift.pr.weight_kg}<span className="text-sm text-gray-500">kg × {lift.pr.reps}</span></div>
                <div className="mt-1 text-[11px] text-gray-500 truncate">{lift.pr.exercise_name || exerciseById.get(lift.pr.exercise_id)?.name || lift.pr.exercise_id}</div>
              </>
            ) : (
              <div className="mt-4 text-sm text-gray-500">No PR yet.</div>
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}

function CurrentProgram() {
  return (
    <section>
      <SectionTitle>Currently running</SectionTitle>
      <Card>
        <div className="text-sm font-medium text-gray-200">No active program</div>
        <p className="mt-1 text-xs text-gray-500">Start a plan from Community when you are ready to track a full block.</p>
      </Card>
    </section>
  )
}

function RecentWorkouts({ workouts, username }) {
  return (
    <section>
      <SectionTitle>Recent public workouts</SectionTitle>
      {workouts.length === 0 ? (
        <EmptyState copy="No public workouts yet." compact />
      ) : (
        <div className="space-y-2">
          {workouts.map(w => (
            <Link
              key={w.id}
              to={`/user/${username}/workout/${w.id}`}
              className="block rounded-2xl bg-gray-900 border border-gray-800 p-4 hover:border-gray-700 active:scale-[0.99] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono tabular-nums text-3xl font-bold text-white">{w.duration_min || 0}<span className="text-sm text-gray-500"> min</span></div>
                  <div className="mt-1 text-sm text-gray-400">{w.workout_day || w.workout_split_type || 'Workout'}</div>
                </div>
                <div className="text-[11px] text-gray-500 font-mono">{w.date ? timeAgo(`${w.date}T12:00:00.000Z`) : ''}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

function SectionTitle({ children }) {
  return <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-500">{children}</h3>
}

function Card({ children, className = '' }) {
  return <div className={'rounded-2xl bg-gray-900 border border-gray-800 p-4 ' + className}>{children}</div>
}

function EmptyState({ copy, compact = false }) {
  return (
    <div className={'rounded-2xl bg-gray-900/60 border border-gray-800 text-center text-sm text-gray-500 ' + (compact ? 'p-4' : 'p-8')}>
      {copy}
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="p-4 space-y-4">
      <div className="h-36 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
      <div className="grid grid-cols-3 gap-2">
        {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />)}
      </div>
      <div className="h-48 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
    </div>
  )
}
