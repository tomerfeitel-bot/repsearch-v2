// Flexible research query engine.
// Every column, operator, groupBy axis, and measure is whitelisted.
// User input is never interpolated into SQL — only validated identifiers
// chosen from these maps are spliced in; values go through parameterized binds.

const FIELD_TABLE = {
  // users
  'users.experience_level': 'u.experience_level',
  'users.goal': 'u.goal',
  'users.split_type': 'u.split_type',
  'users.training_age_years': 'u.training_age_years',
  'users.gym_type': 'u.gym_type',
  'users.gender': 'u.gender',
  'users.age_range': 'u.age_range',
  'users.enhancement_status': 'u.enhancement_status',
  'users.height_cm': 'u.height_cm',
  'users.bodyweight_kg': 'u.bodyweight_kg',
  'users.sleep_hours': 'u.sleep_hours',
  'users.stress_level': 'u.stress_level',
  'users.nutrition_phase': 'u.nutrition_phase',
  'users.protein_consistency': 'u.protein_consistency',
  'users.creatine_use': 'u.creatine_use',
  'users.sport_primary': 'u.sport_primary',
  'users.sport_volume_per_week': 'u.sport_volume_per_week',
  'users.race_distance': 'u.race_distance',
  'users.country_region': 'u.country_region',
  // user_systemic_profile
  'user_systemic_profile.avg_sleep_duration': 'usp.avg_sleep_duration',
  'user_systemic_profile.avg_sleep_quality': 'usp.avg_sleep_quality',
  'user_systemic_profile.sleep_variance': 'usp.sleep_variance',
  'user_systemic_profile.avg_nutrition_quality': 'usp.avg_nutrition_quality',
  'user_systemic_profile.avg_stress': 'usp.avg_stress',
  'user_systemic_profile.total_cardio_minutes': 'usp.total_cardio_minutes',
  'user_systemic_profile.total_cardio_load': 'usp.total_cardio_load',
  'user_systemic_profile.running_load': 'usp.running_load',
  'user_systemic_profile.cycling_load': 'usp.cycling_load',
  'user_systemic_profile.swimming_load': 'usp.swimming_load',
  'user_systemic_profile.other_cardio_load': 'usp.other_cardio_load',
  'user_systemic_profile.bodyweight_trend': 'usp.bodyweight_trend',
  'user_systemic_profile.data_completeness_score': 'usp.data_completeness_score',
  'user_systemic_profile.training_consistency': 'usp.training_consistency',
  // user_exercise_profile
  'user_exercise_profile.total_sessions': 'uep.total_sessions',
  'user_exercise_profile.avg_weekly_frequency': 'uep.avg_weekly_frequency',
  'user_exercise_profile.avg_session_position': 'uep.avg_session_position',
  'user_exercise_profile.avg_reps': 'uep.avg_reps',
  'user_exercise_profile.avg_weight_kg': 'uep.avg_weight_kg',
  'user_exercise_profile.estimated_1rm': 'uep.estimated_1rm',
  'user_exercise_profile.progression_rate': 'uep.progression_rate',
  'user_exercise_profile.rir_logging_rate': 'uep.rir_logging_rate',
  'user_exercise_profile.qualified': 'uep.qualified',
  // exercises
  'exercises.primary_muscle': 'ex.primary_muscle',
  'exercises.secondary_muscle': 'ex.secondary_muscle',
  'exercises.movement_pattern': 'ex.movement_pattern',
  'exercises.equipment_type': 'ex.equipment_type',
  'exercises.force_vector': 'ex.force_vector',
  'exercises.bilateral': 'ex.bilateral',
}

const SIMPLE_OPS = new Set(['=', '!=', '<', '>', '<=', '>='])
const NULL_OPS = new Set(['IS NULL', 'IS NOT NULL'])

// groupBy axis -> { sqlExpr: SQL fragment producing the bucket value, labels: array of bucket labels in order }
// For derived buckets we use CASE WHEN against the underlying column.
const GROUP_AXES = {
  frequency_bucket: {
    sqlExpr: `CASE WHEN uep.avg_weekly_frequency < 1.5 THEN '<1.5/wk'
                   WHEN uep.avg_weekly_frequency < 2.5 THEN '1.5-2.5/wk'
                   ELSE '3+/wk' END`,
    requires: 'uep',
  },
  session_position_bucket: {
    sqlExpr: `CASE WHEN uep.avg_session_position <= 1.5 THEN 'first'
                   WHEN uep.avg_session_position <= 3 THEN 'mid'
                   ELSE 'later' END`,
    requires: 'uep',
  },
  rir_use: {
    sqlExpr: `CASE WHEN uep.rir_logging_rate > 0.7 THEN 'logs_rir'
                   ELSE 'no_rir' END`,
    requires: 'uep',
  },
  equipment_type: { sqlExpr: 'ex.equipment_type', requires: 'ex' },
  movement_pattern: { sqlExpr: 'ex.movement_pattern', requires: 'ex' },
  force_vector: { sqlExpr: 'ex.force_vector', requires: 'ex' },
  bilateral: { sqlExpr: `CASE WHEN ex.bilateral = 1 THEN 'bilateral' ELSE 'unilateral' END`, requires: 'ex' },
  experience_level: { sqlExpr: 'u.experience_level', requires: 'u' },
  goal: { sqlExpr: 'u.goal', requires: 'u' },
  gender: { sqlExpr: 'u.gender', requires: 'u' },
  age_range: { sqlExpr: 'u.age_range', requires: 'u' },
  split_type: { sqlExpr: 'u.split_type', requires: 'u' },
  enhancement_status: { sqlExpr: 'u.enhancement_status', requires: 'u' },
  sport_primary: { sqlExpr: `COALESCE(u.sport_primary, 'none')`, requires: 'u' },
  sleep_quality_quartile: {
    sqlExpr: `CASE WHEN usp.avg_sleep_quality IS NULL THEN NULL
                   WHEN usp.avg_sleep_quality < 2 THEN 'Q1_poor'
                   WHEN usp.avg_sleep_quality < 3 THEN 'Q2'
                   WHEN usp.avg_sleep_quality < 4 THEN 'Q3'
                   ELSE 'Q4_excellent' END`,
    requires: 'usp',
  },
  cardio_load_quartile: {
    sqlExpr: `CASE WHEN usp.total_cardio_load IS NULL THEN NULL
                   WHEN usp.total_cardio_load < 50 THEN 'Q1_low'
                   WHEN usp.total_cardio_load < 150 THEN 'Q2'
                   WHEN usp.total_cardio_load < 300 THEN 'Q3'
                   ELSE 'Q4_high' END`,
    requires: 'usp',
  },
}

const MEASURES = {
  progression_rate: { sqlExpr: 'uep.progression_rate', requires: 'uep' },
  estimated_1rm: { sqlExpr: 'uep.estimated_1rm', requires: 'uep' },
  avg_weekly_frequency: { sqlExpr: 'uep.avg_weekly_frequency', requires: 'uep' },
  volume_load: { sqlExpr: 'uep.avg_weight_kg * uep.avg_reps * uep.avg_weekly_frequency', requires: 'uep' },
}

function validateFilter(f) {
  if (!f || typeof f !== 'object') return { error: 'Filter must be an object' }
  const col = FIELD_TABLE[f.field]
  if (!col) return { error: `Field not allowed: ${f.field}` }
  const op = String(f.op || '').toUpperCase()
  if (SIMPLE_OPS.has(op)) {
    if (f.value === null || f.value === undefined) return { error: `Operator ${op} requires a value` }
    return { col, op, value: f.value, kind: 'simple' }
  }
  if (op === 'IN') {
    if (!Array.isArray(f.value) || f.value.length === 0) return { error: 'IN requires non-empty array' }
    if (f.value.length > 50) return { error: 'IN list too long' }
    return { col, op, value: f.value, kind: 'in' }
  }
  if (NULL_OPS.has(op)) {
    return { col, op, kind: 'null' }
  }
  return { error: `Operator not allowed: ${op}` }
}

function buildBaseFrom({ needsExercise }) {
  // We always JOIN users + user_exercise_profile (uep) + user_systemic_profile (usp on user_id+week)
  // and optionally exercises (ex). research_opt_in enforced on users.
  const joins = [
    'FROM users u',
    'JOIN user_exercise_profile uep ON uep.user_id = u.id',
    'LEFT JOIN user_systemic_profile usp ON usp.user_id = u.id AND usp.week = uep.week',
  ]
  if (needsExercise) joins.push('JOIN exercises ex ON ex.id = uep.exercise_id')
  return joins.join('\n')
}

function runQuery(db, opts) {
  const filters = Array.isArray(opts.filters) ? opts.filters : []
  const minCohort = Number.isInteger(opts.minCohort) ? opts.minCohort : 10
  const groupBy = opts.groupBy
  const measureKey = opts.measure
  const exerciseId = opts.exerciseId
  const muscle = opts.muscle

  if (!GROUP_AXES[groupBy]) return { error: `groupBy not allowed: ${groupBy}` }
  if (!MEASURES[measureKey]) return { error: `measure not allowed: ${measureKey}` }

  const axis = GROUP_AXES[groupBy]
  const measure = MEASURES[measureKey]

  const cleanedFilters = []
  const params = []
  for (const raw of filters) {
    const cf = validateFilter(raw)
    if (cf.error) return { error: cf.error }
    cleanedFilters.push(cf)
  }

  const needsExercise = axis.requires === 'ex' || cleanedFilters.some(f => f.col.startsWith('ex.')) || !!exerciseId || !!muscle
  const from = buildBaseFrom({ needsExercise })

  const whereParts = ['u.research_opt_in = 1']
  for (const f of cleanedFilters) {
    if (f.kind === 'simple') {
      whereParts.push(`${f.col} ${f.op} ?`)
      params.push(f.value)
    } else if (f.kind === 'in') {
      const placeholders = f.value.map(() => '?').join(',')
      whereParts.push(`${f.col} IN (${placeholders})`)
      params.push(...f.value)
    } else {
      whereParts.push(`${f.col} ${f.op}`)
    }
  }
  if (exerciseId) {
    whereParts.push('uep.exercise_id = ?')
    params.push(String(exerciseId).slice(0, 64))
  }
  if (muscle) {
    whereParts.push('ex.primary_muscle = ?')
    params.push(String(muscle).slice(0, 40))
  }
  // Require the measure to be non-null so AVG/COUNT are honest
  whereParts.push(`${measure.sqlExpr} IS NOT NULL`)
  whereParts.push(`${axis.sqlExpr} IS NOT NULL`)

  const groupSql = `
    SELECT ${axis.sqlExpr} AS bucket,
           COUNT(DISTINCT u.id) AS n,
           AVG(${measure.sqlExpr}) AS avg_measure
      ${from}
      WHERE ${whereParts.join(' AND ')}
      GROUP BY bucket
      HAVING n >= ?
      ORDER BY bucket ASC
  `
  const groupParams = [...params, minCohort]
  const cohortSql = `SELECT COUNT(DISTINCT u.id) AS n ${from} WHERE ${whereParts.join(' AND ')}`

  let rows, totalCohort
  try {
    rows = db.prepare(groupSql).all(groupParams)
    totalCohort = db.prepare(cohortSql).get(params).n
  } catch (err) {
    return { error: 'Query failed', detail: err.message }
  }

  return {
    buckets: rows.map(r => ({
      label: r.bucket,
      n: r.n,
      avg_measure: r.avg_measure === null ? null : Math.round(r.avg_measure * 10000) / 10000,
    })),
    totalCohortSize: totalCohort,
  }
}

module.exports = { runQuery, FIELD_TABLE, GROUP_AXES, MEASURES }
