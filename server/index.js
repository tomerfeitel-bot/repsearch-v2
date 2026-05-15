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

const PORT = process.env.PORT || 3002
app.listen(PORT, () => console.log(`RepSearch v2 server running on port ${PORT}`))
