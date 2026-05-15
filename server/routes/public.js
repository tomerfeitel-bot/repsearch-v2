const express = require('express')
const { getOne, getAll } = require('../db')
const { authOptional } = require('../auth')

const router = express.Router()

const PUBLIC_USER_COLUMNS = [
  'id', 'username', 'bio', 'created_at', 'is_private',
  'experience_level', 'goal', 'split_type', 'training_age_years',
  'gender', 'age_range', 'enhancement_status',
  'sport_primary',
].join(', ')

router.get('/users/:username', authOptional, (req, res) => {
  const user = getOne(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE username = ?`,
    [req.params.username],
  )
  if (!user) return res.status(404).json({ error: 'User not found' })

  const isSelf = req.user && req.user.id === user.id
  const followsThem = req.user
    ? !!getOne('SELECT 1 AS x FROM follows WHERE follower_id = ? AND following_id = ?', [req.user.id, user.id])
    : false

  if (user.is_private && !isSelf && !followsThem) {
    return res.json({
      user: { id: user.id, username: user.username, is_private: 1 },
      private: true,
    })
  }

  const followerCount = getOne('SELECT COUNT(*) AS n FROM follows WHERE following_id = ?', [user.id]).n
  const followingCount = getOne('SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?', [user.id]).n
  const workoutCount = getOne('SELECT COUNT(*) AS n FROM workouts WHERE user_id = ?', [user.id]).n
  const prs = getAll(
    `SELECT p.*, e.name AS exercise_name FROM prs p
       LEFT JOIN exercises e ON e.id = p.exercise_id
      WHERE p.user_id = ? AND p.reps IN (1,3,5,8,10)
      ORDER BY p.weight_kg DESC LIMIT 8`,
    [user.id],
  )
  const recent = getAll(
    `SELECT id, date, duration_min, workout_day, visibility FROM workouts
      WHERE user_id = ? AND visibility = 'public'
      ORDER BY date DESC, created_at DESC LIMIT 5`,
    [user.id],
  )
  res.json({
    user,
    stats: { followers: followerCount, following: followingCount, workouts: workoutCount },
    top_prs: prs,
    recent_workouts: recent,
    viewer: { is_self: isSelf, follows_them: followsThem },
  })
})

router.get('/workouts/:id', authOptional, (req, res) => {
  const w = getOne('SELECT * FROM workouts WHERE id = ?', [req.params.id])
  if (!w) return res.status(404).json({ error: 'Workout not found' })
  const isSelf = req.user && req.user.id === w.user_id
  if (w.visibility !== 'public' && !isSelf) {
    if (w.visibility === 'followers' && req.user) {
      const f = getOne('SELECT 1 AS x FROM follows WHERE follower_id = ? AND following_id = ?', [req.user.id, w.user_id])
      if (!f) return res.status(403).json({ error: 'Forbidden' })
    } else {
      return res.status(403).json({ error: 'Forbidden' })
    }
  }
  const owner = getOne('SELECT id, username, bio FROM users WHERE id = ?', [w.user_id])
  const sets = getAll(
    'SELECT * FROM sets WHERE workout_id = ? ORDER BY session_position, set_number',
    [req.params.id],
  )
  const comments = getAll(
    `SELECT c.*, u.username FROM comments c JOIN users u ON u.id = c.user_id
      WHERE c.workout_id = ? ORDER BY c.created_at ASC`,
    [req.params.id],
  )
  const reactionRows = getAll(
    `SELECT r.reaction, COUNT(*) AS n FROM reactions r WHERE r.workout_id = ?
      GROUP BY r.reaction`,
    [req.params.id],
  )
  const reactions = reactionRows.reduce((acc, r) => { acc[r.reaction] = r.n; return acc }, {})

  // If viewer is authed and has a PR for an exercise in this workout, surface it
  let viewerBest = {}
  if (req.user) {
    const exerciseIds = [...new Set(sets.map(s => s.exercise_id))]
    if (exerciseIds.length) {
      const placeholders = exerciseIds.map(() => '?').join(',')
      const bestRows = getAll(
        `SELECT exercise_id, MAX(weight_kg) AS best_kg, reps AS best_reps FROM prs
          WHERE user_id = ? AND exercise_id IN (${placeholders})
          GROUP BY exercise_id`,
        [req.user.id, ...exerciseIds],
      )
      viewerBest = bestRows.reduce((acc, r) => { acc[r.exercise_id] = r; return acc }, {})
    }
  }

  res.json({ workout: w, owner, sets, comments, reactions, viewer_best: viewerBest })
})

module.exports = router
