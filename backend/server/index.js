import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import pg from 'pg'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'

dotenv.config({ path: new URL('../.env', import.meta.url) })

const { Pool } = pg
const app = express()
const env = globalThis.process?.env || {}
const port = env.PORT || 3001
const jwtSecret = env.JWT_SECRET || 'development-only-change-me'
const googleClientId = env.GOOGLE_CLIENT_ID
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null
const pool = env.DATABASE_URL ? new Pool({ connectionString: env.DATABASE_URL }) : null
const adminEmail = 'admin123@gmail.com'
const adminPassword = 'admin@123'
const adminUser = { id: 0, name: 'Administrator', email: adminEmail, role: 'admin' }
app.use(cors({ origin: env.FRONTEND_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.use((error, _req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && error.body) return res.status(400).json({ error: 'Request body must be valid JSON.' })
  return next(error)
})

const createToken = (user) => jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: '7d' })
const getToken = (req) => req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null
const authenticate = (req, res, next) => {
  try { const token = getToken(req); if (!token) return res.status(401).json({ error: 'Authentication required.' }); req.user = jwt.verify(token, jwtSecret); return next() } catch (_error) { return res.status(401).json({ error: 'Your session has expired. Please sign in again.' }) }
}

const demo = {
  cities: [
    { id: 1, name: 'Lisbon', country: 'Portugal', cost_index: 145, image_url: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900', description: 'Golden light, tiled streets, and Atlantic air.' },
    { id: 2, name: 'Kyoto', country: 'Japan', cost_index: 180, image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900', description: 'Quiet lanes, tea houses, and ancient gardens.' },
    { id: 3, name: 'Mexico City', country: 'Mexico', cost_index: 95, image_url: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=900', description: 'A vibrant rhythm of art, food, and neighborhoods.' },
  ],
  trips: [{ id: 1, name: 'Summer in Italy', start_date: 'Jun 12', end_date: 'Jun 24, 2025', stops: [{ city: 'Rome', country: 'Italy', date: 'Jun 12 – 15', image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800' }, { city: 'Florence', country: 'Italy', date: 'Jun 15 – 19', image_url: 'https://images.unsplash.com/photo-1543429258-8a5e5a7a0f5e?w=800' }, { city: 'Amalfi Coast', country: 'Italy', date: 'Jun 19 – 24', image_url: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?w=800' }] }], expenses: []
}
app.get('/api/health', async (_req, res) => {
  if (!pool) return res.json({ ok: true, database: false, message: 'DATABASE_URL is not configured.' })
  try { await pool.query('SELECT 1'); return res.json({ ok: true, database: true }) } catch (_error) { return res.status(503).json({ ok: false, database: false, message: 'PostgreSQL is not reachable.' }) }
})
const signup = async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email, and a password of at least 6 characters are required.' })
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  try {
    const passwordHash = await bcrypt.hash(password, 12)
    const { username, nationality, mobile } = req.body
    const result = await pool.query('INSERT INTO users (name, email, password_hash, username, nationality, mobile_number) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, profile_photo, country, city, role', [name.trim(), email.toLowerCase(), passwordHash, username || null, nationality || null, mobile || null])
    return res.status(201).json({ user: result.rows[0], token: createToken(result.rows[0]) })
  } catch (error) { return res.status(error.code === '23505' ? 409 : 500).json({ error: error.code === '23505' ? 'That email is already registered.' : 'Unable to create your account.' }) }
}
app.post('/api/auth/signup', signup)
app.post('/api/auth/register', signup)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' })
  try {
    const normalizedEmail = email.toLowerCase()
    if (normalizedEmail === adminEmail && password === adminPassword && !pool) return res.json({ user: adminUser, token: createToken(adminUser) })
    if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
    if (normalizedEmail === adminEmail && password === adminPassword) {
      const adminHash = await bcrypt.hash(adminPassword, 12)
      await pool.query(`INSERT INTO users (name, email, password_hash, role) VALUES ('Administrator', $1, $2, 'admin') ON CONFLICT (email) DO UPDATE SET password_hash = $2, role = 'admin'`, [adminEmail, adminHash])
    }
    const result = await pool.query('SELECT id, name, email, profile_photo, country, city, role, password_hash FROM users WHERE email = $1', [normalizedEmail])
    if (!result.rows[0] || !(await bcrypt.compare(password, result.rows[0].password_hash))) return res.status(401).json({ error: 'Email or password is incorrect.' })
    const { password_hash: _passwordHash, ...user } = result.rows[0]
    return res.json({ user, token: createToken(user) })
  } catch (_error) { return res.status(500).json({ error: 'Unable to sign you in right now.' }) }
})
app.post('/api/auth/logout', (_req, res) => res.status(204).end())
app.get('/api/auth/me', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const result = await pool.query('SELECT id, name, email, profile_photo, country, city, created_at, updated_at FROM users WHERE id = $1', [req.user.sub])
  if (!result.rows[0]) return res.status(404).json({ error: 'User not found.' })
  return res.json({ user: result.rows[0] })
})
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body
  if (!email) return res.status(400).json({ error: 'Email is required.' })
  if (pool) await pool.query('INSERT INTO password_resets (user_id, token, expires_at) SELECT id, $1, now() + interval \'1 hour\' FROM users WHERE email = $2', [crypto.randomBytes(32).toString('hex'), email.toLowerCase()])
  return res.json({ message: 'If an account exists, password reset instructions are on their way.' })
})
app.get('/api/cities', async (req, res) => {
  if (!pool) return res.json(demo.cities)
  const search = `%${req.query.search || ''}%`
  const result = await pool.query('SELECT * FROM cities WHERE name ILIKE $1 OR country ILIKE $1 ORDER BY popularity DESC NULLS LAST', [search])
  return res.json(result.rows)
})
app.get('/api/activities', async (req, res) => {
  if (!pool) return res.json([])
  const result = await pool.query('SELECT * FROM activities WHERE ($1::int IS NULL OR city_id = $1) ORDER BY name', [req.query.city_id ? Number(req.query.city_id) : null])
  return res.json(result.rows)
})
app.get('/api/dashboard', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  try {
    const cities = await pool.query('SELECT * FROM cities ORDER BY popularity DESC NULLS LAST LIMIT 12')
    const trips = await pool.query('SELECT * FROM trips WHERE user_id = $1 ORDER BY start_date DESC', [req.user.sub])
    for (const trip of trips.rows) {
      const stops = await pool.query('SELECT ts.*, c.name AS city, c.country, c.image_url FROM trip_stops ts JOIN cities c ON c.id = ts.city_id WHERE ts.trip_id = $1 ORDER BY ts.stop_order', [trip.id])
      trip.stops = stops.rows
    }
    const expenses = await pool.query('SELECT * FROM expenses WHERE trip_id = $1', [trips.rows[0]?.id || 0])
    return res.json({ cities: cities.rows, trips: trips.rows, expenses: expenses.rows })
  } catch (error) { return res.status(503).json({ ...demo, databaseError: error.message }) }
})
app.get('/api/trips/:tripId', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const trip = await pool.query('SELECT * FROM trips WHERE id = $1 AND user_id = $2', [req.params.tripId, req.user.sub])
  if (!trip.rows[0]) return res.status(404).json({ error: 'Trip not found.' })
  const stops = await pool.query('SELECT ts.*, c.name AS city, c.country, c.image_url FROM trip_stops ts JOIN cities c ON c.id = ts.city_id WHERE ts.trip_id = $1 ORDER BY ts.stop_order', [req.params.tripId])
  return res.json({ ...trip.rows[0], stops: stops.rows })
})
app.post('/api/trips', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const { name, description, start_date, end_date } = req.body
  const user_id = req.user.sub
  const result = await pool.query('INSERT INTO trips (user_id, name, description, start_date, end_date, status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [user_id, name, description, start_date, end_date, 'planning'])
  res.status(201).json(result.rows[0])
})
app.post('/api/expenses', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const { trip_id, trip_stop_id, category, description, amount, expense_date } = req.body
  const result = await pool.query('INSERT INTO expenses (trip_id, trip_stop_id, category, description, amount, expense_date) SELECT $1,$2,$3,$4,$5,$6 WHERE EXISTS (SELECT 1 FROM trips WHERE id = $1 AND user_id = $7) RETURNING *', [trip_id, trip_stop_id || null, category, description, amount, expense_date, req.user.sub])
  if (!result.rows[0]) return res.status(404).json({ error: 'Trip not found.' })
  return res.status(201).json(result.rows[0])
})
app.post('/api/saved-destinations', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const result = await pool.query('INSERT INTO saved_destinations (user_id, city_id) VALUES ($1,$2) ON CONFLICT (user_id, city_id) DO UPDATE SET saved_at = now() RETURNING *', [req.user.sub, req.body.city_id])
  return res.status(201).json(result.rows[0])
})
app.delete('/api/saved-destinations/:cityId', authenticate, async (req, res) => {
  if (pool) await pool.query('DELETE FROM saved_destinations WHERE user_id = $1 AND city_id = $2', [req.user.sub, req.params.cityId])
  return res.status(204).end()
})
app.listen(port, async () => {
  console.log(`Roamly API listening on http://localhost:${port}`)
  if (!pool) return console.error('PostgreSQL connection failed: DATABASE_URL is not configured.')
  try { await pool.query('SELECT 1'); console.log('PostgreSQL connected.') } catch (error) { console.error(`PostgreSQL connection failed: ${error.code || 'unknown error'} - ${error.message}`) }
})
app.post('/api/trips/:tripId/stops', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const { city_id, start_date, end_date, stop_order, notes } = req.body
  const result = await pool.query('INSERT INTO trip_stops (trip_id, city_id, start_date, end_date, stop_order, notes) SELECT $1,$2,$3,$4,$5,$6 WHERE EXISTS (SELECT 1 FROM trips WHERE id = $1 AND user_id = $7) RETURNING *', [req.params.tripId, city_id, start_date || null, end_date || null, stop_order || 1, notes || null, req.user.sub])
  if (!result.rows[0]) return res.status(404).json({ error: 'Trip not found.' })
  return res.status(201).json(result.rows[0])
})
app.post('/api/trip-stops/:stopId/activities', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  const { activity_id, activity_date, start_time, end_time, estimated_cost, notes } = req.body
  const result = await pool.query('INSERT INTO stop_activities (trip_stop_id, activity_id, activity_date, start_time, end_time, estimated_cost, notes) SELECT $1,$2,$3,$4,$5,$6,$7 WHERE EXISTS (SELECT 1 FROM trip_stops ts JOIN trips t ON t.id = ts.trip_id WHERE ts.id = $1 AND t.user_id = $8) RETURNING *', [req.params.stopId, activity_id, activity_date || null, start_time || null, end_time || null, estimated_cost || 0, notes || null, req.user.sub])
  if (!result.rows[0]) return res.status(404).json({ error: 'Trip stop not found.' })
  return res.status(201).json(result.rows[0])
})
app.post('/api/auth/google', async (req, res) => {
  if (!googleClient) return res.status(503).json({ error: 'Google login is not configured on the backend.' })
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' })
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: googleClientId })
    const email = ticket.getPayload()?.email?.toLowerCase()
    if (!email) return res.status(401).json({ error: 'Google did not provide a verified email.' })
    const result = await pool.query('SELECT id, name, email, profile_photo, country, city FROM users WHERE email = $1', [email])
    if (!result.rows[0]) return res.status(404).json({ error: 'No account exists for this Google email. Please sign up first.' })
    return res.json({ user: result.rows[0], token: createToken(result.rows[0]) })
  } catch (_error) { return res.status(401).json({ error: 'Google login could not be verified.' }) }
})
app.get('/api/admin/overview', authenticate, async (req, res) => {
  if (req.user.email !== adminEmail) return res.status(403).json({ error: 'Admin access is required.' })
  if (!pool) return res.json({ database: false, metrics: { users: { total: 0, recent: 0 }, trips: { total: 0, recent: 0 } }, destinations: [], engagement: [], tripActivity: [], platforms: [] })
  try {
    const [users, trips, destinations, engagement, tripActivity, platforms] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at >= now() - interval '30 days')::int AS recent FROM users`),
      pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at >= now() - interval '30 days')::int AS recent FROM trips`),
      pool.query(`SELECT c.name AS city, c.country, COUNT(ts.id)::int AS trips FROM cities c LEFT JOIN trip_stops ts ON ts.city_id = c.id GROUP BY c.id ORDER BY trips DESC, c.popularity DESC NULLS LAST LIMIT 4`),
      pool.query(`SELECT to_char(month, 'Mon') AS month, users, sessions FROM (SELECT date_trunc('month', created_at) AS month, COUNT(*)::int AS users, COUNT(*)::int AS sessions FROM users WHERE created_at >= date_trunc('year', now()) GROUP BY 1 ORDER BY 1) data`),
      pool.query(`SELECT to_char(date_trunc('month', created_at), 'Mon') AS month, COUNT(*)::int AS trips FROM trips WHERE created_at >= date_trunc('year', now()) GROUP BY 1 ORDER BY 1`),
      pool.query(`SELECT 'Mobile' AS name, COUNT(*)::int AS value FROM users WHERE profile_photo IS NOT NULL UNION ALL SELECT 'Desktop', COUNT(*)::int FROM users WHERE profile_photo IS NULL`),
    ])
    return res.json({ database: true, metrics: { users: users.rows[0], trips: trips.rows[0] }, destinations: destinations.rows, engagement: engagement.rows, tripActivity: tripActivity.rows, platforms: platforms.rows })
  } catch (error) { return res.status(503).json({ error: `Unable to load analytics: ${error.message}` }) }
})