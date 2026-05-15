const express = require('express')
const cors = require('cors')
const { getOne } = require('./db')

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
app.use('/api/feed', require('./routes/feed'))
app.use('/api/public', require('./routes/public'))

const PORT = process.env.PORT || 3002
app.listen(PORT, () => console.log(`RepSearch v2 server running on port ${PORT}`))
