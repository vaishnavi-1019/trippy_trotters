import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import pg from 'pg'
import crypto from 'node:crypto'

const { Pool } = pg
const app = express()
const env = globalThis.process?.env || {}
const port = env.PORT || 3001
const pool = env.DATABASE_URL ? new Pool({ connectionString: env.DATABASE_URL }) : null
app.use(cors())
app.use(express.json())

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`
const verifyPassword = (password, storedHash) => {
  const [salt, key] = storedHash.split(':')
  return salt && key && crypto.timingSafeEqual(Buffer.from(key, 'hex'), crypto.scryptSync(password, salt, 64))
}

const demo = {
  cities: [
    { id: 1, name: 'Lisbon', country: 'Portugal', cost_index: 145, image_url: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900', description: 'Golden light, tiled streets, and Atlantic air.' },
    { id: 2, name: 'Kyoto', country: 'Japan', cost_index: 180, image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900', description: 'Quiet lanes, tea houses, and ancient gardens.' },
    { id: 3, name: 'Mexico City', country: 'Mexico', cost_index: 95, image_url: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=900', description: 'A vibrant rhythm of art, food, and neighborhoods.' },
  ],
  trips: [{ id: 1, name: 'Summer in Italy', start_date: 'Jun 12', end_date: 'Jun 24, 2025', stops: [{ city: 'Rome', country: 'Italy', date: 'Jun 12 – 15', image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800' }, { city: 'Florence', country: 'Italy', date: 'Jun 15 – 19', image_url: 'https://images.unsplash.com/photo-1543429258-8a5e5a7a0f5e?w=800' }, { city: 'Amalfi Coast', country: 'Italy', date: 'Jun 19 – 24', image_url: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?w=800' }] }], expenses: []
}
app.get('/api/health', (_req, res) => res.json({ ok: true, database: Boolean(pool) }))
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email, and a password of at least 6 characters are required.' })
  if (!pool) return res.status(201).json({ user: { id: `demo-${Date.now()}`, name, email } })
  try {
    const result = await pool.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, profile_photo, country, city', [name, email.toLowerCase(), hashPassword(password)])
    return res.status(201).json({ user: result.rows[0] })
  } catch (error) { return res.status(error.code === '23505' ? 409 : 500).json({ error: error.code === '23505' ? 'That email is already registered.' : 'Unable to create your account.' }) }
})
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' })
  if (!pool) return res.json({ user: { id: 'demo-user', name: email.split('@')[0], email } })
  try {
    const result = await pool.query('SELECT id, name, email, profile_photo, country, city, password_hash FROM users WHERE email = $1', [email.toLowerCase()])
    if (!result.rows[0] || !verifyPassword(password, result.rows[0].password_hash)) return res.status(401).json({ error: 'Email or password is incorrect.' })
    const { password_hash: _passwordHash, ...user } = result.rows[0]
    return res.json({ user })
  } catch (_error) { return res.status(500).json({ error: 'Unable to sign you in right now.' }) }
})
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body
  if (!email) return res.status(400).json({ error: 'Email is required.' })
  if (pool) await pool.query('INSERT INTO password_resets (user_id, token, expires_at) SELECT id, $1, now() + interval \'1 hour\' FROM users WHERE email = $2', [crypto.randomBytes(32).toString('hex'), email.toLowerCase()])
  return res.json({ message: 'If an account exists, password reset instructions are on their way.' })
})
app.get('/api/dashboard', async (_req, res) => {
  if (!pool) return res.json(demo)
  try {
    const cities = await pool.query('SELECT * FROM cities ORDER BY popularity DESC NULLS LAST LIMIT 12')
    const trips = await pool.query('SELECT * FROM trips WHERE user_id = 1 ORDER BY start_date DESC')
    const expenses = await pool.query('SELECT * FROM expenses WHERE trip_id = $1', [trips.rows[0]?.id || 0])
    return res.json({ cities: cities.rows, trips: trips.rows, expenses: expenses.rows })
  } catch (error) { return res.status(503).json({ ...demo, databaseError: error.message }) }
})
app.post('/api/trips', async (req, res) => {
  if (!pool) return res.status(201).json({ ...req.body, id: Date.now() })
  const { name, description, start_date, end_date, user_id = 1 } = req.body
  const result = await pool.query('INSERT INTO trips (user_id, name, description, start_date, end_date, status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [user_id, name, description, start_date, end_date, 'planning'])
  res.status(201).json(result.rows[0])
})
app.listen(port, () => console.log(`Roamly API listening on http://localhost:${port}`))