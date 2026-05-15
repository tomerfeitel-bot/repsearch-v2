const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true }))

const PORT = process.env.PORT || 3002
app.listen(PORT, () => console.log(`RepSearch v2 server running on port ${PORT}`))
