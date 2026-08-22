import { useEffect, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Download,
  Globe2,
  LayoutDashboard,
  Map,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const engagementData = [
  { month: 'Jan', users: 18500, sessions: 11000 },
  { month: 'Feb', users: 21400, sessions: 14200 },
  { month: 'Mar', users: 20500, sessions: 15100 },
  { month: 'Apr', users: 24900, sessions: 17400 },
  { month: 'May', users: 28200, sessions: 20400 },
  { month: 'Jun', users: 31500, sessions: 22300 },
  { month: 'Jul', users: 34400, sessions: 25900 },
  { month: 'Aug', users: 38600, sessions: 29400 },
  { month: 'Sep', users: 42100, sessions: 32600 },
  { month: 'Oct', users: 40500, sessions: 31100 },
  { month: 'Nov', users: 46300, sessions: 35400 },
  { month: 'Dec', users: 50400, sessions: 40100 },
]

const tripData = [
  { month: 'Jan', trips: 180 },
  { month: 'Feb', trips: 238 },
  { month: 'Mar', trips: 205 },
  { month: 'Apr', trips: 288 },
  { month: 'May', trips: 321 },
  { month: 'Jun', trips: 350 },
  { month: 'Jul', trips: 398 },
  { month: 'Aug', trips: 430 },
  { month: 'Sep', trips: 462 },
  { month: 'Oct', trips: 507 },
  { month: 'Nov', trips: 551 },
  { month: 'Dec', trips: 594 },
]

const destinations = [
  { city: 'Tokyo', country: 'Japan', trips: '1,284', change: '+12.8%', tone: 'coral', initials: 'TY' },
  { city: 'Lisbon', country: 'Portugal', trips: '1,096', change: '+8.4%', tone: 'blue', initials: 'LS' },
  { city: 'Copenhagen', country: 'Denmark', trips: '982', change: '+6.7%', tone: 'mint', initials: 'CP' },
  { city: 'New York', country: 'United States', trips: '874', change: '+4.2%', tone: 'yellow', initials: 'NY' },
]

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Users', icon: Users },
  { label: 'Trips', icon: Map },
  { label: 'Destinations', icon: Globe2 },
]

function StatCard({ label, value, change, detail, icon: Icon, color, onMore }) {
  return (
    <article className="stat-card">
      <div className="stat-topline">
        <span className={`stat-icon ${color}`}><Icon size={18} strokeWidth={2.2} /></span>
        <span className="stat-label">{label}</span>
        <button className="icon-button tiny" onClick={onMore} aria-label={`More options for ${label}`}><MoreHorizontal size={16} /></button>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-footer"><span className="positive"><ArrowUpRight size={14} /> {change}</span><span>{detail}</span></div>
    </article>
  )
}

function App({ onNormalLogin }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [activeNav, setActiveNav] = useState('Overview')
  const [range, setRange] = useState('Last 12 months')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [rangeOpen, setRangeOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [analytics, setAnalytics] = useState(null)
  const [analyticsError, setAnalyticsError] = useState('')
  const ranges = ['Last 12 months', 'Last 6 months', 'Last 30 days']
  const showNotice = (message) => setNotice(message)

  useEffect(() => {
    if (!authenticated) return undefined
    fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${localStorage.getItem('roamly_token') || ''}` } })
      .then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.error); return result })
      .then(setAnalytics)
      .catch((error) => setAnalyticsError(error.message))
    return undefined
  }, [authenticated])

  useEffect(() => {
    const handleUnwiredActions = (event) => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.classList.contains('text-button')) {
        setActiveNav(button.textContent.includes('report') ? 'Reports' : 'Destinations')
        showNotice(button.textContent.includes('report') ? 'Trips report opened.' : 'All destinations opened.')
      }
      if (button.getAttribute('aria-label') === 'More platform options') showNotice('Platform split menu opened.')
    }
    document.addEventListener('click', handleUnwiredActions)
    return () => document.removeEventListener('click', handleUnwiredActions)
  }, [])

  const chartEngagementData = analytics?.engagement?.length ? analytics.engagement : engagementData
  const chartTripData = analytics?.tripActivity?.length ? analytics.tripActivity : tripData
  const chartDestinations = analytics?.destinations?.length ? analytics.destinations.map((item, index) => ({ ...item, trips: item.trips.toLocaleString(), change: 'Live', tone: ['coral', 'blue', 'mint', 'yellow'][index], initials: item.city.slice(0, 2).toUpperCase() })) : destinations
  const chartPlatforms = analytics?.platforms?.length ? analytics.platforms : [{ name: 'Mobile', value: 64 }, { name: 'Desktop', value: 27 }, { name: 'Tablet', value: 9 }]

  if (!authenticated) {
    const handleLogin = async (event) => {
      event.preventDefault()
      setLoginError('')
      try {
        const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: loginEmail, password: loginPassword }) })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Invalid email or password.')
        localStorage.setItem('roamly_token', result.token)
        localStorage.setItem('roamly_user', JSON.stringify(result.user))
        if (result.user.email === 'admin123@gmail.com') setAuthenticated(true)
        else onNormalLogin?.()
      } catch (error) {
        setLoginError(error.message)
      }
    }

    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="brand"><div className="brand-mark"><Compass size={19} strokeWidth={2.5} /></div><span>TrippyTrotters</span></div>
          <h1>Admin sign in</h1>
          <p>Sign in to access the admin dashboard.</p>
          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} autoComplete="username" required />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} autoComplete="current-password" required />
          {loginError && <p role="alert" className="login-error">{loginError}</p>}
          <button type="submit">Sign in</button>
        </form>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Compass size={19} strokeWidth={2.5} /></div><span>TrippyTrotters</span><button className="mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={19} /></button></div>
        <button className="workspace-switcher" onClick={() => showNotice('You are viewing the TrippyTrotters workspace.')}><div className="workspace-avatar">TT</div><div><strong>TrippyTrotters workspace</strong><span>Admin account</span></div><ChevronDown size={15} /></button>
        <nav className="main-nav" aria-label="Main navigation">
          <span className="nav-heading">Workspace</span>
          {navItems.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); setSidebarOpen(false) }}><Icon size={18} /><span>{label}</span>{label === 'Users' && <em>2</em>}</button>)}
          <span className="nav-heading lower">Manage</span>
          <button className="nav-item" onClick={() => setActiveNav('Reports')}><BarChart3 size={18} /><span>Reports</span></button>
          <button className="nav-item" onClick={() => setActiveNav('Settings')}><Settings size={18} /><span>Settings</span></button>
        </nav>
        <div className="sidebar-bottom"><button className="help-box" onClick={() => showNotice('Help center opened in a new workspace tab.')}><div className="help-icon"><CircleHelp size={18} /></div><div><strong>Need a hand?</strong><span>Visit our help center</span></div><ChevronRight size={16} /></button><button className="profile" onClick={() => showNotice('Profile settings opened.')}><div className="profile-avatar">JP</div><div><strong>Jay Parmar</strong><span>Super admin</span></div><MoreHorizontal size={17} /></button></div>
      </aside>
      {sidebarOpen && <button className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{activeNav}</strong></div><div className="topbar-actions"><button className="icon-button" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={19} /></button><button className="icon-button notification" onClick={() => setNotice(notice ? '' : 'You have 2 new alerts.')} aria-label="Notifications"><Bell size={19} /><i /></button><button className="top-avatar" onClick={() => showNotice('Profile settings opened.')} aria-label="Open profile">JP</button></div></header>
        {searchOpen && <div className="search-popover"><Search size={16} /><input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search dashboard" /><button onClick={() => { setSearchQuery(''); setSearchOpen(false) }} aria-label="Close search"><X size={15} /></button>{searchQuery && <span>Searching for “{searchQuery}”</span>}</div>}
        <div className="page-wrap">
          <section className="page-heading"><div><p className="eyebrow">Saturday, 22 August 2026</p><h1>Good morning, Jay <span>✦</span></h1><p className="subheading">Here’s what’s happening across your travel community.</p></div><div className="heading-actions"><div className="range-control"><button className="date-button" onClick={() => setRangeOpen(!rangeOpen)}><span className="date-dot" />{range}<ChevronDown size={16} /></button>{rangeOpen && <div className="range-menu">{ranges.map((item) => <button key={item} className={range === item ? 'selected' : ''} onClick={() => { setRange(item); setRangeOpen(false); showNotice(`Showing ${item.toLowerCase()}.`) }}>{item}</button>)}</div>}</div><button className="export-button" onClick={() => showNotice('Report is ready to download.')}><Download size={16} /> Export report</button></div></section>
          {notice && <div className="toast"><Activity size={17} /><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={15} /></button></div>}
          {analyticsError && <div className="data-error" role="alert">{analyticsError}</div>}
          {analytics && !analytics.database && <div className="data-error">Database is offline. Showing empty live totals.</div>}
          <section className="stats-grid"><StatCard label="Total users" value={analytics?.metrics.users.total?.toLocaleString() || '—'} change={analytics ? `${analytics.metrics.users.recent} new` : 'Loading'} detail="last 30 days" icon={Users} color="peach" onMore={() => showNotice('Total users menu opened.')} /><StatCard label="Active users" value={analytics?.metrics.users.total?.toLocaleString() || '—'} change="Live" detail="from database" icon={Activity} color="mint" onMore={() => showNotice('Active users menu opened.')} /><StatCard label="Trips created" value={analytics?.metrics.trips.total?.toLocaleString() || '—'} change={analytics ? `${analytics.metrics.trips.recent} new` : 'Loading'} detail="last 30 days" icon={Map} color="lavender" onMore={() => showNotice('Trips created menu opened.')} /><StatCard label="Avg. engagement" value="—" change="Live" detail="analytics" icon={BarChart3} color="yellow" onMore={() => showNotice('Engagement menu opened.')} /></section>
          <section className="chart-grid"><article className="panel engagement-panel"><div className="panel-header"><div><h2>User engagement</h2><p>Unique users and sessions over time</p></div><div className="chart-legend"><span><i className="legend-dot coral" />Users</span><span><i className="legend-dot pale" />Sessions</span></div></div><div className="chart-total"><strong>{analytics?.metrics.users.total?.toLocaleString() || '—'}</strong><span className="positive">Live</span><small>total users</small></div><div className="area-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartEngagementData} margin={{ top: 16, right: 0, left: -22, bottom: 0 }}><defs><linearGradient id="userFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f47967" stopOpacity={0.22} /><stop offset="100%" stopColor="#f47967" stopOpacity={0} /></linearGradient><linearGradient id="sessionFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b8c8d9" stopOpacity={0.16} /><stop offset="100%" stopColor="#b8c8d9" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0f3" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9aa5b1', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9aa5b1', fontSize: 11 }} tickFormatter={(value) => `${value / 1000}k`} /><Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 6px 20px rgba(28,38,48,.12)', fontSize: 12 }} formatter={(value) => [Number(value).toLocaleString(), '']} /><Area type="monotone" dataKey="sessions" stroke="#b8c8d9" strokeWidth={2} fill="url(#sessionFill)" /><Area type="monotone" dataKey="users" stroke="#f47967" strokeWidth={2.5} fill="url(#userFill)" /></AreaChart></ResponsiveContainer></div></article>
            <article className="panel device-panel"><div className="panel-header"><div><h2>Platform split</h2><p>Users by device type</p></div><button className="icon-button tiny" aria-label="More platform options"><MoreHorizontal size={16} /></button></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartPlatforms} innerRadius={62} outerRadius={85} paddingAngle={3} dataKey="value" startAngle={90} endAngle={-270} stroke="none"><Cell fill="#f47967" /><Cell fill="#4e9bd6" /><Cell fill="#f5c867" /></Pie></PieChart></ResponsiveContainer><div className="donut-label"><strong>{chartPlatforms[0].value}%</strong><span>{chartPlatforms[0].name.toLowerCase()}</span></div></div><div className="device-list">{chartPlatforms.map((platform, index) => <div key={platform.name}><span><i className={`legend-dot ${['coral', 'blue', 'yellow-dot'][index]}`} />{platform.name}</span><strong>{platform.value}%</strong></div>)}</div></article>
          </section>
          <section className="lower-grid"><article className="panel trips-panel"><div className="panel-header"><div><h2>Trips created</h2><p>New trips created this year</p></div><button className="text-button">View report <ChevronRight size={15} /></button></div><div className="trip-metric"><strong>{analytics?.metrics.trips.total?.toLocaleString() || '—'}</strong><span className="positive">Live</span><small>from database</small></div><div className="bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartTripData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf0f3" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9aa5b1', fontSize: 11 }} dy={8} /><YAxis hide /><Tooltip cursor={{ fill: '#fff4f1' }} contentStyle={{ border: '0', borderRadius: 8, fontSize: 12 }} /><Bar dataKey="trips" radius={[4, 4, 0, 0]} fill="#f9b5a9" activeBar={{ fill: '#f47967' }} /></BarChart></ResponsiveContainer></div></article>
            <article className="panel destinations-panel"><div className="panel-header"><div><h2>Popular destinations</h2><p>Most visited cities this month</p></div><button className="text-button">View all <ChevronRight size={15} /></button></div><div className="destination-table"><div className="table-head"><span>Destination</span><span>Trips</span><span>Growth</span></div>{chartDestinations.map((item) => <div className="destination-row" key={item.city}><div className="destination-name"><span className={`city-avatar ${item.tone}`}>{item.initials}</span><span><strong>{item.city}</strong><small>{item.country}</small></span></div><strong>{item.trips}</strong><span className="positive growth"><ArrowUpRight size={13} />{item.change}</span></div>)}</div></article>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
