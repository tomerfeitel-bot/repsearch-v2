import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { api } from '../lib/api.js'

const GOALS = [
  { v: 'strength', label: 'Strength', hint: 'Get stronger on the big lifts' },
  { v: 'hypertrophy', label: 'Hypertrophy', hint: 'Build muscle size' },
  { v: 'fat_loss', label: 'Fat loss', hint: 'Lean out while keeping muscle' },
  { v: 'general_fitness', label: 'General fitness', hint: 'Feel healthy and capable' },
  { v: 'sport_performance', label: 'Sport performance', hint: 'Train for a sport' },
]
const GENDERS = [
  { v: 'woman', label: 'Woman' },
  { v: 'man', label: 'Man' },
  { v: 'non_binary', label: 'Non-binary' },
  { v: 'prefer_not_to_say', label: 'Prefer not to say' },
]
const ENHANCEMENT = [
  { v: 'natural', label: 'Natural' },
  { v: 'enhanced', label: 'Enhanced' },
  { v: 'previously_enhanced', label: 'Previously enhanced' },
  { v: 'prefer_not_to_say', label: 'Prefer not to say' },
]
const UNITS = [
  { v: 'kg', label: 'Kilograms (kg)' },
  { v: 'lbs', label: 'Pounds (lbs)' },
]
const SPLITS = [
  { v: 'Upper/Lower', label: 'Upper / Lower' },
  { v: 'Push/Pull/Legs', label: 'Push / Pull / Legs' },
  { v: 'Full Body', label: 'Full Body' },
  { v: 'Bro Split', label: 'Bro Split' },
  { v: 'Custom', label: 'Custom' },
]
const STRESS = [
  { v: 'low', label: 'Low' },
  { v: 'moderate', label: 'Moderate' },
  { v: 'high', label: 'High' },
]
const NUTRITION = [
  { v: 'bulk', label: 'Bulking' },
  { v: 'cut', label: 'Cutting' },
  { v: 'maintenance', label: 'Maintenance' },
]
const PROTEIN = [
  { v: 'consistent', label: 'Consistent (hit target most days)' },
  { v: 'variable', label: 'Variable (depends on the day)' },
]
const CREATINE = [
  { v: 'yes', label: 'Yes, daily' },
  { v: 'no', label: 'No' },
  { v: 'occasional', label: 'Occasionally' },
]
const GYMS = [
  { v: 'commercial', label: 'Commercial gym' },
  { v: 'home', label: 'Home gym' },
  { v: 'outdoor', label: 'Outdoor / mixed' },
]
const SPORTS = [
  { v: 'none', label: 'None' },
  { v: 'running', label: 'Running' },
  { v: 'cycling', label: 'Cycling' },
  { v: 'swimming', label: 'Swimming' },
  { v: 'team_sport', label: 'Team sport' },
]
const SPORT_VOLUME = [
  { v: 'low', label: 'Low' },
  { v: 'moderate', label: 'Moderate' },
  { v: 'high', label: 'High' },
]

export default function Onboarding() {
  const { refresh } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  // phase: 'tier1' | 'tier2' | 'tier3-intro' | 'tier3-form'
  const [phase, setPhase] = useState('tier1')
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const [t1, setT1] = useState({
    goal: '',
    gender: '',
    date_of_birth: '',
    training_age_years: '',
    enhancement_status: '',
    bodyweight_kg: '',
    height_cm: '',
    preferred_units: 'kg',
    research_opt_in: false,
  })

  const [t2, setT2] = useState({
    days_per_week: '',
    split_type: '',
    custom_days: '',
  })

  const [t3, setT3] = useState({
    sleep_hours: '',
    stress_level: '',
    nutrition_phase: '',
    protein_consistency: '',
    creatine_use: '',
    injury_limitations: '',
    country_region: '',
    gym_type: '',
    sport_primary: '',
    sport_volume_per_week: '',
    race_distance: '',
  })

  // Do NOT refresh() between phases — the backend auto-sets onboarded=1
  // after Tier 1 completes, which would route the user out of /onboarding mid-flow.
  // We only call refresh() once at the very end, right before navigating away.
  async function patchProfile(patch) {
    setSubmitting(true)
    try {
      await api.patch('/profile', patch)
    } catch (err) {
      toast(err.message || 'Save failed', 'error')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  async function postAdvanced(patch) {
    setSubmitting(true)
    try {
      await api.post('/profile/advanced', patch)
    } catch (err) {
      toast(err.message || 'Save failed', 'error')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  async function finish() {
    await refresh()
    navigate('/community', { replace: true })
  }

  function tier1Valid() {
    const s = step
    if (s === 0) return !!t1.goal
    if (s === 1) return !!t1.gender
    if (s === 2) return !!t1.date_of_birth && /^\d{4}-\d{2}-\d{2}$/.test(t1.date_of_birth)
    if (s === 3) return t1.training_age_years !== '' && Number(t1.training_age_years) >= 0 && Number(t1.training_age_years) <= 60
    if (s === 4) return !!t1.enhancement_status
    if (s === 5) return true
    if (s === 6) return true
    if (s === 7) return !!t1.preferred_units
    return true
  }

  async function nextT1() {
    if (!tier1Valid()) return
    if (step < 8) { setStep(step + 1); return }
    const patch = {
      goal: t1.goal,
      gender: t1.gender,
      date_of_birth: t1.date_of_birth,
      training_age_years: Number(t1.training_age_years),
      enhancement_status: t1.enhancement_status,
      preferred_units: t1.preferred_units,
      research_opt_in: true,
    }
    if (t1.bodyweight_kg !== '' && Number(t1.bodyweight_kg) > 0) patch.bodyweight_kg = Number(t1.bodyweight_kg)
    if (t1.height_cm !== '' && Number(t1.height_cm) > 0) patch.height_cm = Number(t1.height_cm)
    try {
      await patchProfile(patch)
      setPhase('tier2'); setStep(0)
    } catch {}
  }

  function backT1() {
    if (step > 0) setStep(step - 1)
  }

  async function saveT2() {
    const patch = {}
    if (t2.split_type) patch.split_type = t2.split_type
    if (t2.split_type === 'Custom' && t2.custom_days) {
      patch.split_days_json = t2.custom_days.split(',').map(d => d.trim()).filter(Boolean)
    }
    if (Object.keys(patch).length) {
      try { await patchProfile(patch) } catch { return }
    }
    setPhase('tier3-intro')
  }

  async function nextT2() {
    if (step === 0) {
      if (!t2.days_per_week) return
      setStep(1)
      return
    }
    if (!t2.split_type) return
    if (t2.split_type === 'Custom' && !t2.custom_days.trim()) return
    await saveT2()
  }

  async function saveT3() {
    const patch = {}
    if (t3.sleep_hours !== '') patch.sleep_hours = Number(t3.sleep_hours)
    if (t3.stress_level) patch.stress_level = t3.stress_level
    if (t3.nutrition_phase) patch.nutrition_phase = t3.nutrition_phase
    if (t3.protein_consistency) patch.protein_consistency = t3.protein_consistency
    if (t3.creatine_use) patch.creatine_use = t3.creatine_use
    if (t3.injury_limitations.trim()) patch.injury_limitations = t3.injury_limitations.trim()
    if (t3.country_region.trim()) patch.country_region = t3.country_region.trim()
    if (t3.gym_type) patch.gym_type = t3.gym_type
    if (t3.sport_primary) patch.sport_primary = t3.sport_primary
    if (t3.sport_volume_per_week) patch.sport_volume_per_week = t3.sport_volume_per_week
    if (t3.race_distance.trim()) patch.race_distance = t3.race_distance.trim()
    if (Object.keys(patch).length) {
      try { await postAdvanced(patch) } catch { return }
    }
    await finish()
  }

  function skipToTier3() { setPhase('tier3-intro') }
  async function skipTier3() { await finish() }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-md mx-auto px-6 pt-6 pb-32">
        {phase === 'tier1' && (
          <Tier1
            step={step}
            data={t1}
            setData={setT1}
            onNext={nextT1}
            onBack={backT1}
            canNext={tier1Valid()}
            submitting={submitting}
          />
        )}
        {phase === 'tier2' && (
          <Tier2
            step={step}
            data={t2}
            setData={setT2}
            onNext={nextT2}
            onBack={() => {
              if (step > 0) { setStep(step - 1); return }
              setPhase('tier1'); setStep(8)
            }}
            onSkip={() => { if (step < 1) setStep(1); else skipToTier3() }}
            submitting={submitting}
          />
        )}
        {phase === 'tier3-intro' && (
          <Tier3Intro onContinue={() => setPhase('tier3-form')} onSkip={skipTier3} />
        )}
        {phase === 'tier3-form' && (
          <Tier3Form data={t3} setData={setT3} onSave={saveT3} onSkip={skipTier3} submitting={submitting} />
        )}
      </div>
    </div>
  )
}

function Header({ title, subtitle, progress }) {
  return (
    <div className="space-y-3 mb-8">
      {progress && (
        <div className="space-y-2">
          <div className="text-xs text-gray-500 font-mono tabular-nums">{progress.label}</div>
          <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}
      <h1 className="text-2xl font-bold text-white pt-2">{title}</h1>
      {subtitle && <p className="text-sm text-gray-400">{subtitle}</p>}
    </div>
  )
}

function ChoiceList({ value, onChange, options }) {
  return (
    <div className="space-y-2">
      {options.map(o => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={
            'w-full text-left px-5 py-4 rounded-2xl border transition-colors ' +
            (value === o.v
              ? 'bg-indigo-600/10 border-indigo-500 text-white'
              : 'bg-gray-900 border-gray-800 text-gray-200 hover:border-gray-700')
          }
        >
          <div className="font-medium">{o.label}</div>
          {o.hint && <div className="text-xs text-gray-500 mt-1">{o.hint}</div>}
        </button>
      ))}
    </div>
  )
}

function NumberField({ value, onChange, placeholder, suffix, autoFocus }) {
  return (
    <div className="relative">
      <input
        type="number"
        inputMode="decimal"
        autoFocus={autoFocus}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white text-lg py-4 px-5 rounded-2xl outline-none transition-colors"
      />
      {suffix && <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">{suffix}</span>}
    </div>
  )
}

function FooterBar({ onBack, onNext, nextLabel = 'Continue', canNext = true, submitting, secondary }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-950/95 backdrop-blur border-t border-gray-800 px-6 py-4 pb-[max(env(safe-area-inset-bottom),1rem)]">
      <div className="max-w-md mx-auto flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="px-4 py-3 text-gray-400 hover:text-gray-200 text-sm">
            Back
          </button>
        )}
        {secondary}
        <button
          onClick={onNext}
          disabled={!canNext || submitting}
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all"
        >
          {submitting ? '...' : nextLabel}
        </button>
      </div>
    </div>
  )
}

function Tier1({ step, data, setData, onNext, onBack, canNext, submitting }) {
  const set = (k, v) => setData(prev => ({ ...prev, [k]: v }))
  const progress = { label: `Step ${step + 1} of 9 · You're helping answer fitness's biggest questions.`, current: step + 1, total: 9 }

  return (
    <>
      {step === 0 && (
        <>
          <Header title="What's your main goal?" progress={progress} />
          <ChoiceList value={data.goal} onChange={v => set('goal', v)} options={GOALS} />
        </>
      )}
      {step === 1 && (
        <>
          <Header title="Gender" subtitle="Used for population research — kept private to your profile." progress={progress} />
          <ChoiceList value={data.gender} onChange={v => set('gender', v)} options={GENDERS} />
        </>
      )}
      {step === 2 && (
        <>
          <Header title="Date of birth" subtitle="Used to bucket you into age cohorts." progress={progress} />
          <input
            type="date"
            value={data.date_of_birth}
            onChange={e => set('date_of_birth', e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
            className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white text-lg py-4 px-5 rounded-2xl outline-none transition-colors"
          />
        </>
      )}
      {step === 3 && (
        <>
          <Header title="How long have you been training?" subtitle="Years of consistent strength training. Decimals OK." progress={progress} />
          <NumberField value={data.training_age_years} onChange={v => set('training_age_years', v)} placeholder="e.g. 2.5" suffix="years" autoFocus />
        </>
      )}
      {step === 4 && (
        <>
          <Header title="Enhancement status" subtitle="Required for the research engine to separate natural and enhanced populations." progress={progress} />
          <ChoiceList value={data.enhancement_status} onChange={v => set('enhancement_status', v)} options={ENHANCEMENT} />
        </>
      )}
      {step === 5 && (
        <>
          <Header title="Bodyweight" subtitle="Optional — improves the strength benchmarks we can give you." progress={progress} />
          <NumberField value={data.bodyweight_kg} onChange={v => set('bodyweight_kg', v)} placeholder="e.g. 75" suffix="kg" autoFocus />
          <button onClick={() => { set('bodyweight_kg', ''); onNext() }} className="mt-3 text-sm text-gray-500 hover:text-gray-300">
            Prefer not to say
          </button>
        </>
      )}
      {step === 6 && (
        <>
          <Header title="Height" subtitle="Optional — only used for body composition context." progress={progress} />
          <NumberField value={data.height_cm} onChange={v => set('height_cm', v)} placeholder="e.g. 175" suffix="cm" autoFocus />
          <button onClick={() => { set('height_cm', ''); onNext() }} className="mt-3 text-sm text-gray-500 hover:text-gray-300">
            Prefer not to say
          </button>
        </>
      )}
      {step === 7 && (
        <>
          <Header title="Preferred units" progress={progress} />
          <ChoiceList value={data.preferred_units} onChange={v => set('preferred_units', v)} options={UNITS} />
        </>
      )}
      {step === 8 && (
        <>
          <Header title="Join the study" progress={progress} />
          <div className="space-y-4 text-gray-300 text-[15px] leading-relaxed">
            <p>
              RepSearch is a citizen-science strength-training database. Your anonymized
              workout data helps answer real questions:
            </p>
            <ul className="space-y-2 pl-5 list-disc text-gray-400 text-sm">
              <li>Which split actually builds the most muscle?</li>
              <li>Does running hurt squat progress?</li>
              <li>How does poor sleep affect bench progression?</li>
            </ul>
            <p className="text-sm text-gray-500">
              You can opt out any time from Settings. We never share individual data —
              only population-level results across hundreds of lifters.
            </p>
          </div>
        </>
      )}
      <FooterBar
        onBack={step > 0 ? onBack : null}
        onNext={onNext}
        nextLabel={step === 8 ? "I'm in" : 'Continue'}
        canNext={canNext}
        submitting={submitting}
      />
    </>
  )
}

function Tier2({ step, data, setData, onNext, onBack, onSkip, submitting }) {
  const set = (k, v) => setData(prev => ({ ...prev, [k]: v }))
  const progress = { label: `Optional · Step ${step + 1} of 2`, current: step + 1, total: 2 }
  const canNext = step === 0
    ? !!data.days_per_week
    : data.split_type && (data.split_type !== 'Custom' || data.custom_days.trim().length > 0)

  return (
    <>
      {step === 0 && (
        <>
          <Header title="Days per week in the gym" subtitle="Helps us match you to other lifters with similar volume." progress={progress} />
          <div className="grid grid-cols-7 gap-2">
            {[1,2,3,4,5,6,7].map(n => (
              <button
                key={n}
                onClick={() => set('days_per_week', String(n))}
                className={
                  'aspect-square rounded-2xl font-semibold text-lg border transition-colors ' +
                  (data.days_per_week === String(n)
                    ? 'bg-indigo-600/10 border-indigo-500 text-white'
                    : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-gray-700')
                }
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <Header title="Split type" subtitle="Pick the one that best matches how you train." progress={progress} />
          <ChoiceList value={data.split_type} onChange={v => set('split_type', v)} options={SPLITS} />
          {data.split_type === 'Custom' && (
            <input
              type="text"
              value={data.custom_days}
              onChange={e => set('custom_days', e.target.value)}
              placeholder="e.g. Push, Pull, Legs, Upper, Lower"
              className="mt-4 w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none"
            />
          )}
        </>
      )}
      <FooterBar
        onBack={onBack}
        onNext={onNext}
        canNext={canNext}
        submitting={submitting}
        secondary={(
          <button onClick={onSkip} className="px-4 py-3 text-gray-400 hover:text-gray-200 text-sm">
            Skip
          </button>
        )}
      />
    </>
  )
}

function Tier3Intro({ onContinue, onSkip }) {
  return (
    <>
      <div className="pt-12 space-y-6">
        <div className="space-y-3">
          <div className="inline-block px-3 py-1 rounded-full bg-indigo-600/15 text-indigo-300 text-xs font-medium">
            You're part of a study
          </div>
          <h1 className="text-3xl font-bold text-white">The more you share, the more questions we can answer.</h1>
          <p className="text-gray-400 leading-relaxed">
            Lifestyle, background, and sport details power the most interesting research —
            things like the impact of sleep, running, or stress on lifting progress.
          </p>
        </div>
      </div>
      <FooterBar
        onNext={onContinue}
        nextLabel="Add advanced details"
        secondary={(
          <button onClick={onSkip} className="px-4 py-3 text-gray-400 hover:text-gray-200 text-sm">
            Skip for now
          </button>
        )}
      />
    </>
  )
}

function Tier3Form({ data, setData, onSave, onSkip, submitting }) {
  const set = (k, v) => setData(prev => ({ ...prev, [k]: v }))
  const showRace = ['running', 'cycling', 'swimming'].includes(data.sport_primary)

  return (
    <>
      <Header title="Advanced details" subtitle="Skip any field — every bit helps the research." />

      <Section title="Lifestyle">
        <Field label="Average sleep">
          <NumberField value={data.sleep_hours} onChange={v => set('sleep_hours', v)} placeholder="e.g. 7.5" suffix="hours" />
        </Field>
        <Field label="Stress level">
          <Pills value={data.stress_level} onChange={v => set('stress_level', v)} options={STRESS} />
        </Field>
        <Field label="Nutrition phase">
          <Pills value={data.nutrition_phase} onChange={v => set('nutrition_phase', v)} options={NUTRITION} />
        </Field>
        <Field label="Protein consistency">
          <Pills value={data.protein_consistency} onChange={v => set('protein_consistency', v)} options={PROTEIN} />
        </Field>
        <Field label="Creatine">
          <Pills value={data.creatine_use} onChange={v => set('creatine_use', v)} options={CREATINE} />
        </Field>
      </Section>

      <Section title="Background">
        <Field label="Injury limitations">
          <textarea
            rows={3}
            value={data.injury_limitations}
            onChange={e => set('injury_limitations', e.target.value)}
            placeholder="e.g. left shoulder impingement, avoid overhead pressing"
            className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none resize-none"
          />
        </Field>
        <Field label="Country / region">
          <input
            type="text"
            value={data.country_region}
            onChange={e => set('country_region', e.target.value)}
            placeholder="e.g. United States"
            className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none"
          />
        </Field>
        <Field label="Gym type">
          <Pills value={data.gym_type} onChange={v => set('gym_type', v)} options={GYMS} />
        </Field>
      </Section>

      <Section title="Sport & cardio">
        <Field label="Primary sport">
          <Pills value={data.sport_primary} onChange={v => set('sport_primary', v)} options={SPORTS} />
        </Field>
        {data.sport_primary && data.sport_primary !== 'none' && (
          <Field label="Sport volume per week">
            <Pills value={data.sport_volume_per_week} onChange={v => set('sport_volume_per_week', v)} options={SPORT_VOLUME} />
          </Field>
        )}
        {showRace && (
          <Field label="Race / distance">
            <input
              type="text"
              value={data.race_distance}
              onChange={e => set('race_distance', e.target.value)}
              placeholder="e.g. half-marathon, 100km, 1500m"
              className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-600 text-white py-3 px-4 rounded-2xl outline-none"
            />
          </Field>
        )}
      </Section>

      <FooterBar
        onNext={onSave}
        nextLabel="Save and finish"
        submitting={submitting}
        secondary={(
          <button onClick={onSkip} className="px-4 py-3 text-gray-400 hover:text-gray-200 text-sm">
            Skip
          </button>
        )}
      />
    </>
  )
}

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h2 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <label className="text-sm text-gray-400">{label}</label>
      {children}
    </div>
  )
}

function Pills({ value, onChange, options }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(value === o.v ? '' : o.v)}
          className={
            'px-4 py-2 rounded-full text-sm font-medium border transition-colors ' +
            (value === o.v
              ? 'bg-indigo-600/15 border-indigo-500 text-indigo-200'
              : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-gray-700')
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
