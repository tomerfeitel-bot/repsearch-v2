import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { PROGRESS_CARD, PROGRESS_BORDER, PROGRESS_TEXT, PROGRESS_MUTED, splitColor } from '../../lib/progressTheme.js'

export default function HistoryTab({ workouts }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return { y: d.getFullYear(), m: d.getMonth() } // m: 0-11
  })

  const streak = useMemo(() => computeStreak(workouts), [workouts])
  const thisMonthCount = useMemo(() => {
    const ym = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}`
    return workouts.filter(w => w.date && w.date.startsWith(ym)).length
  }, [workouts, cursor])

  const weeks = useMemo(() => computeWeeklySessions(workouts, 8), [workouts])

  const monthGrid = useMemo(() => buildMonthGrid(cursor.y, cursor.m, workouts), [cursor, workouts])

  const monthLabel = new Date(cursor.y, cursor.m).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const [selectedDate, setSelectedDate] = useState(null)
  const selectedWorkout = selectedDate ? workouts.find(w => w.date === selectedDate) : null

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider" style={{ color: PROGRESS_MUTED }}>Current streak</div>
            <div className="font-serif" style={{ color: PROGRESS_TEXT, fontSize: '2.5rem', lineHeight: 1, fontWeight: 700 }}>{streak} <span className="text-base font-sans">{streak === 1 ? 'day' : 'days'}</span></div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wider" style={{ color: PROGRESS_MUTED }}>This month</div>
            <div className="font-serif text-2xl font-bold" style={{ color: PROGRESS_TEXT }}>{thisMonthCount}</div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setCursor(prev => shiftMonth(prev, -1))} className="px-2 py-1 text-sm" style={{ color: PROGRESS_MUTED }}>‹</button>
          <div className="font-semibold" style={{ color: PROGRESS_TEXT }}>{monthLabel}</div>
          <button onClick={() => setCursor(prev => shiftMonth(prev, 1))} className="px-2 py-1 text-sm" style={{ color: PROGRESS_MUTED }}>›</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {['S','M','T','W','T','F','S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] uppercase tracking-wider" style={{ color: PROGRESS_MUTED }}>{d}</div>
          ))}
          {monthGrid.map((cell, i) => (
            <button
              key={i}
              onClick={() => cell.date && setSelectedDate(cell.date === selectedDate ? null : cell.date)}
              className="aspect-square rounded-lg flex items-center justify-center text-xs font-mono transition-transform active:scale-95"
              style={{
                background: cell.color || (cell.inMonth ? 'rgba(0,0,0,0.04)' : 'transparent'),
                color: cell.color ? '#fff' : (cell.inMonth ? PROGRESS_TEXT : 'transparent'),
                outline: cell.date === selectedDate ? `2px solid ${PROGRESS_TEXT}` : 'none',
                outlineOffset: 1,
              }}
            >
              {cell.day || ''}
            </button>
          ))}
        </div>
        {selectedWorkout && <SelectedDay workout={selectedWorkout} />}
      </Card>

      <Card>
        <div className="text-xs uppercase tracking-wider mb-3" style={{ color: PROGRESS_MUTED }}>Sessions per week</div>
        <div style={{ width: '100%', height: 140 }}>
          <ResponsiveContainer>
            <BarChart data={weeks}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: PROGRESS_MUTED }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                contentStyle={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}`, borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="count" fill={PROGRESS_TEXT} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}

function SelectedDay({ workout }) {
  const exercises = useMemo(() => {
    const map = new Map()
    for (const s of workout.sets || []) {
      if (!map.has(s.exercise_id)) map.set(s.exercise_id, { id: s.exercise_id, sets: 0 })
      map.get(s.exercise_id).sets += 1
    }
    return [...map.values()]
  }, [workout])
  return (
    <div className="mt-4 pt-4 border-t" style={{ borderColor: PROGRESS_BORDER }}>
      <div className="flex items-baseline justify-between">
        <div className="font-semibold" style={{ color: PROGRESS_TEXT }}>{workout.workout_day || 'Workout'} · {workout.date}</div>
        <div className="text-xs" style={{ color: PROGRESS_MUTED }}>{workout.duration_min}min</div>
      </div>
      <ol className="mt-2 space-y-0.5 text-sm" style={{ color: PROGRESS_TEXT }}>
        {exercises.map((e, i) => (
          <li key={e.id}><span className="font-mono" style={{ color: PROGRESS_MUTED }}>{i + 1}.</span> {e.id} <span className="text-xs" style={{ color: PROGRESS_MUTED }}>({e.sets} sets)</span></li>
        ))}
      </ol>
    </div>
  )
}

function Card({ children }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}` }}>
      {children}
    </div>
  )
}

function computeStreak(workouts) {
  if (!workouts.length) return 0
  const set = new Set(workouts.map(w => w.date))
  let streak = 0
  const d = new Date()
  while (true) {
    const iso = d.toISOString().slice(0, 10)
    if (set.has(iso)) { streak += 1; d.setDate(d.getDate() - 1) } else break
    if (streak > 365) break
  }
  return streak
}

function computeWeeklySessions(workouts, weeksBack) {
  const buckets = []
  const today = new Date()
  for (let i = weeksBack - 1; i >= 0; i--) {
    const ref = new Date(today)
    ref.setDate(today.getDate() - i * 7)
    const monday = new Date(ref); monday.setDate(ref.getDate() - ((ref.getDay() + 6) % 7))
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6)
    const start = monday.toISOString().slice(0, 10)
    const end = sunday.toISOString().slice(0, 10)
    const count = workouts.filter(w => w.date >= start && w.date <= end).length
    buckets.push({ label: `${monday.getMonth() + 1}/${monday.getDate()}`, count })
  }
  return buckets
}

function buildMonthGrid(year, monthIdx, workouts) {
  const first = new Date(year, monthIdx, 1)
  const last = new Date(year, monthIdx + 1, 0)
  const startWeekday = first.getDay()
  const cells = []
  for (let i = 0; i < startWeekday; i++) cells.push({ inMonth: false })
  for (let d = 1; d <= last.getDate(); d++) {
    const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const w = workouts.find(x => x.date === iso)
    cells.push({
      inMonth: true,
      day: d,
      date: iso,
      color: w ? splitColor(w.workout_day) : null,
    })
  }
  while (cells.length % 7 !== 0) cells.push({ inMonth: false })
  return cells
}

function shiftMonth({ y, m }, by) {
  const next = new Date(y, m + by, 1)
  return { y: next.getFullYear(), m: next.getMonth() }
}
