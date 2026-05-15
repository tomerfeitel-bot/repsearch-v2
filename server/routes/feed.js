const express = require('express')
const { getAll, getOne } = require('../db')
const { authRequired } = require('../auth')
const { safeEnum } = require('../util')

const router = express.Router()

const SCOPES = ['following', 'global']
const TYPES = ['all', 'workouts', 'prs', 'progression']

function followingIds(userId) {
  const rows = getAll('SELECT following_id FROM follows WHERE follower_id = ?', [userId])
  return rows.map(r => r.following_id)
}

router.get('/', authRequired, (req, res) => {
  const scope = safeEnum(req.query.scope, SCOPES) ?? 'following'
  const type = safeEnum(req.query.type, TYPES) ?? 'all'
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 25, 1), 50)
  const offset = Math.max(parseInt(req.query.offset) || 0, 0)
  const userId = req.user.id

  const followIds = followingIds(userId)
  let scopeIds = []
  if (scope === 'following') {
    scopeIds = followIds.length ? followIds : []
  }
  // Global = everyone

  const items = []

  if (type === 'all' || type === 'workouts') {
    let wRows
    if (scope === 'following') {
      if (scopeIds.length) {
        const placeholders = scopeIds.map(() => '?').join(',')
        wRows = getAll(
          `SELECT w.*, u.username FROM workouts w JOIN users u ON u.id = w.user_id
            WHERE w.user_id IN (${placeholders}) AND w.visibility IN ('public', 'followers')
            ORDER BY w.created_at DESC LIMIT ?`,
          [...scopeIds, limit + offset],
        )
      } else {
        wRows = []
      }
    } else {
      wRows = getAll(
        `SELECT w.*, u.username FROM workouts w JOIN users u ON u.id = w.user_id
          WHERE w.visibility = 'public' AND w.user_id != ?
          ORDER BY w.created_at DESC LIMIT ?`,
        [userId, limit + offset],
      )
    }
    for (const w of wRows) {
      items.push({ type: 'workout', id: w.id, ts: w.created_at, user_id: w.user_id, username: w.username, payload: w })
    }
  }

  if (type === 'all' || type === 'prs') {
    let pRows
    if (scope === 'following') {
      if (scopeIds.length) {
        const placeholders = scopeIds.map(() => '?').join(',')
        pRows = getAll(
          `SELECT p.*, u.username, e.name AS exercise_name
             FROM prs p
             JOIN users u ON u.id = p.user_id
             LEFT JOIN exercises e ON e.id = p.exercise_id
            WHERE p.user_id IN (${placeholders})
            ORDER BY p.date DESC LIMIT ?`,
          [...scopeIds, limit + offset],
        )
      } else {
        pRows = []
      }
    } else {
      pRows = getAll(
        `SELECT p.*, u.username, e.name AS exercise_name
           FROM prs p
           JOIN users u ON u.id = p.user_id
           JOIN users uu ON uu.id = p.user_id AND uu.is_private = 0
           LEFT JOIN exercises e ON e.id = p.exercise_id
          WHERE p.user_id != ?
          ORDER BY p.date DESC LIMIT ?`,
        [userId, limit + offset],
      )
    }
    for (const p of pRows) {
      items.push({ type: 'pr', id: p.id, ts: p.date + 'T00:00:00Z', user_id: p.user_id, username: p.username, payload: p })
    }
  }

  if (type === 'all' || type === 'progression') {
    // Progression: synthesize from user_exercise_profile rows where the estimated_1rm
    // jumps >10% week-over-week, or phase advances. Compare against previous week per user/exercise.
    let scopeFilter = ''
    const params = []
    if (scope === 'following' && scopeIds.length) {
      scopeFilter = `AND a.user_id IN (${scopeIds.map(() => '?').join(',')})`
      params.push(...scopeIds)
    } else if (scope === 'following' && !scopeIds.length) {
      // No follows -> no progression items
    } else {
      scopeFilter = `AND a.user_id != ?`
      params.push(userId)
    }
    if (scope !== 'following' || scopeIds.length) {
      const progRows = getAll(
        `SELECT a.user_id, a.exercise_id, a.week, a.estimated_1rm AS curr_1rm, a.updated_at,
                e.name AS exercise_name, u.username,
                (SELECT b.estimated_1rm FROM user_exercise_profile b
                  WHERE b.user_id = a.user_id AND b.exercise_id = a.exercise_id AND b.week < a.week
                  ORDER BY b.week DESC LIMIT 1) AS prev_1rm
           FROM user_exercise_profile a
           JOIN users u ON u.id = a.user_id
           LEFT JOIN exercises e ON e.id = a.exercise_id
          WHERE a.estimated_1rm IS NOT NULL ${scopeFilter}
          ORDER BY a.updated_at DESC LIMIT 50`,
        params,
      )
      for (const r of progRows) {
        if (r.prev_1rm && r.curr_1rm && r.curr_1rm > r.prev_1rm * 1.10) {
          items.push({
            type: 'progression',
            id: `prog_${r.user_id}_${r.exercise_id}_${r.week}`,
            ts: r.updated_at,
            user_id: r.user_id, username: r.username,
            payload: { exercise_id: r.exercise_id, exercise_name: r.exercise_name,
                       prev_1rm: r.prev_1rm, curr_1rm: r.curr_1rm,
                       gain_pct: Math.round(((r.curr_1rm / r.prev_1rm) - 1) * 1000) / 10 },
          })
        }
      }
    }
  }

  items.sort((a, b) => (a.ts < b.ts ? 1 : -1))
  const paged = items.slice(offset, offset + limit)
  res.json({ items: paged, scope, type, limit, offset, has_more: items.length > offset + limit })
})

module.exports = router
