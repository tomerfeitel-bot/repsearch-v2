const express = require('express')
const { db, runQuery, getOne, getAll } = require('../db')
const { authRequired } = require('../auth')
const { nanoid, nowIso, safeStr, safeEnum, safeNum, safeInt } = require('../util')

const router = express.Router()

const VISIBILITY = ['private', 'public']

function loadTemplateFull(id) {
  const t = getOne('SELECT * FROM workout_templates WHERE id = ?', [id])
  if (!t) return null
  const exercises = getAll(
    'SELECT * FROM template_exercises WHERE template_id = ? ORDER BY sort_order ASC',
    [id],
  )
  const exIds = exercises.map(e => e.id)
  let setsByEx = {}
  if (exIds.length) {
    const placeholders = exIds.map(() => '?').join(',')
    const sets = getAll(
      `SELECT * FROM template_sets WHERE template_exercise_id IN (${placeholders})`,
      exIds,
    )
    setsByEx = sets.reduce((acc, s) => { (acc[s.template_exercise_id] ||= []).push(s); return acc }, {})
  }
  return {
    ...t,
    exercises: exercises.map(e => ({ ...e, sets: setsByEx[e.id] || [] })),
  }
}

router.get('/', authRequired, (req, res) => {
  const rows = getAll(
    `SELECT * FROM workout_templates
      WHERE user_id = ? OR visibility = 'public'
      ORDER BY (user_id = ?) DESC, usage_count DESC, created_at DESC
      LIMIT 100`,
    [req.user.id, req.user.id],
  )
  res.json({ templates: rows })
})

router.get('/start-suggestions', authRequired, (req, res) => {
  // The most-used templates of the user, plus 3 popular public templates as fallback
  const mine = getAll(
    `SELECT * FROM workout_templates WHERE user_id = ?
       ORDER BY usage_count DESC, created_at DESC LIMIT 5`,
    [req.user.id],
  )
  const popular = getAll(
    `SELECT * FROM workout_templates WHERE visibility = 'public' AND user_id != ?
       ORDER BY usage_count DESC, created_at DESC LIMIT 5`,
    [req.user.id],
  )
  res.json({ mine, popular })
})

router.get('/:id', authRequired, (req, res) => {
  const t = loadTemplateFull(req.params.id)
  if (!t) return res.status(404).json({ error: 'Template not found' })
  if (t.user_id !== req.user.id && t.visibility !== 'public') {
    return res.status(403).json({ error: 'Forbidden' })
  }
  res.json({ template: t })
})

router.post('/', authRequired, (req, res) => {
  const body = req.body || {}
  const name = safeStr(body.name, 80)
  if (!name) return res.status(400).json({ error: 'name required' })
  const id = nanoid()
  const now = nowIso()
  db.exec('BEGIN')
  try {
    runQuery(
      `INSERT INTO workout_templates (id, user_id, name, description, visibility, source_workout_id, workout_split_type, workout_day, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.user.id, name,
       safeStr(body.description, 1000) ?? '',
       safeEnum(body.visibility, VISIBILITY) ?? 'private',
       safeStr(body.source_workout_id, 32),
       safeStr(body.workout_split_type, 40),
       safeStr(body.workout_day, 40),
       now],
    )
    const exercises = Array.isArray(body.exercises) ? body.exercises : []
    exercises.forEach((ex, i) => {
      const exerciseId = safeStr(ex.exercise_id, 64)
      if (!exerciseId) return
      const teId = nanoid()
      runQuery(
        `INSERT INTO template_exercises (id, template_id, exercise_id, sort_order) VALUES (?, ?, ?, ?)`,
        [teId, id, exerciseId, i],
      )
      const sets = Array.isArray(ex.sets) ? ex.sets : []
      for (const s of sets) {
        runQuery(
          `INSERT INTO template_sets (id, template_exercise_id, target_reps, target_weight_kg, target_rir, set_type)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [nanoid(), teId,
           safeStr(s.target_reps, 24),
           safeNum(s.target_weight_kg, { min: 0, max: 1500 }),
           safeInt(s.target_rir, { min: 0, max: 10 }),
           safeStr(s.set_type, 24) ?? 'working'],
        )
      }
    })
    db.exec('COMMIT')
    res.json({ template: loadTemplateFull(id) })
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* noop */ }
    console.error('Template create failed:', err)
    res.status(500).json({ error: 'Failed to create template' })
  }
})

router.post('/from-workout/:wid', authRequired, (req, res) => {
  const workout = getOne('SELECT * FROM workouts WHERE id = ?', [req.params.wid])
  if (!workout) return res.status(404).json({ error: 'Workout not found' })
  if (workout.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

  const sets = getAll(
    'SELECT * FROM sets WHERE workout_id = ? ORDER BY session_position, set_number',
    [req.params.wid],
  )
  const byExercise = new Map()
  for (const s of sets) {
    if (!byExercise.has(s.exercise_id)) byExercise.set(s.exercise_id, [])
    byExercise.get(s.exercise_id).push(s)
  }

  const name = safeStr(req.body?.name, 80) || `Template from ${workout.date}`
  const id = nanoid()
  const now = nowIso()
  db.exec('BEGIN')
  try {
    runQuery(
      `INSERT INTO workout_templates (id, user_id, name, description, visibility, source_workout_id, workout_split_type, workout_day, created_at)
       VALUES (?, ?, ?, ?, 'private', ?, ?, ?, ?)`,
      [id, req.user.id, name, safeStr(req.body?.description, 1000) ?? '',
       req.params.wid, workout.workout_split_type, workout.workout_day, now],
    )
    let sort = 0
    for (const [exerciseId, exSets] of byExercise) {
      const teId = nanoid()
      runQuery(
        `INSERT INTO template_exercises (id, template_id, exercise_id, sort_order) VALUES (?, ?, ?, ?)`,
        [teId, id, exerciseId, sort++],
      )
      for (const s of exSets) {
        if (s.set_type === 'warmup') continue
        runQuery(
          `INSERT INTO template_sets (id, template_exercise_id, target_reps, target_weight_kg, target_rir, set_type)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [nanoid(), teId, String(s.reps ?? ''), s.weight_kg, s.rir, s.set_type ?? 'working'],
        )
      }
    }
    db.exec('COMMIT')
    res.json({ template: loadTemplateFull(id) })
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* noop */ }
    console.error('Template-from-workout failed:', err)
    res.status(500).json({ error: 'Failed to create template' })
  }
})

module.exports = router
