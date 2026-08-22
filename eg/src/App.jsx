import { useMemo, useState } from 'react'
import './App.css'

const regionalTrips = [
  { name: 'Kyoto, Japan', detail: 'Temples, tea & quiet streets', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85', tag: 'Asia' },
  { name: 'Amalfi Coast, Italy', detail: 'Cliffside days by the sea', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=900&q=85', tag: 'Europe' },
  { name: 'Marrakech, Morocco', detail: 'Markets, mosaics & mint tea', image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=85', tag: 'Africa' },
  { name: 'Patagonia, Chile', detail: 'Wild landscapes, wide open skies', image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=900&q=85', tag: 'Americas' },
]

const previousTrips = [
  { name: 'Lisbon, Portugal', date: 'May 12 – 19, 2024', image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1000&q=85', days: '7 days', status: 'Completed' },
  { name: 'Bali, Indonesia', date: 'Feb 03 – 14, 2024', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=85', days: '11 days', status: 'Completed' },
  { name: 'Copenhagen, Denmark', date: 'Oct 20 – 25, 2023', image: 'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=1000&q=85', days: '5 days', status: 'Completed' },
]

const activityRecommendations = [
  { name: 'Fushimi Inari sunrise walk', place: 'Kyoto, Japan', price: 0, image: 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=800&q=85', description: 'Follow thousands of vermilion gates through the forest.' },
  { name: 'Tea ceremony in Gion', place: 'Kyoto, Japan', price: 48, image: 'https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=800&q=85', description: 'Learn the rituals of matcha with a local host.' },
  { name: 'Arashiyama bamboo grove', place: 'Kyoto, Japan', price: 12, image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=800&q=85', description: 'A peaceful afternoon among Kyoto’s iconic bamboo.' },
  { name: 'Nishiki Market tasting tour', place: 'Kyoto, Japan', price: 62, image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=800&q=85', description: 'Taste your way through the city’s kitchen.' },
]

const destinationActivityMap = {
  'Amalfi Coast': [
    { name: 'Capri boat day', place: 'Amalfi Coast, Italy', price: 110, image: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=800&q=85', description: 'Swim through hidden coves and coastal blue.' },
    { name: 'Lemon grove lunch', place: 'Amalfi Coast, Italy', price: 76, image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=85', description: 'A long table lunch beneath the lemon trees.' },
    { name: 'Path of the Gods hike', place: 'Amalfi Coast, Italy', price: 35, image: 'https://images.unsplash.com/photo-1525874684015-58379d421a52?auto=format&fit=crop&w=800&q=85', description: 'Walk high above the dramatic coastline.' },
  ],
  'Bali': [
    { name: 'Ubud rice terrace morning', place: 'Bali, Indonesia', price: 24, image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=85', description: 'Take the quiet path through emerald-green fields.' },
    { name: 'Sunset surf lesson', place: 'Bali, Indonesia', price: 58, image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=85', description: 'Catch your first wave with a local instructor.' },
    { name: 'Water temple blessing', place: 'Bali, Indonesia', price: 19, image: 'https://images.unsplash.com/photo-1539367628448-4bc5c9d171c8?auto=format&fit=crop&w=800&q=85', description: 'A reflective visit to a sacred spring temple.' },
  ],
}

function getRecommendations(destination) {
  const match = Object.keys(destinationActivityMap).find((key) => destination.toLowerCase().includes(key.toLowerCase()))
  return match ? destinationActivityMap[match] : activityRecommendations
}

function App() {
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Recommended')
  const [filter, setFilter] = useState('All trips')
  const filteredTrips = useMemo(() => {
    const matches = regionalTrips.filter((trip) => `${trip.name} ${trip.detail} ${trip.tag}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All trips' || trip.tag === filter))
    return sort === 'A–Z' ? [...matches].sort((a, b) => a.name.localeCompare(b.name)) : matches
  }, [filter, query, sort])
  const goHome = () => setView('home')
  const openTrip = (trip) => setView({ type: 'trip', trip })

  if (view === 'profile') return <ProfilePage onBack={goHome} />
  if (view === 'new-plan') return <NewPlanPage onBack={goHome} onProfile={() => setView('profile')} onConfirm={(trip) => setView({ type: 'trip', trip })} />
  if (view.type === 'trip') return <TripPage trip={view.trip} onBack={goHome} />
  return <main className="app-shell">
    <header className="topbar"><button className="brand" onClick={goHome} aria-label="Go to home"><span className="brand-mark">✦</span><span>trippy <i>trotters</i></span></button><nav><button className="active" onClick={goHome}>My trips</button><button onClick={() => setView('new-plan')}>Plan a trip</button><button>Inspiration</button></nav><button className="profile-button" onClick={() => setView('profile')} aria-label="Edit profile"><img src="https://i.pravatar.cc/100?img=47" alt="Alex Morgan" /><span>Alex</span><b>⌄</b></button></header>
    <section className="hero-banner"><div className="hero-copy"><p className="eyebrow">YOUR PERSONAL TRAVEL SPACE</p><h1>Go somewhere<br /><em>you've never been.</em></h1><p className="hero-note">Keep the places that move you close. Plan the ones<br className="desktop-only" /> that are calling your name.</p></div><span className="hero-stamp">EST. 2024<br /><strong>✳</strong><br />TRAVEL<br />MORE</span></section>
    <section className="content-wrap"><div className="toolbar"><label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your trips" /></label><div className="toolbar-actions"><label>Group by <select><option>Destination</option><option>Date</option></select></label><label>Filter <select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All trips</option><option>Asia</option><option>Europe</option><option>Africa</option><option>Americas</option></select></label><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Recommended</option><option>A–Z</option></select></label></div></div>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">THE WORLD IS WAITING</p><h2>Top regional picks</h2></div><button className="text-link">View all <span>↗</span></button></div><div className="regional-grid">{filteredTrips.map((trip) => <button className="regional-card" key={trip.name} onClick={() => openTrip(trip)}><img src={trip.image} alt={trip.name} /><span className="card-shade" /><span className="card-label"><small>{trip.tag}</small><strong>{trip.name}</strong><span>{trip.detail}</span></span></button>)}</div>{filteredTrips.length === 0 && <p className="empty-state">No destinations match that search.</p>}</section>
      <section className="section-block previous"><div className="section-heading"><div><p className="eyebrow">A LITTLE NOSTALGIA</p><h2>Previous trips</h2></div><button className="text-link">See archive <span>↗</span></button></div><div className="previous-grid">{previousTrips.map((trip) => <button className="previous-card" key={trip.name} onClick={() => openTrip(trip)}><img src={trip.image} alt={trip.name} /><div className="previous-info"><div><h3>{trip.name}</h3><p>{trip.date}</p></div><span className="trip-meta">{trip.days}<br /><b>{trip.status}</b></span></div></button>)}</div></section></section>
    <button className="add-plan" onClick={() => setView('new-plan')}><span>+</span> Add a new plan</button>
  </main>
}

function ProfilePage({ onBack }) { return <main className="simple-page"><button className="back-link" onClick={onBack}>← Back to trips</button><div className="profile-panel"><p className="eyebrow">YOUR TRAVEL IDENTITY</p><h1>Edit profile</h1><img className="large-avatar" src="https://i.pravatar.cc/200?img=47" alt="Alex Morgan" /><label>Full name<input defaultValue="Alex Morgan" /></label><label>Email address<input defaultValue="alex@example.com" /></label><label>Home base<input defaultValue="Brooklyn, New York" /></label><button className="save-button" onClick={onBack}>Save changes</button></div></main> }
function TripPage({ trip, onBack }) { return <main className="simple-page trip-page"><button className="back-link" onClick={onBack}>← Back to trips</button><img className="trip-hero" src={trip.image} alt={trip.name} /><div className="trip-detail"><p className="eyebrow">ITINERARY PREVIEW</p><h1>{trip.name}</h1><p>{trip.detail}</p><button className="save-button" onClick={onBack}>Add dates & details</button></div></main> }

function NewPlanPage({ onBack, onProfile, onConfirm }) {
  const [destination, setDestination] = useState('Kyoto, Japan')
  const [startDate, setStartDate] = useState('2026-10-12')
  const [endDate, setEndDate] = useState('2026-10-18')
  const [selected, setSelected] = useState([])
  const recommendations = getRecommendations(destination)
  const days = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) || 1)
  const stayBudget = days * 145
  const activityBudget = selected.reduce((total, activity) => total + activity.price, 0)
  const totalBudget = stayBudget + activityBudget
  const toggleActivity = (activity) => setSelected((current) => current.some((item) => item.name === activity.name) ? current.filter((item) => item.name !== activity.name) : [...current, activity])
  const confirmTrip = () => onConfirm({ name: destination || 'Your next adventure', detail: `${days} days · ${selected.length} activities planned`, image: recommendations[0].image })

  return <main className="new-plan-page"><header className="topbar"><button className="brand" onClick={onBack} aria-label="Go to home"><span className="brand-mark">✦</span><span>trippy <i>trotters</i></span></button><nav><button onClick={onBack}>My trips</button><button className="active">Plan a trip</button><button>Inspiration</button></nav><button className="profile-button" onClick={onProfile} aria-label="Edit profile"><img src="https://i.pravatar.cc/100?img=47" alt="Alex Morgan" /><span>Alex</span><b>⌄</b></button></header>
    <section className="plan-intro"><button className="back-link" onClick={onBack}>← Back to trips</button><p className="eyebrow">A NEW STORY TO TELL</p><h1>Where will you<br /><em>go next?</em></h1><p>Set the scene, then make it yours.</p></section>
    <section className="plan-content"><div className="trip-form"><label>Destination<input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="e.g. Kyoto, Japan" /></label><div className="date-fields"><label>Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label>End date<input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} /></label></div></div>
      <div className="recommendation-heading"><div><p className="eyebrow">CURATED FOR YOUR TRIP</p><h2>Things to do in {destination || 'your destination'}</h2></div><span>{days} days</span></div><div className="activity-grid">{recommendations.map((activity) => { const isSelected = selected.some((item) => item.name === activity.name); return <article className={`activity-card ${isSelected ? 'selected' : ''}`} key={activity.name}><img src={activity.image} alt={activity.name} /><div className="activity-card-body"><div><p>{activity.place}</p><h3>{activity.name}</h3><span>{activity.description}</span></div><div className="activity-footer"><b>{activity.price ? `$${activity.price}` : 'Free'}</b><button className="activity-add" onClick={() => toggleActivity(activity)} aria-label={`${isSelected ? 'Remove' : 'Add'} ${activity.name}`}>{isSelected ? '✓' : '+'}</button></div></div></article> })}</div>
      <div className="budget-bar"><div><p className="eyebrow">YOUR ESTIMATED BUDGET</p><h2>${totalBudget.toLocaleString()}</h2><span>Stay, daily essentials & selected activities</span></div><div className="budget-breakdown"><span>Base trip <b>${stayBudget.toLocaleString()}</b></span><span>Activities <b>${activityBudget.toLocaleString()}</b></span></div><button className="confirm-button" onClick={confirmTrip}>Confirm trip <span>↗</span></button></div>
    </section>
  </main>
}

export default App
