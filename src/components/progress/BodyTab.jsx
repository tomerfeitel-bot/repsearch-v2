import { useMemo, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Sheet } from '../ui/Sheet.jsx'
import { PROGRESS_CARD, PROGRESS_BORDER, PROGRESS_TEXT, PROGRESS_MUTED } from '../../lib/progressTheme.js'

const MEASUREMENTS = [
  { key: 'arm_cm',    label: 'Arms',    color: '#a855f7' },
  { key: 'chest_cm',  label: 'Chest',   color: '#ef4444' },
  { key: 'waist_cm',  label: 'Waist',   color: '#fb923c' },
  { key: 'thigh_cm',  label: 'Thighs',  color: '#22c55e' },
  { key: 'calf_cm',   label: 'Calves',  color: '#3b82f6' },
]

export default function BodyTab({ history, onLog }) {
  const [logOpen, setLogOpen] = useState(false)

  const bwSeries = useMemo(() => {
    return [...history]
      .filter(h => h.bodyweight_kg != null)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(h => ({ date: h.date, bw: h.bodyweight_kg }))
  }, [history])

  const bwCurrent = bwSeries[bwSeries.length - 1]
  const bwStart = bwSeries[0]
  const bwDelta = bwCurrent && bwStart ? (bwCurrent.bw - bwStart.bw) : null
  const bwStartMonth = bwStart ? new Date(bwStart.date).toLocaleDateString(undefined, { month: 'short' }) : ''

  function latestOf(key) {
    return history.find(h => h[key] != null)
  }
  function deltaOf(key) {
    const sorted = [...history].filter(h => h[key] != null).sort((a, b) => a.date.localeCompare(b.date))
    if (sorted.length < 2) return null
    return sorted[sorted.length - 1][key] - sorted[0][key]
  }

  return (
    <div className="space-y-4">
      <Card>
        {bwCurrent ? (
          <div className="flex items-baseline justify-between">
            <div>
              <div className="font-serif font-bold" style={{ color: PROGRESS_TEXT, fontSize: '2.5rem', lineHeight: 1 }}>{bwCurrent.bw} <span className="text-lg font-sans">kg</span></div>
              <div className="text-xs uppercase tracking-wider mt-1" style={{ color: PROGRESS_MUTED }}>Bodyweight</div>
            </div>
            {bwDelta != null && (
              <div className="text-right">
                <div className="text-sm font-mono font-semibold" style={{ color: bwDelta >= 0 ? '#a86c1f' : '#5a7a90' }}>
                  {bwDelta >= 0 ? '+' : ''}{bwDelta.toFixed(1)}kg
                </div>
                <div className="text-xs" style={{ color: PROGRESS_MUTED }}>since {bwStartMonth}</div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm" style={{ color: PROGRESS_MUTED }}>No bodyweight logged yet.</div>
        )}
      </Card>

      {bwSeries.length > 1 && (
        <Card>
          <div className="text-xs uppercase tracking-wider mb-2" style={{ color: PROGRESS_MUTED }}>Bodyweight trend</div>
          <div style={{ width: '100%', height: 140 }}>
            <ResponsiveContainer>
              <LineChart data={bwSeries} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: PROGRESS_MUTED }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: PROGRESS_MUTED }} axisLine={false} tickLine={false} width={40} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip contentStyle={{ background: PROGRESS_CARD, border: `1px solid ${PROGRESS_BORDER}`, borderRadius: 8, fontSize: 12 }} />
                <Line dataKey="bw" type="monotone" stroke={PROGRESS_TEXT} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card>
        <div className="text-xs uppercase tracking-wider mb-3" style={{ color: PROGRESS_MUTED }}>Measurements</div>
        <div className="space-y-2">
          {MEASUREMENTS.map(m => {
            const latest = latestOf(m.key)
            const d = deltaOf(m.key)
            return (
              <div key={m.key} className="flex items-center justify-between py-2 pl-3 rounded-lg" style={{ borderLeft: `3px solid ${m.color}`, background: 'rgba(0,0,0,0.02)' }}>
                <div className="font-medium text-sm" style={{ color: PROGRESS_TEXT }}>{m.label}</div>
                <div className="flex items-center gap-3">
                  <div className="font-mono tabular-nums text-sm" style={{ color: PROGRESS_TEXT }}>{latest?.[m.key] != null ? `${latest[m.key]}cm` : '—'}</div>
                  {d != null && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: d >= 0 ? 'rgba(168,108,31,0.15)' : 'rgba(90,122,144,0.15)', color: d >= 0 ? '#a86c1f' : '#5a7a90' }}>
                      {d >= 0 ? '+' : ''}{d.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <button onClick={() => setLogOpen(true)} className="w-full mt-3 py-2.5 rounded-xl text-sm font-medium" style={{ background: PROGRESS_TEXT, color: PROGRESS_CARD }}>
          Log new measurement
        </button>
      </Card>

      <LogMeasurementSheet open={logOpen} onClose={() => setLogOpen(false)} onSave={async (payload) => { await onLog(payload); setLogOpen(false) }} />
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

function LogMeasurementSheet({ open, onClose, onSave }) {
  const [vals, setVals] = useState({})
  const [saving, setSaving] = useState(false)

  function set(k, v) { setVals(prev => ({ ...prev, [k]: v })) }

  async function handleSave() {
    const payload = {}
    for (const k of ['bodyweight_kg', ...MEASUREMENTS.map(m => m.key)]) {
      if (vals[k] !== '' && vals[k] != null && Number(vals[k]) > 0) payload[k] = Number(vals[k])
    }
    if (Object.keys(payload).length === 0) return
    setSaving(true)
    await onSave(payload)
    setSaving(false)
    setVals({})
  }

  return (
    <Sheet open={open} onClose={onClose} title="Log measurements">
      <div className="p-4 space-y-3">
        <Row label="Bodyweight (kg)" value={vals.bodyweight_kg ?? ''} onChange={v => set('bodyweight_kg', v)} />
        {MEASUREMENTS.map(m => (
          <Row key={m.key} label={`${m.label} (cm)`} value={vals[m.key] ?? ''} onChange={v => set(m.key, v)} />
        ))}
        <button onClick={handleSave} disabled={saving} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl">
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </Sheet>
  )
}

function Row({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm text-gray-300 flex-1">{label}</label>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-28 bg-gray-800 border border-gray-700 focus:border-indigo-600 rounded-lg px-3 py-2 text-white font-mono tabular-nums text-right outline-none"
      />
    </div>
  )
}
