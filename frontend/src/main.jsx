import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import Admin from './admin.jsx'
import Login from './login.jsx'
import NormalApp from './App.jsx'
import './index.css'

export function Root() {
  const [page, setPage] = useState('login')
  if (page === 'admin') return <Admin />
  if (page === 'normal') return <NormalApp />
  return <Login onAdminLogin={() => setPage('admin')} onNormalLogin={() => setPage('normal')} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
