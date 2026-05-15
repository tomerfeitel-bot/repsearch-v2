const express = require('express')
const { db, runQuery, getOne, getAll } = require('../db')
const { authRequired } = require('../auth')
const { nanoid, nowIso, safeStr, safeInt, safeEnum } = require('../util')

const router = express.Router()

const VISIBILITY = ['private', 'public']
const SORTS = ['following', 'enrolled', 'progression']

router.get('/', authRequired, (req, res) => {
  const sort = safeEnum(req.query.sort, SORTS) ?? 'enrolled'
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50)
  const userId = req.user.id

  let rows
  if (sort === 'following') {
    rows = getAll(
      `SELECT p.*, u.username AS creator_username,
              (SELECT COUNT(*) FROM program_enrollments WHERE program_id = p.id) AS enrollment_count
         FROM programs p
         JOIN users u ON u.id = p.user_id
         JOIN follows f ON f.following_id = p.user_id
        WHERE f.follower_id = ? AND p.visibility = 'public'
        ORDER BY p.created_at DESC
        LIMIT ?`,
      [userId, limit],
    )
  } else if (sort === 'progression') {
    rows = getAll(
      `SELECT p.*, u.username AS creator_username,
              (SELECT COUNT(*) FROM program_enrollments WHERE program_id = p.id) AS enrollment_count,
              (SELECT AVG(uep.progression_rate)
                 FROM program_enrollments pe
                 JOIN user_exercise_profile uep ON uep.user_id = pe.user_id
                WHERE pe.program_id = p.id AND uep.progression_rate IS NOT NULL) AS avg_progression
         FROM programs p
         JOIN users u ON u.id = p.user_id
        WHERE p.visibility = 'public'
        ORDER BY avg_progression DESC NULLS LAST
        LIMIT ?`,
      [limit],
    )
  } else {
    rows = getAll(
      `SELECT p.*, u.username AS creator_username,
              (SELECT COUNT(*) FROM program_enrollments WHERE program_id = p.id) AS enrollment_count
         FROM programs p
         JOIN users u ON u.id = p.user_id
        WHERE p.visibility = 'public'
        ORDER BY enrollment_count DESC, p.created_at DESC
        LIMIT ?`,
      [limit],
    )
  }
  res.json({ programs: rows, sort })
})

router.get('/:id', authRequired, (req, res) => {
  const p = getOne(
    `SELECT p.*, u.username AS creator_username
       FROM programs p JOIN users u ON u.id = p.user_id WHERE p.id = ?`,
    [req.params.id],
  )
  if (!p) return res.status(404).json({ error: 'Program not found' })
  if (p.visibility !== 'public' && p.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' })
  }
  const workouts = getAll(
    'SELECT * FROM program_workouts WHERE program_id = ? ORDER BY week_number, day_number, sort_order',
    [p.id],
  )
  const enrollment = getOne(
    'SELECT * FROM program_enrollments WHERE program_id = ? AND user_id = ?',
    [p.id, req.user.id],
  )
  const phase = getOne(
    'SELECT * FROM user_program_phase WHERE program_id = ? AND user_id = ?',
    [p.id, req.user.id],
  )
  res.json({ program: { ...p, workouts, enrollment, phase } })
})

router.post('/', authRequired, (req, res) => {
  const body = req.body || {}
  const name = safeStr(body.name, 100)
  if (!name) return res.status(400).json({ error: 'name required' })
  const id = nanoid()
  const now = nowIso()
  db.exec('BEGIN')
  try {
    runQuery(
      `INSERT INTO programs (id, user_id, name, description, weeks, visibility, creator_verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      [id, req.user.id, name,
       safeStr(body.description, 2000) ?? '',
       safeInt(body.weeks, { min: 1, max: 52 }) ?? 4,
       safeEnum(body.visibility, VISIBILITY) ?? 'public',
       now],
    )
    const workouts = Array.isArray(body.workouts) ? body.workouts : []
    workouts.forEach((w, i) => {
      const templateId = safeStr(w.template_id, 32)
      if (!templateId) return
      runQuery(
        `INSERT INTO program_workouts (id, program_id, template_id, week_number, day_number, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [nanoid(), id, templateId,
         safeInt(w.week_number, { min: 1, max: 52 }) ?? 1,
         safeInt(w.day_number, { min: 1, max: 7 }) ?? 1,
         safeInt(w.sort_order, { min: 0 }) ?? i],
      )
    })
    db.exec('COMMIT')
    res.json({ program: getOne('SELECT * FROM programs WHERE id = ?', [id]) })
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* noop */ }
    console.error('Program create failed:', err)
    res.status(500).json({ error: 'Failed to create program' })
  }
})

router.post('/:id/start', authRequired, (req, res) => {
  const program = getOne('SELECT id FROM programs WHERE id = ?', [req.params.id])
  if (!program) return res.status(404).json({ error: 'Program not found' })
  const now = nowIso()
  const existing = getOne(
    'SELECT id FROM program_enrollments WHERE program_id = ? AND user_id = ?',
    [req.params.id, req.user.id],
  )
  let enrollmentId
  if (existing) {
    enrollmentId = existing.id
    runQuery(
      `UPDATE program_enrollments SET status = 'active', started_at = ?, completed_at = NULL WHERE id = ?`,
      [now, enrollmentId],
    )
  } else {
    enrollmentId = nanoid()
    runQuery(
      `INSERT INTO program_enrollments (id, user_id, program_id, status, started_at)
       VALUES (?, ?, ?, 'active', ?)`,
      [enrollmentId, req.user.id, req.params.id, now],
    )
  }
  const phaseExisting = getOne(
    'SELECT id FROM user_program_phase WHERE program_id = ? AND user_id = ?',
    [req.params.id, req.user.id],
  )
  if (phaseExisting) {
    runQuery(
      'UPDATE user_program_phase SET week_number = 1, started_at = ?, updated_at = ? WHERE id = ?',
      [now, now, phaseExisting.id],
    )
  } else {
    runQuery(
      `INSERT INTO user_program_phase (id, user_id, program_id, week_number, started_at, updated_at)
       VALUES (?, ?, ?, 1, ?, ?)`,
      [nanoid(), req.user.id, req.params.id, now, now],
    )
  }
  res.json({ enrollment_id: enrollmentId, week_number: 1 })
})

router.get('/:id/results', authRequired, (req, res) => {
  // Per-exercise progression rate average across all enrolled users for this program
  const program = getOne('SELECT * FROM programs WHERE id = ?', [req.params.id])
  if (!program) return res.status(404).json({ error: 'Program not found' })

  const rows = getAll(
    `SELECT uep.exercise_id, e.name AS exercise_name, e.primary_muscle,
            AVG(uep.progression_rate) AS avg_progression_rate,
            AVG(uep.estimated_1rm) AS avg_estimated_1rm,
            COUNT(DISTINCT uep.user_id) AS n_users
       FROM program_enrollments pe
       JOIN user_exercise_profile uep ON uep.user_id = pe.user_id
       LEFT JOIN exercises e ON e.id = uep.exercise_id
      WHERE pe.program_id = ?
      GROUP BY uep.exercise_id
      HAVING n_users >= 3
      ORDER BY avg_progression_rate DESC`,
    [req.params.id],
  )
  const enrollCount = getOne(
    'SELECT COUNT(*) AS n FROM program_enrollments WHERE program_id = ?',
    [req.params.id],
  ).n
  const completion = getOne(
    `SELECT COUNT(*) AS n FROM program_enrollments WHERE program_id = ? AND status = 'completed'`,
    [req.params.id],
  ).n
  res.json({
    program_id: req.params.id,
    enrollments: enrollCount,
    completions: completion,
    completion_rate: enrollCount > 0 ? completion / enrollCount : 0,
    exercise_results: rows,
  })
})

module.exports = router
