import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { MongoClient } from 'mongodb'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT ?? 4000)
const mongoUri = process.env.MONGODB_URI
const client = mongoUri && new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 })
const messages = client && client.db().collection('messages')
const frontendDist = fileURLToPath(new URL('../frontend/dist/', import.meta.url))

app.disable('x-powered-by')

app.post(
  '/api/contact',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many messages. Please try again in a few minutes.' },
  }),
  express.json({ limit: '24kb' }),
  async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : ''

    if (!name || name.length > 100 || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 3000) {
      return res.status(400).json({ error: 'Please provide a name, valid email address, and message.' })
    }

    if (!messages) {
      return res.status(503).json({ error: 'The contact form is temporarily unavailable.' })
    }

    try {
      await messages.insertOne({ name, email, message, createdAt: new Date() })
      return res.status(201).json({ sent: true })
    } catch (error) {
      console.error('Contact message could not be saved:', error.name)
      return res.status(503).json({ error: 'Could not save your message. Please try again later.' })
    }
  },
)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' })
})

app.use(express.static(frontendDist))

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Your message is too large.' })
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Send your message as valid JSON.' })
  }
  console.error('Request failed:', error.name)
  return res.status(500).json({ error: 'Something went wrong. Please try again later.' })
})

const server = app.listen(port, () => console.log(`Portfolio server: http://localhost:${server.address().port}`))

function shutdown() {
  server.close(() => client?.close())
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
