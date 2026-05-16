import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import ProfileSummary from '../components/profile/ProfileSummary.jsx'
import { api } from '../lib/api.js'

const TABS = ['my profile', 'settings']

const FIELD_GROUPS = [
  {
    title: 'Mandatory study fields',
    fields: [
      { key: 'goal', label: 'Goal', type: 'select', options: ['strength', 'hypertrophy', 'fat_loss', 'general_fitness', 'sport_performance'] },
      { key: 'gender', label: 'Gender', type: 'select', options: ['woman', 'man', 'non_binary', 'prefer_not_to_say'] },
      { key: 'date_of_birth', label: 'Date of birth', type: 'date' },
      { key: 'training_age_years', label: 'Training age', type: 'number', step: '0.5' },
      { key: 'enhancement_status', label: 'Enhancement status', type: 'select', options: ['natural', 'enhanced', 'previously_enhanced', 'prefer_not_to_say'] },
      { key: 'bodyweight_kg', label: 'Bodyweight kg', type: 'number', step: '0.1' },
      { key: 'height_cm', label: 'Height cm', type: 'number', step: '0.1' },
    ],
  },
  {
    title: 'Optional training context',
    fields: [
      { key: 'split_type', label: 'Split type', type: 'select', options: ['Upper/Lower', 'Push/Pull/Legs', 'Chest/Back/Legs', 'Full Body', 'Bro Split', 'Custom'] },
      { key: 'split_days_json', label: 'Split days JSON', type: 'text' },
      { key: 'gym_type', label: 'Gym type', type: 'select', options: ['commercial', 'home', 'outdoor'] },
    ],
  },
  {
    title: 'Advanced details',
    fields: [
      { key: 'sleep_hours', label: 'Sleep hours', type: 'number', step: '0.25' },
      { key: 'stress_level', label: 'Stress level', type: 'select', options: ['low', 'moderate', 'high'] },
      { key: 'nutrition_phase', label: 'Nutrition phase', type: 'select', options: ['bulk', 'cut', 'maintenance'] },
      { key: 'protein_consistency', label: 'Protein consistency', type: 'select', options: ['consistent', 'variable'] },
      { key: 'creatine_use', label: 'Creatine use', type: 'select', options: ['yes', 'no', 'occasional'] },
      { key: 'injury_limitations', label: 'Injury limitations', type: 'textarea' },
      { key: 'country_region', label: 'Country / region', type: 'text' },
      { key: 'sport_primary', label: 'Primary sport', type: 'select', options: ['running', 'cycling', 'swimming', 'team_sport', 'none'] },
      { key: 'sport_volume_per_week', label: 'Sport volume', type: 'select', options: ['low', 'moderate', 'high'] },
      { key: 'race_distance', label: 'Race distance', type: 'text' },
    ],
  },
  {
    title: 'Body measurements',
    fields: [
      { key: 'arm_cm', label: 'Arm cm', type: 'number', step: '0.1' },
      { key: 'chest_cm', label: 'Chest cm', type: 'number', step: '0.1' },
      { key: 'waist_cm', label: 'Waist cm', type: 'number', step: '0.1' },
      { key: 'thigh_cm', label: 'Thigh cm', type: 'number', step: '0.1' },
      { key: 'calf_cm', label: 'Calf cm', type: 'number', step: '0.1' },
    ],
  },
]

export default function Profile() {
  const { user, logout, refresh, updateUser } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState('my profile')
  const [profileData, setProfileData] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoadingProfile(true)
    Promise.all([
      api.get(`/public/users/${user.username}`),
      api.get('/workouts?limit=100'),
    ]).then(([data, workoutData]) => {
      if (!cancelled) setProfileData(withOwnStreak(data, workoutData.workouts || []))
    }).catch(err => toast(err.message || 'Failed to load profile', 'error'))
      .finally(() => { if (!cancelled) setLoadingProfile(false) })
    return () => { cancelled = true }
  }, [user.username, toast])

  const enriched = useMemo(() => profileData ? { ...profileData, user: { ...profileData.user, ...user } } : null, [profileData, user])

  return (
    <div className="min-h-screen pb-24 bg-gray-950">
      <header className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-2xl font-bold text-white">Profile</h1>
        </div>
        <div className="px-4 pb-3 flex gap-1.5">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={'px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ' + (tab === t ? 'bg-indigo-600 text-white' : 'text-gray-500 border border-gray-800 hover:text-gray-300')}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {tab === 'my profile' ? (
        <ProfileSummary data={enriched} loading={loadingProfile} />
      ) : (
        <Settings user={user} updateUser={updateUser} refresh={refresh} logout={logout} toast={toast} />
      )}
    </div>
  )
}

function Settings({ user, updateUser, refresh, logout, toast }) {
  const [form, setForm] = useState(() => normalizeUser(user))
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => setForm(normalizeUser(user)), [user])

  function setField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function saveProfile() {
    setSaving(true)
    try {
      const payload = {}
      for (const group of FIELD_GROUPS) {
        for (const field of group.fields) payload[field.key] = cleanValue(form[field.key], field.type)
      }
      payload.bio = cleanValue(form.bio, 'textarea') || ''
      payload.preferred_units = form.preferred_units
      payload.is_private = form.is_private ? 1 : 0
      payload.research_opt_in = form.research_opt_in ? 1 : 0
      const data = await api.patch('/profile', payload)
      updateUser(data.user)
      await refresh()
      toast('Profile updated', 'success')
    } catch (err) {
      toast(err.message || 'Failed to update profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function deleteAccount() {
    setDeleting(true)
    try {
      await api.del('/profile', { password: deletePassword })
      toast('Account deleted', 'success')
      logout()
    } catch (err) {
      toast(err.message || 'Failed to delete account', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <Panel title="Account">
        <ReadOnly label="Email" value={user.email} />
        <ReadOnly label="Username" value={user.username} />
        <p className="mt-3 text-xs text-gray-500">Password changes need a dedicated backend endpoint; account deletion below already requires password confirmation.</p>
        <button onClick={logout} className="mt-4 min-h-11 px-4 rounded-xl bg-gray-800 hover:bg-gray-700 active:scale-[0.98] text-sm font-semibold text-gray-100 transition">Sign out</button>
      </Panel>

      <Panel title="Profile data">
        <Field label="Bio" type="textarea" value={form.bio} onChange={v => setField('bio', v)} />
        {FIELD_GROUPS.map(group => (
          <div key={group.title} className="mt-5">
            <h3 className="mb-3 text-xs uppercase tracking-wider text-gray-500">{group.title}</h3>
            <div className="space-y-3">
              {group.fields.map(field => {
                const { key, ...fieldProps } = field
                return (
                  <Field
                    key={key}
                    {...fieldProps}
                    value={form[key]}
                    onChange={v => setField(key, v)}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </Panel>

      <Panel title="Preferences">
        <Segmented label="Units" value={form.preferred_units} options={['kg', 'lbs']} onChange={v => setField('preferred_units', v)} />
        <Toggle label="Private profile" checked={!!form.is_private} onChange={v => setField('is_private', v)} />
        <Toggle label="Research opt-in" checked={!!form.research_opt_in} onChange={v => setField('research_opt_in', v)} />
        <button disabled={saving} onClick={saveProfile} className="mt-4 w-full min-h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60 text-sm font-semibold text-white transition">
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </Panel>

      <Panel title="Danger zone">
        <p className="text-sm text-gray-400">Deleting your account removes your workouts, comments, PRs, templates, and research rows from this device.</p>
        <button onClick={() => setDeleteOpen(true)} className="mt-4 min-h-11 px-4 rounded-xl bg-red-950 border border-red-800 hover:bg-red-900 active:scale-[0.98] text-sm font-semibold text-red-100 transition">Delete account</button>
      </Panel>

      {deleteOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 px-4 flex items-center justify-center" onClick={() => setDeleteOpen(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-gray-950 border border-gray-800 p-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white">Delete account?</h2>
            <p className="mt-2 text-sm text-gray-400">Enter your password to confirm. This cannot be undone.</p>
            <input
              type="password"
              value={deletePassword}
              onChange={e => setDeletePassword(e.target.value)}
              className="mt-4 w-full min-h-11 rounded-xl bg-gray-900 border border-gray-800 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-700"
              placeholder="Password"
            />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => setDeleteOpen(false)} className="min-h-11 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm font-semibold text-gray-100">Cancel</button>
              <button disabled={deleting || !deletePassword} onClick={deleteAccount} className="min-h-11 rounded-xl bg-red-700 hover:bg-red-600 disabled:opacity-60 text-sm font-semibold text-white">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <section className="rounded-2xl bg-gray-900 border border-gray-800 p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function ReadOnly({ label, value }) {
  return (
    <div className="py-2 border-b border-gray-800 last:border-b-0">
      <div className="text-xs uppercase tracking-wider text-gray-500">{label}</div>
      <div className="mt-1 text-sm text-gray-200">{value || '-'}</div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, options, step }) {
  const base = 'w-full min-h-11 rounded-xl bg-gray-950 border border-gray-800 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500'
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-gray-500">{label}</span>
      {type === 'select' ? (
        <select value={value ?? ''} onChange={e => onChange(e.target.value)} className={base + ' mt-1'}>
          <option value="">Prefer not to say</option>
          {options.map(o => <option key={o} value={o}>{human(o)}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea value={value ?? ''} onChange={e => onChange(e.target.value)} rows={3} className={base + ' mt-1 py-3 resize-none'} />
      ) : (
        <input type={type} step={step} value={value ?? ''} onChange={e => onChange(e.target.value)} className={base + ' mt-1'} />
      )}
    </label>
  )
}

function Toggle({ label, checked, onChange }) {
  return (
    <button onClick={() => onChange(!checked)} className="w-full min-h-11 flex items-center justify-between border-b border-gray-800 last:border-b-0 text-left">
      <span className="text-sm text-gray-200">{label}</span>
      <span className={'w-11 h-6 rounded-full p-0.5 transition-colors ' + (checked ? 'bg-indigo-600' : 'bg-gray-700')}>
        <span className={'block w-5 h-5 rounded-full bg-white transition-transform ' + (checked ? 'translate-x-5' : '')} />
      </span>
    </button>
  )
}

function Segmented({ label, value, options, onChange }) {
  return (
    <div className="mb-3">
      <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">{label}</div>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-950 border border-gray-800 p-1">
        {options.map(o => (
          <button key={o} onClick={() => onChange(o)} className={'min-h-10 rounded-lg text-sm font-semibold transition ' + (value === o ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200')}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

function normalizeUser(user) {
  const out = { ...user }
  if (typeof out.split_days_json === 'string') {
    try { out.split_days_json = JSON.stringify(JSON.parse(out.split_days_json).join ? JSON.parse(out.split_days_json) : out.split_days_json) } catch { /* keep source text */ }
  }
  out.is_private = !!Number(out.is_private)
  out.research_opt_in = !!Number(out.research_opt_in)
  return out
}

function cleanValue(value, type) {
  if (type === 'number') return value === '' || value === null || value === undefined ? null : Number(value)
  if (value === '') return null
  return value
}

function human(value) {
  return String(value).replaceAll('_', ' ')
}

function withOwnStreak(data, workouts) {
  const dates = new Set((workouts || []).map(w => w.date).filter(Boolean))
  let current_streak = 0
  const d = new Date()
  while (dates.has(d.toISOString().slice(0, 10))) {
    current_streak += 1
    d.setDate(d.getDate() - 1)
    if (current_streak > 365) break
  }
  return {
    ...data,
    stats: { ...(data.stats || {}), current_streak },
  }
}
