const express = require('express')
const { db, getAll } = require('../db')
const { authRequired } = require('../auth')
const { runQuery } = require('../research/queryEngine')
const { runWeeklyBatch } = require('../batch')
const { runFindingsBatch } = require('../findingsBatch')

const router = express.Router()

router.post('/query', authRequired, (req, res) => {
  const result = runQuery(db, {
    filters: req.body?.filters,
    groupBy: req.body?.groupBy,
    measure: req.body?.measure,
    exerciseId: req.body?.exerciseId,
    muscle: req.body?.muscle,
    minCohort: req.body?.minCohort,
  })
  if (result.error) return res.status(400).json({ error: result.error, detail: result.detail })
  res.json({ ...result, query: req.body })
})

router.post('/compare-cohorts', authRequired, (req, res) => {
  const { cohortA, cohortB, groupBy, measure, exerciseId, muscle, minCohort } = req.body || {}
  if (!cohortA || !cohortB) return res.status(400).json({ error: 'cohortA and cohortB required' })
  const a = runQuery(db, { filters: cohortA.filters || [], groupBy, measure, exerciseId, muscle, minCohort })
  const b = runQuery(db, { filters: cohortB.filters || [], groupBy, measure, exerciseId, muscle, minCohort })
  if (a.error) return res.status(400).json({ error: `cohortA: ${a.error}`, detail: a.detail })
  if (b.error) return res.status(400).json({ error: `cohortB: ${b.error}`, detail: b.detail })
  res.json({
    cohortA: { label: cohortA.label || 'A', ...a },
    cohortB: { label: cohortB.label || 'B', ...b },
    query: req.body,
  })
})

const FEATURED_QUESTIONS = [
  {
    id: 'split_progression',
    title: 'Which split builds the most muscle?',
    subtitle: 'Average progression rate by split type',
    type: 'query',
    query: { groupBy: 'split_type', measure: 'progression_rate', minCohort: 10 },
  },
  {
    id: 'sleep_strength',
    title: 'Does sleep affect strength?',
    subtitle: 'Bench progression by sleep quality',
    type: 'query',
    query: { groupBy: 'sleep_quality_quartile', measure: 'progression_rate', exerciseId: 'bench_barbell', minCohort: 10 },
  },
  {
    id: 'running_lifting',
    title: 'How does running affect lifting?',
    subtitle: 'Squat progression: runners vs non-runners',
    type: 'compare',
    query: {
      cohortA: { label: 'Runners', filters: [{ field: 'users.sport_primary', op: '=', value: 'running' }] },
      cohortB: { label: 'Non-runners', filters: [{ field: 'users.sport_primary', op: 'IS NULL' }] },
      groupBy: 'frequency_bucket', measure: 'progression_rate', exerciseId: 'squat_barbell', minCohort: 10,
    },
  },
  {
    id: 'hypertrophy_freq',
    title: 'Best frequency for hypertrophy',
    subtitle: 'Bench progression for hypertrophy-focused lifters',
    type: 'query',
    query: { filters: [{ field: 'users.goal', op: '=', value: 'hypertrophy' }], groupBy: 'frequency_bucket', measure: 'progression_rate', exerciseId: 'bench_barbell', minCohort: 10 },
  },
  {
    id: 'failure_matter',
    title: 'Does training to failure matter?',
    subtitle: 'Progression by RIR logging discipline',
    type: 'query',
    query: { groupBy: 'rir_use', measure: 'progression_rate', minCohort: 10 },
  },
  {
    id: 'machine_vs_free',
    title: 'Machine vs free weight progression',
    subtitle: 'Progression rate by equipment type',
    type: 'query',
    query: { groupBy: 'equipment_type', measure: 'progression_rate', minCohort: 10 },
  },
  {
    id: 'bilateral_glutes',
    title: 'Bilateral vs unilateral for glutes',
    subtitle: 'Glute progression: two legs vs one',
    type: 'query',
    query: { groupBy: 'bilateral', measure: 'progression_rate', muscle: 'Glutes', minCohort: 10 },
  },
  {
    id: 'natural_vs_enhanced',
    title: 'Natural vs enhanced progression rates',
    subtitle: 'How much faster do enhanced lifters progress?',
    type: 'query',
    query: { groupBy: 'enhancement_status', measure: 'progression_rate', minCohort: 10 },
  },
]

router.get('/featured-questions', authRequired, (_req, res) => {
  res.json({ questions: FEATURED_QUESTIONS })
})

router.get('/findings', authRequired, (_req, res) => {
  const rows = getAll('SELECT * FROM findings ORDER BY discovered_at DESC LIMIT 20')
  res.json({ findings: rows.map(r => ({ ...r, query_json: tryParse(r.query_json) })) })
})

function tryParse(json) { try { return JSON.parse(json) } catch { return null } }

router.post('/run-batch', authRequired, (_req, res) => {
  const summary = runWeeklyBatch()
  const findings = runFindingsBatch()
  res.json({ ok: true, batch: summary, findings })
})

module.exports = router
