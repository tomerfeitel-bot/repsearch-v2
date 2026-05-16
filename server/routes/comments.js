const express = require('express')
const { runQuery, getAll, getOne } = require('../db')
const { authRequired } = require('../auth')
const { nanoid, nowIso, safeStr } = require('../util')

const router = express.Router()

router.post('/', authRequired, (req, res) => {
  const workoutId = safeStr(req.body?.workout_id, 32)
  const body = safeStr(req.body?.body, 1000)
  if (!workoutId || !body) return res.status(400).json({ error: 'workout_id + body required' })

  const workout = getOne('SELECT id FROM workouts WHERE id = ?', [workoutId])
  if (!workout) return res.status(404).json({ error: 'Workout not found' })

  const id = nanoid()
  runQuery(
    'INSERT INTO comments (id, workout_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, workoutId, req.user.id, body, nowIso()],
  )
  res.json({ comment: { id, workout_id: workoutId, user_id: req.user.id, body, created_at: nowIso() } })
})

router.delete('/:id', authRequired, (req, res) => {
  const row = getOne('SELECT user_id FROM comments WHERE id = ?', [req.params.id])
  if (!row) return res.status(404).json({ error: 'Comment not found' })
  if (row.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })
  runQuery('DELETE FROM comments WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

module.exports = router
