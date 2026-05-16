import { useState } from 'react'
import { Sheet } from '../ui/Sheet.jsx'

const EFFORT = [
  { v: 'easy', label: 'Easy' },
  { v: 'moderate', label: 'Moderate' },
  { v: 'hard', label: 'Hard' },
  { v: 'all_out', label: 'All-out' },
]

export default function FinishSheet({ open, onClose, onSave, saving }) {
  const [notes, setNotes] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [effort, setEffort] = useState('moderate')
  const [feel, setFeel] = useState(7)

  function handleSave() {
    onSave({
      notes: notes.trim(),
      visibility,
      session_effort: effort,
      feel_rating: feel,
    })
  }

  return (
    <Sheet open={open} onClose={onClose} title="Finish workout">
      <div className="p-4 space-y-5">
        <Field label="Notes">
          <textarea
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How did it go?"
            className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none resize-none"
          />
        </Field>
        <Field label="Visibility">
          <div className="grid grid-cols-2 gap-2">
            {[
              { v: 'private', label: 'Private' },
              { v: 'public', label: 'Public' },
            ].map(o => (
              <button
                key={o.v}
                onClick={() => setVisibility(o.v)}
                className={
                  'px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors ' +
                  (visibility === o.v ? 'bg-indigo-600/15 border-indigo-500 text-indigo-200' : 'bg-gray-900 border-gray-800 text-gray-300')
                }
              >
                {o.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Session effort">
          <div className="grid grid-cols-4 gap-2">
            {EFFORT.map(o => (
              <button
                key={o.v}
                onClick={() => setEffort(o.v)}
                className={
                  'px-2 py-2 rounded-xl text-xs font-medium border transition-colors ' +
                  (effort === o.v ? 'bg-indigo-600/15 border-indigo-500 text-indigo-200' : 'bg-gray-900 border-gray-800 text-gray-400')
                }
              >
                {o.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label={`Feel rating · ${feel}`}>
          <input
            type="range"
            min={1}
            max={10}
            value={feel}
            onChange={e => setFeel(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </Field>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-4 rounded-2xl transition-all"
        >
          {saving ? 'Saving...' : 'Save workout'}
        </button>
      </div>
    </Sheet>
  )
}

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <label className="text-xs uppercase tracking-wider text-gray-500 font-semibold">{label}</label>
      {children}
    </div>
  )
}
