import { useMemo, useState, useEffect, useRef } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { SEED_EXERCISES } from '../../lib/exercises.js'
import { PROGRESS_CARD, PROGRESS_BORDER, PROGRESS_TEXT, PROGRESS_MUTED, splitColor } from '../../lib/progressTheme.js'

const SPLITS = ['Push', 'Pull', 'Legs', 'Other']

// Top-level muscle → split bucket
const MUSCLE_TO_SPLIT = {
  Chest:'Push','Upper Chest':'Push','Mid Chest':'Push','Lower Chest':'Push',
  Shoulders:'Push','Front Delts':'Push','Side Delts':'Push','Triceps':'Push',
  Back:'Pull','Lats':'Pull','Upper Back':'Pull','Lower Back':'Pull','Traps':'Pull',
  'Rear Delts':'Pull','Biceps':'Pull','Forearms':'Pull',
  Quads:'Legs',Hamstrings:'Legs',Glutes:'Legs',Calves:'Legs',Adductors:'Legs',Abductors:'Legs',
}

function splitOf(exerciseId) {
  const ex = SEED_EXERCISES.find(e => e.id === exerciseId)
  return MUSCLE_TO_SPLIT[ex?.primary_muscle] || 'Other'
}

export default function LiftsTab({ workouts, highlight = [] }) {
  const [split, setSplit] = useState(() => SPLITS[0])
  const [selectedEx, setSelectedEx] = useState(null)
  const chartRef = useRef(null)
  const [highlightPulse, setHighlightPulse] = useState(false)

  // Index sets by exerciseId
  const setsByExercise = useMemo(() => {
    const map = new Map()
    for (const w of workouts) {
      for (const s of w.sets || []) {
        if (s.set_type === 'warmup') continue
        if (!s.weight_kg || !s.reps) continue
        if (!map.has(s.exercise_id)) map.set(s.exercise_id, [])
        map.get(s.exercise_id).push({ ...s, date: w.date })
      }
    }
    return map
  }, [workouts])

  // Exercises in current split that have data
  const exercisesInSplit = useMemo(() => {
    const ids = [...setsByExercise.keys()].filter(id => splitOf(id) === split)
    return ids.map(id => SEED_EXERCISES.find(e => e.id === id) || { id, name: id })
  }, [setsByExercise, split])

  // On highlight or split change: pick first highlighted exercise that's in this split, else first available
  useEffect(() => {
    if (!exercisesInSplit.length) { setSelectedEx(null); return }
    const target = highlight.find(id => exercisesInSplit.some(e => e.id === id)) || exercisesInSplit[0].id
    setSelectedEx(target)
    // If the target is from the highlight list, pulse the chart
    if (highlight.includes(target)) {
      setHighlightPulse(true)
      const t = setTimeout(() => setHighlightPulse(false), 2000)
      return () => clearTimeout(t)
    }
  }, [exercisesInSplit, highlight, split])

  // Set the split tab to where the highlighted exercise actually lives
  useEffect(() => {
    if (!highlight.length) return
    const target = highlight[0]
    const s = splitOf(target)
    if (SPLITS.includes(s)) setSplit(s)
  }, [highlight])

  const chartData = useMemo(() => {
    if (!selectedEx) return { lines: [], data: [] }
    const sets = setsByExercise.get(selectedEx) || []
    // Group sets by variation key: rom_category || 'standard' + set_type + intensity_technique
    const variationKey = s => [s.rom_category || 'standard', s.set_type, s.intensity_technique || 'none'].join('|')
    const variations = new Map()
    // For each date+variation, pick the heaviest set
    const byDateVariation = new Map()
    for (const s of sets) {
      const k = variationKey(s)
      variations.set(k, prettifyVariation(k))
      const dk = `${s.date}|${k}`
      const cur = byDateVariation.get(dk)
      if (!cur || s.weight_kg > cur.weight_kg) byDateVariation.set(dk, s)
    }
    const dates = [...new Set([...byDateVariation.keys()].map(k => k.split('|')[0]))].sort()
    const data = dates.map(date => {
      const row = { date }
      for (const k of variations.keys()) {
        const s = byDateVariation.get(`${date}|${k}`)
        if (s) row[k] = s.weight_kg
      }
      return row
    })
    return { lines: [...variations.entries()].map(([k, label]) => ({ key: k, label })), data }
  }, [selectedEx, setsByExercise])

  const stats = useMemo(() => {
    if (!chartData.data.length) return null
    const allWeights = chartData.data.flatMap(d => Object.entries(d).filter(([k]) => k !== 'date').map(([, v]) => v))
    if (!allWeights.length) return null
    const start = allWeights[0]
    const current = allWeights[allWeights.length - 1]
    return { start, current, gain: current - start }
  }, [chartData])

  return (
    <div className="space-y-4">
      {/* Split tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {SPLITS.map(s => (
          <button
            key={s}
            onClick={() => setSplit(s)}
            className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
            style={{
              background: split === s ? splitColor(s) : 'transparent',
              color: split === s ? '#fff' : PROGRESS_TEXT,
              border: `1.5px solid ${split === s ? splitColor(s) : PROGRESS_BORDER}`,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Exercise pills */}
      {exercisesInSplit.length === 0 ? (
        <Card><Empty>No lifts logged for {split} yet.</Empty></Card>
      ) : (
        <>
          <div className="flex gap-1.5 flex-wrap">
            {exercisesInSplit.map(ex => (
              <button
                key={ex.id}
                onClick={() => setSelectedEx(ex.id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                style={{
                  background: selectedEx === ex.id ? PROGRESS_TEXT : 'transparent',
                  color: selectedEx === ex.id ? PROGRESS_CARD : PROGRESS_TEXT,
                  border: `1px solid ${selectedEx === ex.id ? PROGRESS_TEXT : PROGRESS_BORDER}`,
                }}
              >
                {ex.name}
              </button>
            ))}
          </div>

          <Card>
            <div
              ref={chartRef}
              className="transition-all"
              style={{
                outline: highlightPulse ? `2px solid ${splitColor(split)}` : 'none',
                outlineOffset: highlightPulse ? 4 : 0,
                borderRadius: 8,
              }}
            >
              <div style={{ width: '100%', height: 220 }}>
                {chartData.data.length > 0 ? (
                  <ResponsiveContainer>
                    <LineChart data={chartData.data} margin={{ top: 12, right: 4, left: -16, bottom: 0 }}>
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: PROGRESS_MUTED }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: PROGRESS_MUTED }} axisLine={false} tickLine={false} width={40} />
                      <Tooltip contentStyle={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}`, borderRadius: 8, fontSize: 12 }} />
                      <Legend wrapperStyle={{ fontSize: 11, color: PROGRESS_MUTED }} />
                      {chartData.lines.map((l, i) => (
                        <Line
                          key={l.key}
                          dataKey={l.key}
                          name={l.label}
                          type="monotone"
                          stroke={LINE_COLORS[i % LINE_COLORS.length]}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty>No working sets logged yet for this exercise.</Empty>
                )}
              </div>
            </div>
          </Card>

          {stats && (
            <div className="grid grid-cols-3 gap-2">
              <StatBox label="Start" value={`${stats.start}kg`} />
              <StatBox label="Current" value={`${stats.current}kg`} />
              <StatBox label="Gain" value={`${stats.gain >= 0 ? '+' : ''}${stats.gain.toFixed(1)}kg`} accent={stats.gain >= 0 ? splitColor(split) : '#a83232'} />
            </div>
          )}
        </>
      )}
    </div>
  )
}

const LINE_COLORS = ['#b85c38', '#5a7a90', '#6a8a5a', '#7c6a92', '#c4914a']

function prettifyVariation(key) {
  const [rom, type, tech] = key.split('|')
  const bits = []
  if (rom !== 'standard') bits.push(rom)
  if (type !== 'working') bits.push(type)
  if (tech !== 'none') bits.push(tech)
  return bits.length ? bits.join(' · ') : 'Top set'
}

function Card({ children }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}` }}>
      {children}
    </div>
  )
}

function Empty({ children }) {
  return <div className="text-center py-8 text-sm" style={{ color: PROGRESS_MUTED }}>{children}</div>
}

function StatBox({ label, value, accent }) {
  return (
    <div className="rounded-2xl p-3 text-center" style={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}` }}>
      <div className="text-xs uppercase tracking-wider" style={{ color: PROGRESS_MUTED }}>{label}</div>
      <div className="text-lg font-bold font-mono tabular-nums mt-1" style={{ color: accent || PROGRESS_TEXT }}>{value}</div>
    </div>
  )
}
