const express = require('express')
const { db, runQuery, getOne, getAll } = require('../db')
const { authRequired } = require('../auth')
const { nanoid, nowIso, safeNum, safeInt, safeStr, safeEnum, safeBool } = require('../util')

const router = express.Router()

const VISIBILITY = ['private', 'followers', 'public']
const SET_TYPES = ['warmup', 'working', 'drop', 'amrap', 'rest_pause', 'cluster']
const ROM_CATEGORIES = ['full', 'partial', 'lengthened', 'shortened']
const INTENSITY = ['straight', 'drop_set', 'rest_pause', 'myo_rep', 'cluster', 'partial', 'paused']
const TEMPO_TAGS = ['controlled', 'explosive', '3010', '2020', 'paused']
const EQUIPMENT_TYPES = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Smith Machine']

function cleanSet(rawSet) {
  return {
    exercise_id: safeStr(rawSet.exercise_id, 64),
    set_number: safeInt(rawSet.set_number, { min: 1, max: 100 }) ?? 1,
    weight_kg: safeNum(rawSet.weight_kg, { min: 0, max: 1500 }),
    reps: safeInt(rawSet.reps, { min: 0, max: 500 }),
    rir: safeInt(rawSet.rir, { min: 0, max: 10 }),
    failure: safeBool(rawSet.failure) ?? 0,
    rom_category: safeEnum(rawSet.rom_category, ROM_CATEGORIES),
    tempo_tag: safeEnum(rawSet.tempo_tag, TEMPO_TAGS),
    intensity_technique: safeEnum(rawSet.intensity_technique, INTENSITY),
    machine_brand: safeStr(rawSet.machine_brand, 80),
    machine_model: safeStr(rawSet.machine_model, 80),
    equipment_type: safeEnum(rawSet.equipment_type, EQUIPMENT_TYPES),
    set_type: safeEnum(rawSet.set_type, SET_TYPES) ?? 'working',
    pain_flag: safeBool(rawSet.pain_flag) ?? 0,
    variation_details: safeStr(rawSet.variation_details, 200),
    planned_exercise_id: safeStr(rawSet.planned_exercise_id, 64),
    template_set_id: safeStr(rawSet.template_set_id, 64),
    substitution_for: safeStr(rawSet.substitution_for, 64),
    _client_ts: Number(rawSet.client_ts) || 0,
  }
}

function detectPRs(userId, workoutSets, workoutDate) {
  const hits = []
  for (const set of workoutSets) {
    if (!set.exercise_id || !set.weight_kg || !set.reps) continue
    if (set.set_type === 'warmup') continue
    const existing = getOne(
      'SELECT MAX(weight_kg) AS best FROM prs WHERE user_id = ? AND exercise_id = ? AND reps = ?',
      [userId, set.exercise_id, set.reps],
    )
    const prevBest = existing?.best || 0
    if (set.weight_kg > prevBest) {
      const prId = nanoid()
      runQuery(
        `INSERT INTO prs (id, user_id, exercise_id, weight_kg, reps, date, set_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [prId, userId, set.exercise_id, set.weight_kg, set.reps, workoutDate, set._setId],
      )
      hits.push({
        exercise_id: set.exercise_id,
        weight_kg: set.weight_kg,
        reps: set.reps,
        previous_kg: prevBest || null,
      })
    }
  }
  return hits
}

function loadWorkoutWithSets(workoutId, userId) {
  const workout = getOne(
    `SELECT * FROM workouts WHERE id = ? AND (user_id = ? OR visibility = 'public')`,
    [workoutId, userId || ''],
  )
  if (!workout) return null
  const sets = getAll(
    'SELECT * FROM sets WHERE workout_id = ? ORDER BY session_position ASC, set_number ASC',
    [workoutId],
  )
  return { ...workout, sets }
}

router.post('/', authRequired, (req, res) => {
  const body = req.body || {}
  const userId = req.user.id
  const id = nanoid()
  const now = nowIso()
  const date = safeStr(body.date, 32) || now.slice(0, 10)

  const duration = safeInt(body.duration_min, { min: 0, max: 24 * 60 })
  const visibility = safeEnum(body.visibility, VISIBILITY) ?? 'private'
  const notes = safeStr(body.notes, 2000) ?? ''
  const programId = safeStr(body.program_id, 32)
  const templateId = safeStr(body.template_id, 32)
  const splitType = safeStr(body.workout_split_type, 40)
  const day = safeStr(body.workout_day, 40)
  const sessionEffort = safeEnum(body.session_effort, ['easy', 'moderate', 'hard', 'all_out'])
  const feelRating = safeInt(body.feel_rating, { min: 1, max: 10 })
  const adherence = safeStr(body.adherence, 40)
  const subsNote = safeStr(body.substitutions_note, 500)
  const soreness = safeStr(body.soreness_note, 500)
  const startTime = safeStr(body.start_time, 32)

  const rawSets = Array.isArray(body.sets) ? body.sets : []
  const cleaned = rawSets.map(cleanSet).filter(s => s.exercise_id)

  const firstTsByExercise = new Map()
  for (const s of cleaned) {
    const cur = firstTsByExercise.get(s.exercise_id)
    if (cur === undefined || s._client_ts < cur) firstTsByExercise.set(s.exercise_id, s._client_ts)
  }
  const exerciseOrder = [...firstTsByExercise.entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([eid]) => eid)
  const positionByExercise = new Map(exerciseOrder.map((eid, i) => [eid, i + 1]))

  db.exec('BEGIN')
  try {
    runQuery(
      `INSERT INTO workouts (
         id, user_id, created_at, date, duration_min, start_time, notes, visibility,
         program_id, template_id, workout_split_type, workout_day,
         session_effort, feel_rating, adherence, substitutions_note, soreness_note
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, now, date, duration, startTime, notes, visibility,
       programId, templateId, splitType, day,
       sessionEffort, feelRating, adherence, subsNote, soreness],
    )

    for (const s of cleaned) {
      const setId = nanoid()
      s._setId = setId
      const pos = positionByExercise.get(s.exercise_id)
      runQuery(
        `INSERT INTO sets (
           id, workout_id, user_id, exercise_id, set_number,
           weight_kg, reps, rir, failure, rom_category, tempo_tag, intensity_technique,
           machine_brand, machine_model, equipment_type, set_type, session_position,
           pain_flag, variation_details, planned_exercise_id, template_set_id, substitution_for
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [setId, id, userId, s.exercise_id, s.set_number,
         s.weight_kg, s.reps, s.rir, s.failure, s.rom_category, s.tempo_tag, s.intensity_technique,
         s.machine_brand, s.machine_model, s.equipment_type, s.set_type, pos,
         s.pain_flag, s.variation_details, s.planned_exercise_id, s.template_set_id, s.substitution_for],
      )
    }
    const prsHit = detectPRs(userId, cleaned, date)
    db.exec('COMMIT')
    const workout = loadWorkoutWithSets(id, userId)
    res.json({ workout, prsHit })
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* noop */ }
    console.error('Workout save failed:', err)
    res.status(500).json({ error: 'Failed to save workout' })
  }
})

router.get('/', authRequired, (req, res) => {
  const userId = req.user.id
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 25, 1), 100)
  const offset = Math.max(parseInt(req.query.offset) || 0, 0)
  const fromDate = safeStr(req.query.from, 32)
  const toDate = safeStr(req.query.to, 32)
  const day = safeStr(req.query.day, 40)

  const wheres = ['user_id = ?']
  const params = [userId]
  if (fromDate) { wheres.push('date >= ?'); params.push(fromDate) }
  if (toDate) { wheres.push('date <= ?'); params.push(toDate) }
  if (day) { wheres.push('workout_day = ?'); params.push(day) }

  const total = getOne(`SELECT COUNT(*) AS n FROM workouts WHERE ${wheres.join(' AND ')}`, params).n
  const rows = getAll(
    `SELECT * FROM workouts WHERE ${wheres.join(' AND ')} ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )
  const ids = rows.map(r => r.id)
  let setsByWorkout = {}
  if (ids.length) {
    const placeholders = ids.map(() => '?').join(',')
    const allSets = getAll(
      `SELECT * FROM sets WHERE workout_id IN (${placeholders}) ORDER BY session_position, set_number`,
      ids,
    )
    setsByWorkout = allSets.reduce((acc, s) => {
      (acc[s.workout_id] ||= []).push(s); return acc
    }, {})
  }
  res.json({
    workouts: rows.map(w => ({ ...w, sets: setsByWorkout[w.id] || [] })),
    total, limit, offset,
  })
})

router.get('/:id', authRequired, (req, res) => {
  const w = loadWorkoutWithSets(req.params.id, req.user.id)
  if (!w) return res.status(404).json({ error: 'Workout not found' })
  if (w.user_id !== req.user.id && w.visibility !== 'public') {
    return res.status(403).json({ error: 'Forbidden' })
  }
  res.json({ workout: w })
})

router.patch('/:id', authRequired, (req, res) => {
  const w = getOne('SELECT user_id FROM workouts WHERE id = ?', [req.params.id])
  if (!w) return res.status(404).json({ error: 'Workout not found' })
  if (w.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

  const allowed = {
    notes: v => safeStr(v, 2000) ?? '',
    visibility: v => safeEnum(v, VISIBILITY),
    duration_min: v => safeInt(v, { min: 0, max: 24 * 60 }),
    session_effort: v => safeEnum(v, ['easy', 'moderate', 'hard', 'all_out']),
    feel_rating: v => safeInt(v, { min: 1, max: 10 }),
    soreness_note: v => safeStr(v, 500),
    substitutions_note: v => safeStr(v, 500),
  }
  const cols = []
  const vals = []
  for (const [k, raw] of Object.entries(req.body || {})) {
    if (!allowed[k]) continue
    const cleaned = allowed[k](raw)
    cols.push(`${k} = ?`); vals.push(cleaned)
  }
  if (!cols.length) return res.json({ workout: loadWorkoutWithSets(req.params.id, req.user.id) })
  vals.push(req.params.id)
  runQuery(`UPDATE workouts SET ${cols.join(', ')} WHERE id = ?`, vals)
  res.json({ workout: loadWorkoutWithSets(req.params.id, req.user.id) })
})

router.delete('/:id', authRequired, (req, res) => {
  const w = getOne('SELECT user_id FROM workouts WHERE id = ?', [req.params.id])
  if (!w) return res.status(404).json({ error: 'Workout not found' })
  if (w.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })
  runQuery('DELETE FROM workouts WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

module.exports = router
