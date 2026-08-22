import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, Compass, DollarSign, Home, MapPin, Menu, Plus, Search, Settings, Share2, Sparkles, X } from 'lucide-react'
import './App.css'

const readApiResponse = async (response) => {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) throw new Error(response.ok ? 'The server returned an unexpected response.' : 'The backend is not available. Run npm run dev.')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function Dashboard({ onLogout }) {
  const [active, setActive] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState(null)
  const [saved, setSaved] = useState([])
  const [data, setData] = useState({ cities: [], trips: [], expenses: [] })

  useEffect(() => {
    fetch('/api/dashboard').then(readApiResponse).then(setData).catch(() => {})
  }, [])

  const cities = data.cities.filter((city) => `${city.name} ${city.country}`.toLowerCase().includes(query.toLowerCase()))
  const trip = data.trips[0]
  const navItems = [
    { label: 'Overview', icon: Home }, { label: 'My trips', icon: Compass }, { label: 'Explore', icon: Search },
    { label: 'Calendar', icon: CalendarDays }, { label: 'Budget', icon: DollarSign },
  ]

  const handleSave = (city) => {
    setSaved((current) => current.includes(city.id) ? current.filter((id) => id !== city.id) : [...current, city.id])
  }

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand"><span className="brand-mark"><Sparkles size={17} /></span><span>roamly</span></div>
        <nav>{navItems.map(({ label, icon: Icon }) => <button className={active === label ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(label); setMenuOpen(false) }} key={label}><Icon size={18} />{label}</button>)}</nav>
        <div className="sidebar-bottom"><button className="nav-item"><Settings size={18} />Settings</button><div className="profile"><div className="avatar">AM</div><div><strong>Alex Morgan</strong><span>alex@example.com</span></div><ChevronDown size={16} /></div></div>
      </aside>
      {menuOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button><div className="breadcrumbs"><span>Workspace</span><ArrowRight size={14} /><strong>{active}</strong></div><div className="top-actions"><button className="icon-button"><Search size={19} /></button><button className="share-button"><Share2 size={16} /> Share trip</button><button className="avatar small logout-button" onClick={onLogout}>AM</button></div></header>
        <div className="page">
          {active === 'Overview' && <>
            <section className="welcome"><div><p className="eyebrow">Saturday, September 21, 2024</p><h1>Good morning, Alex <span>✦</span></h1><p className="subhead">Make some room for wonder.</p></div><button className="primary-button" onClick={() => setActive('My trips')}><Plus size={18} /> Plan a new trip</button></section>
            <section className="stats"><div><span>UPCOMING ADVENTURE</span><strong>{trip?.name || 'Summer in Italy'}</strong><small><CalendarDays size={14} /> {trip?.start_date || 'Jun 12'} — {trip?.end_date || 'Jun 24, 2025'}</small></div><div><span>TRIP PROGRESS</span><strong>3 <em>/ 5</em> cities</strong><div className="progress"><i style={{ width: '60%' }} /></div></div><div><span>ESTIMATED BUDGET</span><strong>$4,280 <em>/ $5,000</em></strong><small className="green"><DollarSign size={14} /> $720 remaining</small></div></section>
            <div className="section-heading"><div><p className="eyebrow">YOUR ITINERARY</p><h2>Summer in Italy</h2></div><button className="text-button" onClick={() => setActive('My trips')}>View full itinerary <ArrowRight size={16} /></button></div>
            <section className="itinerary"><div className="route-line" />{(trip?.stops || [{ city: 'Rome', country: 'Italy', date: 'Jun 12 – 15', image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800' }, { city: 'Florence', country: 'Italy', date: 'Jun 15 – 19', image_url: 'https://images.unsplash.com/photo-1543429258-8a5e5a7a0f5e?w=800' }, { city: 'Amalfi Coast', country: 'Italy', date: 'Jun 19 – 24', image_url: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?w=800' }]).map((stop, index) => <article className="stop-card" key={stop.city}><div className="stop-number">0{index + 1}</div><img src={stop.image_url} alt={stop.city} /><div className="stop-info"><span>{stop.date}</span><h3>{stop.city}</h3><p><MapPin size={14} />{stop.country}</p></div><button className="more-button">•••</button></article>)}</section>
            <div className="section-heading explore-heading"><div><p className="eyebrow">FIND YOUR NEXT PLACE</p><h2>Explore destinations</h2></div><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cities or countries" /></div></div>
            <section className="city-grid">{cities.slice(0, 3).map((city) => <article className="city-card" key={city.id} onClick={() => setSelectedCity(city)}><div className="city-image"><img src={city.image_url} alt={city.name} /><button className={saved.includes(city.id) ? 'save active' : 'save'} onClick={(event) => { event.stopPropagation(); handleSave(city) }}>{saved.includes(city.id) ? <Check size={16} /> : '♡'}</button></div><div className="city-copy"><div><h3>{city.name}</h3><p>{city.country}</p></div><span className="cost">${city.cost_index || 180}<small>/day</small></span></div></article>)}</section>
          </>}
          {active !== 'Overview' && <section className="empty-view"><div className="empty-icon"><Compass size={28} /></div><p className="eyebrow">ROAMLY WORKSPACE</p><h1>{active}</h1><p className="subhead">This view is connected to your trips, cities, activities, and budget records.</p><button className="primary-button" onClick={() => setActive('Overview')}><Home size={18} /> Back to overview</button></section>}
        </div>
      </main>
      {selectedCity && <div className="modal-backdrop" onClick={() => setSelectedCity(null)}><div className="city-modal" onClick={(event) => event.stopPropagation()}><button className="close" onClick={() => setSelectedCity(null)}><X size={18} /></button><img src={selectedCity.image_url} alt={selectedCity.name} /><div><p className="eyebrow">DESTINATION GUIDE</p><h2>{selectedCity.name}</h2><p>{selectedCity.description}</p><button className="primary-button" onClick={() => handleSave(selectedCity)}>{saved.includes(selectedCity.id) ? <><Check size={17} /> Saved</> : 'Save destination'}</button></div></div></div>}
    </div>
  )
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [status, setStatus] = useState({ message: '', error: '' })
  const isRegistering = mode === 'register'

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    setStatus({ message: '', error: '' })
    try {
      const response = await fetch(`/api/auth/${isRegistering ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const result = await readApiResponse(response)
      localStorage.setItem('roamly_user', JSON.stringify(result.user))
      onLogin(result.user)
    } catch (error) { setStatus({ message: '', error: error.message }) }
  }

  return <main className="auth-shell">
    <section className="auth-visual"><div className="auth-brand"><span className="brand-mark"><Sparkles size={16} /></span> roamly</div><p className="eyebrow">A softer way to go</p><h1>Take the scenic<br /><em>route.</em></h1><p className="auth-description">Save the places that make you pause, then find your way back to them.</p><div className="auth-footer">COLLECT / WANDER / RETURN</div></section>
    <section className="auth-panel"><div className="auth-content"><p className="eyebrow">YOUR NEXT CHAPTER</p><h2>{isRegistering ? 'Start your journey.' : 'Welcome back.'}</h2><p className="auth-intro">{isRegistering ? 'Create an account and keep every good idea close.' : 'The best trips are the ones you almost forgot about.'}</p><div className="auth-tabs"><button className={!isRegistering ? 'active' : ''} onClick={() => { setMode('login'); setStatus({ message: '', error: '' }) }} type="button">Existing user</button><button className={isRegistering ? 'active' : ''} onClick={() => { setMode('register'); setStatus({ message: '', error: '' }) }} type="button">New here</button></div><form className="auth-form" onSubmit={submit}>{isRegistering && <label>Name<input value={form.name} onChange={update('name')} placeholder="Alex Morgan" required /></label>}<label>Email address<input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" required /></label><label>Password<span className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={update('password')} placeholder="Your password" required minLength="6" /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span></label>{!isRegistering && <button type="button" className="text-link auth-forgot" onClick={() => setStatus({ message: 'Password reset instructions can be requested from the backend.', error: '' })}>Forgot password?</button>}{status.error && <p className="form-error">{status.error}</p>}{status.message && <p className="form-message">{status.message}</p>}<button className="submit-button" type="submit">{isRegistering ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button></form><p className="auth-note">By continuing, you agree to make room for wonder.</p></div></section>
  </main>
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('roamly_user') || 'null'))
  return user ? <Dashboard onLogout={() => { localStorage.removeItem('roamly_user'); setUser(null) }} /> : <AuthScreen onLogin={setUser} />
}

export default App
