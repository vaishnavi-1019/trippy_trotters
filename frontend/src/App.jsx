import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, Compass, DollarSign, Home, MapPin, Menu, Plus, Search, Settings, Share2, Sparkles, X } from 'lucide-react'
import './App.css'

const readApiResponse = async (response) => {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) throw new Error(response.ok ? 'The server returned an unexpected response.' : 'The backend is not available. Run npm run dev.')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

const apiRequest = async (path, options = {}) => {
  const response = await fetch(path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${localStorage.getItem('roamly_token') || ''}`, ...options.headers } })
  return readApiResponse(response)
}

export function LegacyDashboard({ onLogout }) {
  const [active, setActive] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState(null)
  const [saved, setSaved] = useState([])
  const [data, setData] = useState({ cities: [], trips: [], expenses: [] })

  useEffect(() => {
    fetch('/api/dashboard', { headers: { Authorization: `Bearer ${localStorage.getItem('roamly_token') || ''}` } }).then(readApiResponse).then(setData).catch(() => {})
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

function Dashboard({ onLogout }) {
  const user = JSON.parse(localStorage.getItem('roamly_user') || 'null')
  const userName = user?.name || 'Alex Morgan'
  const initials = userName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All trips')
  const [sort, setSort] = useState('Recommended')
  const [data, setData] = useState({ cities: [], trips: [] })
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => { apiRequest('/api/dashboard').then(setData).catch(() => {}) }, [])
  const savedTripCount = data.trips.length

  const regionalTrips = [
    { name: 'Kyoto, Japan', detail: 'Temples, tea & quiet streets', tag: 'Asia', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85' },
    { name: 'Amalfi Coast, Italy', detail: 'Cliffside days by the sea', tag: 'Europe', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=900&q=85' },
    { name: 'Marrakech, Morocco', detail: 'Markets, mosaics & mint tea', tag: 'Africa', image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=85' },
    { name: 'Patagonia, Chile', detail: 'Wild landscapes, wide open skies', tag: 'Americas', image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=900&q=85' },
  ]
  const previousTrips = [
    { name: 'Lisbon, Portugal', date: 'May 12 – 19, 2024', days: '7 days', image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Bali, Indonesia', date: 'Feb 03 – 14, 2024', days: '11 days', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Copenhagen, Denmark', date: 'Oct 20 – 25, 2023', days: '5 days', image: 'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=1000&q=85' },
  ]
  const trips = regionalTrips.filter((trip) => `${trip.name} ${trip.detail} ${trip.tag}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All trips' || trip.tag === filter))
  if (sort === 'A-Z') trips.sort((a, b) => a.name.localeCompare(b.name))

  return <main className="home-page">
    <header className="home-topbar"><button className="home-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Go to home"><span className="home-brand-mark">✦</span><span>trippy <i>trotters</i></span></button><nav className={menuOpen ? 'home-nav open' : 'home-nav'}><button className="active" onClick={() => setMenuOpen(false)}>My trips</button><button onClick={() => document.querySelector('.regional-section')?.scrollIntoView({ behavior: 'smooth' })}>Plan a trip</button><button onClick={() => document.querySelector('.previous-section')?.scrollIntoView({ behavior: 'smooth' })}>Inspiration</button></nav><div className="home-actions"><button className="home-mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu size={20} /></button><button className="home-profile" onClick={onLogout} aria-label={`Sign out ${userName}`}><span>{initials}</span><b>⌄</b></button></div></header>
    <section className="home-hero"><div className="home-hero-copy"><p className="eyebrow">YOUR PERSONAL TRAVEL SPACE</p><h1>Go somewhere<br /><em>you've never been.</em></h1><p>Keep the places that move you close. Plan the ones that are calling your name.</p></div><span className="hero-stamp">EST. 2024<br /><strong>✳</strong><br />TRAVEL<br />MORE</span></section>
    <section className="home-content"><div className="home-toolbar"><label className="home-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your trips" /></label><div className="home-filters"><label>Group by<select><option>Destination</option><option>Date</option></select></label><label>Filter<select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All trips</option><option>Asia</option><option>Europe</option><option>Africa</option><option>Americas</option></select></label><label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option>Recommended</option><option>A-Z</option></select></label></div></div>
      <section className="home-section regional-section" aria-label={`${savedTripCount} saved trips`}><div className="home-section-heading"><div><p className="eyebrow">THE WORLD IS WAITING</p><h2>Top regional picks</h2></div><button className="home-text-link">View all <ArrowRight size={15} /></button></div><div className="regional-grid">{trips.map((trip) => <button className="regional-card" key={trip.name}><img src={trip.image} alt={trip.name} /><span className="card-shade" /><span className="card-label"><small>{trip.tag}</small><strong>{trip.name}</strong><span>{trip.detail}</span></span></button>)}</div>{!trips.length && <p className="home-empty">No destinations match that search.</p>}</section>
      <section className="home-section previous-section"><div className="home-section-heading"><div><p className="eyebrow">A LITTLE NOSTALGIA</p><h2>Previous trips</h2></div><button className="home-text-link">See archive <ArrowRight size={15} /></button></div><div className="previous-grid">{previousTrips.map((trip) => <article className="previous-card" key={trip.name}><img src={trip.image} alt={trip.name} /><div><div><h3>{trip.name}</h3><p>{trip.date}</p></div><span>{trip.days}<br /><b>Completed</b></span></div></article>)}</div></section>
    </section><button className="add-plan" onClick={() => document.querySelector('.regional-section')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={17} /> Add a new plan</button>
  </main>
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [registerStep, setRegisterStep] = useState('profile')
  const [showPassword, setShowPassword] = useState(false)
  const [profile, setProfile] = useState({ nationality: '', firstName: '', lastName: '', mobile: '', email: '' })
  const [credentials, setCredentials] = useState({ username: '', password: '', confirmPassword: '' })
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' })
  const [status, setStatus] = useState({ message: '', error: '' })
  const [, setLoading] = useState(false)
  const googleButton = useRef(null)
  const googleInitialized = useRef(false)
  const isRegistering = mode === 'register'

  useEffect(() => {
    if (isRegistering || googleInitialized.current || !googleButton.current || !window.google || !import.meta.env.VITE_GOOGLE_CLIENT_ID) return
    googleInitialized.current = true
    window.google.accounts.id.initialize({ client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID, callback: async ({ credential }) => {
      try {
        setLoading(true)
        const response = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential }) })
        const result = await readApiResponse(response)
        localStorage.setItem('roamly_user', JSON.stringify(result.user))
        localStorage.setItem('roamly_token', result.token)
        onLogin(result.user)
      } catch (error) { setStatus({ message: '', error: error.message }) } finally { setLoading(false) }
    } })
    window.google.accounts.id.renderButton(googleButton.current, { theme: 'outline', size: 'large', width: 420, text: 'continue_with', shape: 'rectangular' })
  }, [isRegistering, onLogin])

  const updateProfile = (field) => (event) => setProfile({ ...profile, [field]: event.target.value })
  const updateCredentials = (field) => (event) => setCredentials({ ...credentials, [field]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    setStatus({ message: '', error: '' })
    if (isRegistering && registerStep === 'profile') {
      setRegisterStep('credentials')
      return
    }
    if (isRegistering && credentials.password !== credentials.confirmPassword) {
      setStatus({ message: '', error: 'Passwords need to match before you continue.' })
      return
    }
    try {
      setLoading(true)
      const body = isRegistering
        ? { name: `${profile.firstName} ${profile.lastName}`, email: profile.email, password: credentials.password, username: credentials.username, nationality: profile.nationality, mobile: profile.mobile }
        : { email: loginForm.identifier, username: loginForm.identifier, password: loginForm.password }
      const response = await fetch(`/api/auth/${isRegistering ? 'signup' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const result = await readApiResponse(response)
      localStorage.setItem('roamly_user', JSON.stringify(result.user))
      localStorage.setItem('roamly_token', result.token)
      onLogin(result.user)
    } catch (error) { setStatus({ message: '', error: error.message }) } finally { setLoading(false) }
  }

  const selectMode = (nextMode) => {
    setMode(nextMode)
    setRegisterStep('profile')
    setShowPassword(false)
    setStatus({ message: '', error: '' })
  }

  return <main className="auth-shell">
    <section className="auth-visual"><div className="auth-visual-topline"><div className="auth-brand"><span className="brand-mark"><span>t</span></span><span>trippyTrotters</span></div><span className="edition-label">&quot;Go where you feel most alive.&quot;</span></div><p className="eyebrow">A softer way to go</p><h1>Take the scenic<br /><em>route.</em></h1><p className="auth-description">Save the places that make you pause, then find your way back to them.</p><div className="auth-footer"><span>01</span><span className="footer-rule" /><span>COLLECT / WANDER / RETURN</span></div></section>
    <section className="auth-panel"><div className="auth-content"><p className="eyebrow">{isRegistering ? `STEP ${registerStep === 'profile' ? '01' : '02'} / 02` : 'YOUR NEXT CHAPTER'}</p><h2>{isRegistering ? (registerStep === 'profile' ? 'Start your journey.' : 'Make it yours.') : 'Welcome back.'}</h2><p className="auth-intro">{isRegistering ? (registerStep === 'profile' ? 'Tell us a little about yourself, then choose how you will return.' : 'Choose the details you will use to return.') : 'The best trips are the ones you almost forgot about.'}</p><div className="auth-tabs"><button className={!isRegistering ? 'active' : ''} onClick={() => selectMode('login')} type="button">Existing user</button><button className={isRegistering ? 'active' : ''} onClick={() => selectMode('register')} type="button">New here</button></div>{isRegistering && <div className="step-progress" aria-label={`Registration step ${registerStep === 'profile' ? 'one' : 'two'} of two`}><span className={registerStep === 'profile' ? 'active' : ''} /><span className={registerStep === 'credentials' ? 'active' : ''} /></div>}<form className="auth-form" onSubmit={submit}>{isRegistering && registerStep === 'profile' && <><label>Nationality<select value={profile.nationality} onChange={updateProfile('nationality')} required><option value="">Select your nationality</option><option>American</option><option>British</option><option>Canadian</option><option>Indian</option><option>Australian</option><option>Other</option></select></label><div className="field-row"><label>First name<input value={profile.firstName} onChange={updateProfile('firstName')} placeholder="First name" required /></label><label>Last name<input value={profile.lastName} onChange={updateProfile('lastName')} placeholder="Last name" required /></label></div><label>Mobile number<input type="tel" value={profile.mobile} onChange={updateProfile('mobile')} placeholder="+1 555 000 0000" required /></label><label>Email address<input type="email" value={profile.email} onChange={updateProfile('email')} placeholder="you@example.com" required /></label></>}{isRegistering && registerStep === 'credentials' && <><label>Username<input value={credentials.username} onChange={updateCredentials('username')} placeholder="Choose a username" required /></label><label>Password<span className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={credentials.password} onChange={updateCredentials('password')} placeholder="Create a password" required minLength="6" /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span></label><label>Confirm password<input type={showPassword ? 'text' : 'password'} value={credentials.confirmPassword} onChange={updateCredentials('confirmPassword')} placeholder="Repeat your password" required minLength="6" /></label></>}{!isRegistering && <><label>Username or email<input type="text" value={loginForm.identifier} onChange={(event) => setLoginForm({ ...loginForm, identifier: event.target.value })} placeholder="you@example.com or username" required /></label><label>Password<span className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} placeholder="Your password" required minLength="6" /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span></label><button type="button" className="text-link auth-forgot" onClick={() => setStatus({ message: 'Password reset instructions can be requested from the backend.', error: '' })}>Forgot password?</button></>}{status.error && <p className="form-error">{status.error}</p>}{status.message && <p className="form-message">{status.message}</p>}<button className="submit-button" type="submit">{isRegistering ? (registerStep === 'profile' ? 'Continue to credentials' : 'Create my account') : 'Sign in'} <ArrowRight size={17} /></button>{isRegistering && registerStep === 'credentials' && <button className="back-button" type="button" onClick={() => { setRegisterStep('profile'); setStatus({ message: '', error: '' }) }}>&larr; Back to your details</button>}{!isRegistering && <><div className="auth-divider"><span>or continue with</span></div><div className="google-button" ref={googleButton}>{!import.meta.env.VITE_GOOGLE_CLIENT_ID && <button type="button" onClick={() => setStatus({ message: '', error: 'Google sign-in needs VITE_GOOGLE_CLIENT_ID configured.' })}>G Continue with Google</button>}</div></>}</form><p className="auth-note">By continuing, you agree to make room for wonder.</p></div></section>
  </main>
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('roamly_user') || 'null'))
  return user ? <Dashboard onLogout={() => { localStorage.removeItem('roamly_user'); localStorage.removeItem('roamly_token'); setUser(null) }} /> : <AuthScreen onLogin={(nextUser) => { localStorage.setItem('roamly_user', JSON.stringify(nextUser)); setUser(nextUser) }} />
}

export default App
