const express = require('express')
const bcrypt = require('bcryptjs')
const { db, runQuery, getOne } = require('../db')
const { authRequired } = require('../auth')
const {
  safeNum, safeInt, safeStr, safeEnum, safeBool, ageRangeFromDob,
} = require('../util')

const router = express.Router()

const GENDERS = ['woman', 'man', 'non_binary', 'prefer_not_to_say']
const AGE_RANGES = ['under_18', '18_24', '25_34', '35_44', '45_54', '55_64', '65_plus']
const EXPERIENCE = ['beginner', 'intermediate', 'advanced']
const GOALS = ['strength', 'hypertrophy', 'fat_loss', 'general_fitness', 'sport_performance']
const SPLITS = ['Upper/Lower', 'Push/Pull/Legs', 'Chest/Back/Legs', 'Full Body', 'Bro Split', 'Custom']
const GYMS = ['commercial', 'home', 'outdoor']
const ENHANCEMENT = ['natural', 'enhanced', 'previously_enhanced', 'prefer_not_to_say']
const STRESS = ['low', 'moderate', 'high']
const NUTRITION = ['bulk', 'cut', 'maintenance']
const PROTEIN = ['consistent', 'variable']
const CREATINE = ['yes', 'no', 'occasional']
const UNITS = ['kg', 'lbs']
const SPORTS = ['running', 'cycling', 'swimming', 'team_sport', 'none']
const SPORT_VOLUME = ['low', 'moderate', 'high']

const MANDATORY_FIELDS = [
  'goal', 'gender', 'date_of_birth', 'training_age_years', 'enhancement_status',
  'preferred_units', 'research_opt_in',
]

const FIELD_VALIDATORS = {
  bio: v => safeStr(v, 500) ?? '',
  is_private: v => safeBool(v),
  onboarded: v => safeBool(v),
  experience_level: v => safeEnum(v, EXPERIENCE),
  goal: v => safeEnum(v, GOALS),
  split_type: v => safeEnum(v, SPLITS),
  split_days_json: v => {
    if (v === null || v === undefined) return null
    if (Array.isArray(v)) return JSON.stringify(v.map(String).filter(Boolean))
    if (typeof v === 'string') {
      try { const arr = JSON.parse(v); return Array.isArray(arr) ? JSON.stringify(arr.map(String).filter(Boolean)) : null } catch { return null }
    }
    return null
  },
  training_age_years: v => safeNum(v, { min: 0, max: 60 }),
  gym_type: v => safeEnum(v, GYMS),
  gender: v => safeEnum(v, GENDERS),
  age_range: v => safeEnum(v, AGE_RANGES),
  date_of_birth: v => safeStr(v, 32),
  country_region: v => safeStr(v, 80),
  enhancement_status: v => safeEnum(v, ENHANCEMENT),
  height_cm: v => safeNum(v, { min: 80, max: 260 }),
  bodyweight_kg: v => safeNum(v, { min: 25, max: 350 }),
  arm_cm: v => safeNum(v, { min: 15, max: 80 }),
  chest_cm: v => safeNum(v, { min: 40, max: 200 }),
  waist_cm: v => safeNum(v, { min: 40, max: 200 }),
  thigh_cm: v => safeNum(v, { min: 20, max: 120 }),
  calf_cm: v => safeNum(v, { min: 15, max: 80 }),
  sleep_hours: v => safeNum(v, { min: 0, max: 16 }),
  stress_level: v => safeEnum(v, STRESS),
  nutrition_phase: v => safeEnum(v, NUTRITION),
  protein_consistency: v => safeEnum(v, PROTEIN),
  creatine_use: v => safeEnum(v, CREATINE),
  injury_limitations: v => safeStr(v, 1000),
  preferred_units: v => safeEnum(v, UNITS),
  research_opt_in: v => safeBool(v),
  sport_primary: v => safeEnum(v, SPORTS),
  sport_volume_per_week: v => safeEnum(v, SPORT_VOLUME),
  race_distance: v => safeStr(v, 40),
}

function patchUser(req, res) {
  const updates = req.body || {}
  const cols = []
  const vals = []
  const unknown = []
  for (const [key, raw] of Object.entries(updates)) {
    if (!Object.prototype.hasOwnProperty.call(FIELD_VALIDATORS, key)) {
      unknown.push(key)
      continue
    }
    const cleaned = FIELD_VALIDATORS[key](raw)
    if (cleaned === null && raw !== null && raw !== '') {
      return res.status(400).json({ error: `Invalid value for ${key}` })
    }
    cols.push(`${key} = ?`)
    vals.push(cleaned)
  }
  if (unknown.length) return res.status(400).json({ error: `Unknown field(s): ${unknown.join(', ')}` })

  if (Object.prototype.hasOwnProperty.call(updates, 'date_of_birth')) {
    const age = ageRangeFromDob(updates.date_of_birth)
    if (age) { cols.push('age_range = ?'); vals.push(age) }
  }

  if (cols.length === 0) return res.json({ user: getOne('SELECT * FROM users WHERE id = ?', [req.user.id]) })

  vals.push(req.user.id)
  runQuery(`UPDATE users SET ${cols.join(', ')} WHERE id = ?`, vals)

  const fresh = getOne('SELECT * FROM users WHERE id = ?', [req.user.id])
  const allMandatorySet = MANDATORY_FIELDS.every(f => fresh[f] !== null && fresh[f] !== undefined && fresh[f] !== '')
  if (allMandatorySet && !fresh.onboarded) {
    runQuery('UPDATE users SET onboarded = 1 WHERE id = ?', [req.user.id])
    fresh.onboarded = 1
  }
  delete fresh.password_hash
  res.json({ user: fresh })
}

router.patch('/', authRequired, patchUser)

router.post('/advanced', authRequired, (req, res) => {
  const allowedAdvanced = new Set([
    'sleep_hours', 'stress_level', 'nutrition_phase', 'protein_consistency', 'creatine_use',
    'injury_limitations', 'country_region', 'gym_type',
    'sport_primary', 'sport_volume_per_week', 'race_distance',
  ])
  const filtered = {}
  for (const [k, v] of Object.entries(req.body || {})) {
    if (allowedAdvanced.has(k)) filtered[k] = v
  }
  req.body = filtered
  return patchUser(req, res)
})

router.delete('/', authRequired, async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!password) return res.status(400).json({ error: 'Password confirmation required' })

  const user = getOne('SELECT id, password_hash FROM users WHERE id = ?', [req.user.id])
  if (!user) return res.status(404).json({ error: 'User not found' })

  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(401).json({ error: 'Incorrect password' })

  db.exec('BEGIN')
  try {
    runQuery('DELETE FROM users WHERE id = ?', [req.user.id])
    db.exec('COMMIT')
    res.json({ ok: true })
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* noop */ }
    console.error('Account delete failed:', err)
    res.status(500).json({ error: 'Failed to delete account' })
  }
})

module.exports = router
