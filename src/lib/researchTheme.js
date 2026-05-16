// Study page is intentionally tonally distinct: dark canvas, single restrained
// accent, monospace numbers. Mirrors the whitelists in server/research/queryEngine.js
// so the UI can't construct queries the backend will reject.

export const STUDY_BG = '#0d1117'
export const STUDY_CARD = '#161b22'
export const STUDY_BORDER = '#1f2630'
export const STUDY_BORDER_STRONG = '#2d3441'
export const STUDY_TEXT = '#e6edf3'
export const STUDY_MUTED = '#8b949e'
export const STUDY_DIM = '#586069'
export const STUDY_ACCENT = '#7CA982'        // sage green
export const STUDY_ACCENT_DIM = '#4f6e54'
export const STUDY_ACCENT_FAINT = 'rgba(124, 169, 130, 0.12)'
export const STUDY_COMPARE_A = '#7CA982'
export const STUDY_COMPARE_B = '#c08a5a'     // warm clay against sage

// Field categories shown in the filter picker, grouped for readability.
// Keys must match server/research/queryEngine.js FIELD_TABLE.
export const FIELD_OPTIONS = [
  { group: 'Profile', fields: [
    { value: 'users.experience_level', label: 'Experience level', enum: ['beginner', 'intermediate', 'advanced'] },
    { value: 'users.goal', label: 'Goal', enum: ['strength', 'hypertrophy', 'fat_loss', 'general_fitness', 'sport_performance'] },
    { value: 'users.split_type', label: 'Split type', enum: ['upper_lower', 'ppl', 'full_body', 'bro_split', 'custom'] },
    { value: 'users.training_age_years', label: 'Training age (years)', type: 'number' },
    { value: 'users.gym_type', label: 'Gym type', enum: ['commercial', 'home', 'outdoor'] },
    { value: 'users.gender', label: 'Gender', enum: ['woman', 'man', 'nonbinary', 'prefer_not_say'] },
    { value: 'users.age_range', label: 'Age range', enum: ['under_18', '18_24', '25_34', '35_44', '45_54', '55_plus'] },
    { value: 'users.enhancement_status', label: 'Enhancement status', enum: ['natural', 'enhanced', 'previously_enhanced', 'prefer_not_say'] },
    { value: 'users.height_cm', label: 'Height (cm)', type: 'number' },
    { value: 'users.bodyweight_kg', label: 'Bodyweight (kg)', type: 'number' },
  ]},
  { group: 'Lifestyle', fields: [
    { value: 'users.sleep_hours', label: 'Self-reported sleep (hrs)', type: 'number' },
    { value: 'users.stress_level', label: 'Self-reported stress', enum: ['1', '2', '3', '4', '5'] },
    { value: 'users.nutrition_phase', label: 'Nutrition phase', enum: ['bulk', 'cut', 'maintenance'] },
    { value: 'users.protein_consistency', label: 'Protein consistency', enum: ['consistent', 'variable'] },
    { value: 'users.creatine_use', label: 'Creatine use', enum: ['yes', 'no', 'occasional'] },
    { value: 'users.sport_primary', label: 'Primary sport', enum: ['running', 'cycling', 'swimming', 'team_sport', 'none'] },
    { value: 'users.sport_volume_per_week', label: 'Sport volume', enum: ['low', 'moderate', 'high'] },
    { value: 'users.race_distance', label: 'Race distance', type: 'text' },
  ]},
  { group: 'Logged behavior (weekly)', fields: [
    { value: 'user_systemic_profile.avg_sleep_duration', label: 'Avg sleep duration (hrs)', type: 'number' },
    { value: 'user_systemic_profile.avg_sleep_quality', label: 'Avg sleep quality (1-5)', type: 'number' },
    { value: 'user_systemic_profile.sleep_variance', label: 'Sleep variance', type: 'number' },
    { value: 'user_systemic_profile.avg_nutrition_quality', label: 'Avg nutrition quality', type: 'number' },
    { value: 'user_systemic_profile.avg_stress', label: 'Avg stress (logged)', type: 'number' },
    { value: 'user_systemic_profile.total_cardio_minutes', label: 'Total cardio (min)', type: 'number' },
    { value: 'user_systemic_profile.total_cardio_load', label: 'Total cardio load', type: 'number' },
    { value: 'user_systemic_profile.running_load', label: 'Running load', type: 'number' },
    { value: 'user_systemic_profile.cycling_load', label: 'Cycling load', type: 'number' },
    { value: 'user_systemic_profile.swimming_load', label: 'Swimming load', type: 'number' },
    { value: 'user_systemic_profile.training_consistency', label: 'Training consistency', type: 'number' },
  ]},
  { group: 'Exercise profile', fields: [
    { value: 'user_exercise_profile.total_sessions', label: 'Total sessions', type: 'number' },
    { value: 'user_exercise_profile.avg_weekly_frequency', label: 'Weekly frequency', type: 'number' },
    { value: 'user_exercise_profile.avg_session_position', label: 'Avg session position', type: 'number' },
    { value: 'user_exercise_profile.estimated_1rm', label: 'Estimated 1RM (kg)', type: 'number' },
    { value: 'user_exercise_profile.progression_rate', label: 'Progression rate', type: 'number' },
    { value: 'user_exercise_profile.rir_logging_rate', label: 'RIR logging rate (0-1)', type: 'number' },
  ]},
  { group: 'Exercise meta', fields: [
    { value: 'exercises.primary_muscle', label: 'Primary muscle', type: 'text' },
    { value: 'exercises.movement_pattern', label: 'Movement pattern', enum: ['Push', 'Pull', 'Squat', 'Hinge', 'Fly', 'Isolation'] },
    { value: 'exercises.equipment_type', label: 'Equipment type', enum: ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Smith Machine'] },
    { value: 'exercises.force_vector', label: 'Force vector', enum: ['horizontal', 'vertical', 'diagonal'] },
    { value: 'exercises.bilateral', label: 'Bilateral', enum: ['0', '1'] },
  ]},
]

export const FIELD_BY_VALUE = (() => {
  const m = {}
  for (const g of FIELD_OPTIONS) for (const f of g.fields) m[f.value] = f
  return m
})()

export const OPERATORS = [
  { value: '=', label: '=', needsValue: true },
  { value: '!=', label: '≠', needsValue: true },
  { value: '<', label: '<', needsValue: true, numeric: true },
  { value: '>', label: '>', needsValue: true, numeric: true },
  { value: '<=', label: '≤', needsValue: true, numeric: true },
  { value: '>=', label: '≥', needsValue: true, numeric: true },
  { value: 'IS NULL', label: 'is empty', needsValue: false },
  { value: 'IS NOT NULL', label: 'is set', needsValue: false },
]

export const GROUP_BY_OPTIONS = [
  { value: 'frequency_bucket', label: 'Weekly frequency' },
  { value: 'session_position_bucket', label: 'Session position' },
  { value: 'rir_use', label: 'RIR discipline' },
  { value: 'equipment_type', label: 'Equipment type' },
  { value: 'movement_pattern', label: 'Movement pattern' },
  { value: 'force_vector', label: 'Force vector' },
  { value: 'bilateral', label: 'Bilateral / unilateral' },
  { value: 'experience_level', label: 'Experience level' },
  { value: 'goal', label: 'Goal' },
  { value: 'gender', label: 'Gender' },
  { value: 'age_range', label: 'Age range' },
  { value: 'split_type', label: 'Split type' },
  { value: 'enhancement_status', label: 'Enhancement status' },
  { value: 'sport_primary', label: 'Primary sport' },
  { value: 'sleep_quality_quartile', label: 'Sleep quality quartile' },
  { value: 'cardio_load_quartile', label: 'Cardio load quartile' },
]

export const MEASURE_OPTIONS = [
  { value: 'progression_rate', label: 'Progression rate', units: '%/wk' },
  { value: 'estimated_1rm', label: 'Estimated 1RM', units: 'kg' },
  { value: 'avg_weekly_frequency', label: 'Weekly frequency', units: 'x/wk' },
  { value: 'volume_load', label: 'Volume load', units: 'kg·reps' },
]

// Group-bys whose bucket can be derived directly from a user-profile column.
// We can show the "your bucket" overlay on these without an extra backend call.
export const PERSONAL_BUCKET_FROM_USER = {
  experience_level: u => u.experience_level,
  goal: u => u.goal,
  gender: u => u.gender,
  age_range: u => u.age_range,
  split_type: u => u.split_type,
  enhancement_status: u => u.enhancement_status,
  sport_primary: u => u.sport_primary || 'none',
}

export function prettyBucket(value) {
  if (value === null || value === undefined) return '—'
  const s = String(value)
  return s.replace(/_/g, ' ')
}

export function prettyField(value) {
  return FIELD_BY_VALUE[value]?.label || value
}

export function prettyMeasure(value) {
  return MEASURE_OPTIONS.find(m => m.value === value)?.label || value
}

export function prettyGroupBy(value) {
  return GROUP_BY_OPTIONS.find(g => g.value === value)?.label || value
}

// Build a plain-language headline restating a query.
export function describeQuery({ filters = [], groupBy, measure, exerciseId, exerciseName, muscle }) {
  const m = prettyMeasure(measure)
  const g = prettyGroupBy(groupBy)?.toLowerCase()
  const exBit = exerciseName ? ` for ${exerciseName}` : exerciseId ? ` for ${exerciseId}` : muscle ? ` for ${muscle}` : ''
  const fBits = filters.map(f => {
    const fld = prettyField(f.field).toLowerCase()
    if (f.op === 'IS NULL') return `no ${fld}`
    if (f.op === 'IS NOT NULL') return `any ${fld}`
    return `${fld} ${f.op} ${prettyBucket(f.value)}`
  })
  const filtBit = fBits.length ? ` where ${fBits.join(' and ')}` : ''
  return `${m} by ${g}${exBit}${filtBit}`
}
