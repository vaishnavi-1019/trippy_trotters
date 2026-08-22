import { useEffect, useMemo, useState } from 'react'
import './App.css'

const apiRequest = async (path, options = {}) => {
  const response = await fetch(path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${localStorage.getItem('roamly_token') || ''}`, ...options.headers } })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The database request failed.')
  return result
}

function App() {
  const [authenticated, setAuthenticated] = useState(false)
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Recommended')
  const [filter, setFilter] = useState('All trips')
  const [data, setData] = useState({ trips: [], cities: [] })
  const [error, setError] = useState('')
  useEffect(() => { if (authenticated) apiRequest('/api/dashboard').then(setData).catch((requestError) => setError(requestError.message)) }, [authenticated])
  const databaseTrips = data.trips.map((trip) => ({ ...trip, name: trip.name, detail: trip.description || `${trip.start_date || ''} – ${trip.end_date || ''}`, image: trip.cover_photo || trip.stops?.[0]?.image_url, tag: trip.status || 'Planned' }))
  const filteredTrips = useMemo(() => {
    const matches = databaseTrips.filter((trip) => `${trip.name} ${trip.detail} ${trip.tag}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All trips' || trip.tag === filter))
    return sort === 'A–Z' ? [...matches].sort((a, b) => a.name.localeCompare(b.name)) : matches
  }, [databaseTrips, filter, query, sort])
  if (!authenticated) return <AuthGate onSuccess={() => setAuthenticated(true)} />
  const goHome = () => setView('home')
  const openTrip = (trip) => setView({ type: 'trip', trip })

  if (view === 'profile') return <ProfilePage onBack={goHome} />
  if (view === 'new-plan') return <NewPlanPage onBack={goHome} onProfile={() => setView('profile')} onConfirm={(trip) => setView({ type: 'trip', trip })} />
  if (view.type === 'trip') return <TripPage trip={view.trip} onBack={goHome} />
  return <main className="app-shell">
    <header className="topbar"><button className="brand" onClick={goHome} aria-label="Go to home"><span className="brand-mark">✦</span><span>trippy <i>trotters</i></span></button><nav><button className="active" onClick={goHome}>My trips</button><button onClick={() => setView('new-plan')}>Plan a trip</button><button>Inspiration</button></nav><button className="profile-button" onClick={() => setView('profile')} aria-label="Edit profile"><img src="https://i.pravatar.cc/100?img=47" alt="Alex Morgan" /><span>Alex</span><b>⌄</b></button></header>
    <section className="hero-banner"><div className="hero-copy"><p className="eyebrow">YOUR PERSONAL TRAVEL SPACE</p><h1>Go somewhere<br /><em>you've never been.</em></h1><p className="hero-note">Keep the places that move you close. Plan the ones<br className="desktop-only" /> that are calling your name.</p></div><span className="hero-stamp">EST. 2024<br /><strong>✳</strong><br />TRAVEL<br />MORE</span></section>
    {error && <p className="api-error" role="alert">{error} Sign in from the main GlobeTrotter app first.</p>}
    <section className="content-wrap"><div className="toolbar"><label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your trips" /></label><div className="toolbar-actions"><label>Group by <select><option>Destination</option><option>Date</option></select></label><label>Filter <select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All trips</option><option>Asia</option><option>Europe</option><option>Africa</option><option>Americas</option></select></label><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Recommended</option><option>A–Z</option></select></label></div></div>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">THE WORLD IS WAITING</p><h2>Top regional picks</h2></div><button className="text-link">View all <span>↗</span></button></div><div className="regional-grid">{filteredTrips.map((trip) => <button className="regional-card" key={trip.name} onClick={() => openTrip(trip)}><img src={trip.image} alt={trip.name} /><span className="card-shade" /><span className="card-label"><small>{trip.tag}</small><strong>{trip.name}</strong><span>{trip.detail}</span></span></button>)}</div>{filteredTrips.length === 0 && <p className="empty-state">No destinations match that search.</p>}</section>
      <section className="section-block previous"><div className="section-heading"><div><p className="eyebrow">A LITTLE NOSTALGIA</p><h2>Previous trips</h2></div><button className="text-link">See archive <span>↗</span></button></div><div className="previous-grid">{data.trips.filter((trip) => trip.status === 'completed').map((trip) => <button className="previous-card" key={trip.id} onClick={() => openTrip({ ...trip, image: trip.cover_photo, detail: trip.description, date: `${trip.start_date || ''} – ${trip.end_date || ''}`, days: 'Saved trip', status: 'Completed' })}><img src={trip.cover_photo || 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1000'} alt={trip.name} /><div className="previous-info"><div><h3>{trip.name}</h3><p>{trip.start_date || 'Date not set'} – {trip.end_date || 'Date not set'}</p></div><span className="trip-meta">Saved<br /><b>Completed</b></span></div></button>)}</div></section></section>
    <button className="add-plan" onClick={() => setView('new-plan')}><span>+</span> Add a new plan</button>
  </main>
}

function AuthGate({ onSuccess }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isSignup = mode === 'signup'
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await apiRequest(`/api/auth/${isSignup ? 'signup' : 'login'}`, { method: 'POST', body: JSON.stringify(form) })
      localStorage.setItem('roamly_token', result.token)
      localStorage.setItem('roamly_user', JSON.stringify(result.user))
      onSuccess()
    } catch (requestError) { setError(requestError.message) } finally { setLoading(false) }
  }
  return <main className="auth-gate"><section className="auth-art"><div className="brand auth-brand"><span className="brand-mark">✦</span><span>trippy <i>trotters</i></span></div><div><p className="eyebrow">YOUR NEXT ADVENTURE</p><h1>Go somewhere<br /><em>you've never been.</em></h1><p>Plan meaningful trips, save places worth returning to, and keep your route close.</p></div></section><section className="auth-card"><p className="eyebrow">TRIPPY TROTTERS</p><h2>{isSignup ? 'Create your account.' : 'Welcome back.'}</h2><p className="auth-subtitle">{isSignup ? 'Start planning your next story.' : 'Sign in to continue planning your next adventure.'}</p><div className="auth-tabs"><button className={!isSignup ? 'active' : ''} onClick={() => { setMode('login'); setError('') }} type="button">Login</button><button className={isSignup ? 'active' : ''} onClick={() => { setMode('signup'); setError('') }} type="button">Sign Up</button></div><form onSubmit={submit} className="auth-form">{isSignup && <label>Full name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" required /></label>}<label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" required /></label><label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your password" minLength="6" required /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" disabled={loading} type="submit">{loading ? 'Connecting...' : isSignup ? 'Create account' : 'Login'} <span>↗</span></button></form><p className="auth-foot">{isSignup ? 'Already have an account? ' : "Don't have an account? "}<button type="button" onClick={() => { setMode(isSignup ? 'login' : 'signup'); setError('') }}>{isSignup ? 'Login' : 'Sign Up'}</button></p></section></main>
}

function ProfilePage({ onBack }) { return <main className="simple-page"><button className="back-link" onClick={onBack}>← Back to trips</button><div className="profile-panel"><p className="eyebrow">YOUR TRAVEL IDENTITY</p><h1>Edit profile</h1><img className="large-avatar" src="https://i.pravatar.cc/200?img=47" alt="Alex Morgan" /><label>Full name<input defaultValue="Alex Morgan" /></label><label>Email address<input defaultValue="alex@example.com" /></label><label>Home base<input defaultValue="Brooklyn, New York" /></label><button className="save-button" onClick={onBack}>Save changes</button></div></main> }
function TripPage({ trip, onBack }) { return <main className="simple-page trip-page"><button className="back-link" onClick={onBack}>← Back to trips</button><img className="trip-hero" src={trip.image} alt={trip.name} /><div className="trip-detail"><p className="eyebrow">ITINERARY PREVIEW</p><h1>{trip.name}</h1><p>{trip.detail}</p><button className="save-button" onClick={onBack}>Add dates & details</button></div></main> }

function NewPlanPage({ onBack, onProfile, onConfirm }) {
  const [destination, setDestination] = useState('Kyoto, Japan')
  const [startDate, setStartDate] = useState('2026-10-12')
  const [endDate, setEndDate] = useState('2026-10-18')
  const [selected, setSelected] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [cityId, setCityId] = useState(null)
  const [saveError, setSaveError] = useState('')
  useEffect(() => {
    let cancelled = false
    apiRequest(`/api/cities?search=${encodeURIComponent(destination.split(',')[0])}`).then((cities) => {
      const city = cities[0]
      if (!city || cancelled) return
      setCityId(city.id)
      return apiRequest(`/api/activities?city_id=${city.id}`)
    }).then((activities) => { if (!cancelled && activities) setRecommendations(activities.map((activity) => ({ ...activity, price: Number(activity.estimated_cost || 0), image: activity.image_url, place: destination, description: activity.description || '' }))) }).catch((error) => { if (!cancelled) setSaveError(error.message) })
    return () => { cancelled = true }
  }, [destination])
  const days = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) || 1)
  const stayBudget = days * 145
  const activityBudget = selected.reduce((total, activity) => total + activity.price, 0)
  const totalBudget = stayBudget + activityBudget
  const toggleActivity = (activity) => setSelected((current) => current.some((item) => item.name === activity.name) ? current.filter((item) => item.name !== activity.name) : [...current, activity])
  const confirmTrip = async () => {
    if (!cityId) return setSaveError('Choose a destination that exists in the cities database.')
    setSaveError('')
    try {
      const trip = await apiRequest('/api/trips', { method: 'POST', body: JSON.stringify({ name: destination || 'Your next adventure', description: `${days} days · ${selected.length} activities planned`, start_date: startDate, end_date: endDate }) })
      const stop = await apiRequest(`/api/trips/${trip.id}/stops`, { method: 'POST', body: JSON.stringify({ city_id: cityId, start_date: startDate, end_date: endDate, stop_order: 1 }) })
      await Promise.all(selected.map((activity) => apiRequest(`/api/trip-stops/${stop.id}/activities`, { method: 'POST', body: JSON.stringify({ activity_id: activity.id, activity_date: startDate, estimated_cost: activity.price }) })))
      onConfirm({ ...trip, name: destination, detail: `${days} days · ${selected.length} activities planned`, image: recommendations[0]?.image })
    } catch (error) { setSaveError(error.message) }
  }

  return <main className="new-plan-page"><header className="topbar"><button className="brand" onClick={onBack} aria-label="Go to home"><span className="brand-mark">✦</span><span>trippy <i>trotters</i></span></button><nav><button onClick={onBack}>My trips</button><button className="active">Plan a trip</button><button>Inspiration</button></nav><button className="profile-button" onClick={onProfile} aria-label="Edit profile"><img src="https://i.pravatar.cc/100?img=47" alt="Alex Morgan" /><span>Alex</span><b>⌄</b></button></header>
    <section className="plan-intro"><button className="back-link" onClick={onBack}>← Back to trips</button><p className="eyebrow">A NEW STORY TO TELL</p><h1>Where will you<br /><em>go next?</em></h1><p>Set the scene, then make it yours.</p></section>
    <section className="plan-content"><div className="trip-form"><label>Destination<input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="e.g. Kyoto, Japan" /></label><div className="date-fields"><label>Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label>End date<input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} /></label></div></div>
      <div className="recommendation-heading"><div><p className="eyebrow">CURATED FOR YOUR TRIP</p><h2>Things to do in {destination || 'your destination'}</h2></div><span>{days} days</span></div>{saveError && <p className="api-error" role="alert">{saveError}</p>}<div className="activity-grid">{recommendations.map((activity) => { const isSelected = selected.some((item) => item.id === activity.id); return <article className={`activity-card ${isSelected ? 'selected' : ''}`} key={activity.id || activity.name}><img src={activity.image} alt={activity.name} /><div className="activity-card-body"><div><p>{activity.place}</p><h3>{activity.name}</h3><span>{activity.description}</span></div><div className="activity-footer"><b>{activity.price ? `$${activity.price}` : 'Free'}</b><button className="activity-add" onClick={() => toggleActivity(activity)} aria-label={`${isSelected ? 'Remove' : 'Add'} ${activity.name}`}>{isSelected ? '✓' : '+'}</button></div></div></article> })}</div>
      <div className="budget-bar"><div><p className="eyebrow">YOUR ESTIMATED BUDGET</p><h2>${totalBudget.toLocaleString()}</h2><span>Stay, daily essentials & selected activities</span></div><div className="budget-breakdown"><span>Base trip <b>${stayBudget.toLocaleString()}</b></span><span>Activities <b>${activityBudget.toLocaleString()}</b></span></div><button className="confirm-button" onClick={confirmTrip}>Confirm trip <span>↗</span></button></div>
    </section>
  </main>
}

export default App
