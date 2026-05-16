const express = require('express')
const cors = require('cors')
const cron = require('node-cron')
const { getOne } = require('./db')
const { runWeeklyBatch } = require('./batch')
const { runFindingsBatch } = require('./findingsBatch')

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  const exCount = getOne('SELECT COUNT(*) as n FROM exercises').n
  res.json({ ok: true, exercises: exCount })
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/profile', require('./routes/profile'))
app.use('/api/workouts', require('./routes/workouts'))
app.use('/api/active-workout', require('./routes/activeWorkout'))
app.use('/api/prs', require('./routes/prs'))
app.use('/api/daily-log', require('./routes/dailyLog'))
app.use('/api/body-metrics', require('./routes/bodyMetrics'))
app.use('/api/activity-log', require('./routes/activityLog'))
app.use('/api/custom-exercises', require('./routes/customExercises'))
app.use('/api/templates', require('./routes/templates'))
app.use('/api/programs', require('./routes/programs'))
app.use('/api/social', require('./routes/social'))
app.use('/api/reactions', require('./routes/reactions'))
app.use('/api/comments', require('./routes/comments'))
app.use('/api/feed', require('./routes/feed'))
app.use('/api/public', require('./routes/public'))
app.use('/api/research', require('./routes/research'))

// Weekly batch: Mondays at 03:00 server time
cron.schedule('0 3 * * 1', () => {
  console.log('[cron] Running weekly batch...')
  runWeeklyBatch()
  runFindingsBatch()
})

const PORT = process.env.PORT || 3002
app.listen(PORT, () => console.log(`RepSearch v2 server running on port ${PORT}`))
