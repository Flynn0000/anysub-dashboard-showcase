import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import Sidebar, { NAV } from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import LegacyFrame from './components/LegacyFrame.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { ToastProvider } from './components/ui.jsx'
import { workspaces } from './data/workspaces.js'

const Leads = lazy(() => import('./pages/Leads.jsx'))
const Mentions = lazy(() => import('./pages/Mentions.jsx'))
const Threads = lazy(() => import('./pages/Threads.jsx'))
const NATIVE = { leads: Leads, mentions: Mentions, threads: Threads }
const KNOWN = NAV.map((n) => n.route).filter(Boolean)

function parseRoute() {
  const h = window.location.hash.replace(/^#\/?/, '').split('/')[0]
  return KNOWN.includes(h) ? h : ''
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)
  const [space, setSpace] = useState(0)
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('anysub-dashboard-sidebar') !== '0' } catch { return true }
  })

  useEffect(() => {
    const on = () => setRoute(parseRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const navigate = useCallback((r) => {
    const next = r ? `#/${r}` : '#/'
    if (window.location.hash !== next) window.location.hash = next
    else setRoute(r)
  }, [])

  const toggle = () => setCollapsed((c) => {
    try { localStorage.setItem('anysub-dashboard-sidebar', c ? '0' : '1') } catch { /* noop */ }
    return !c
  })

  const ws = workspaces[space]
  return (
    <ToastProvider>
    <div className={`app${collapsed ? ' col' : ''}`}>
      <Topbar credits={ws.credits} projectCount={ws.projects.length} onHome={(e) => { e.preventDefault(); navigate('') }} />
      <Sidebar route={route} navigate={navigate} collapsed={collapsed} onToggle={toggle} space={space} onSpace={setSpace} />
      <main className="main">
        {route === '' ? (
          <div className="stage" key={`d${space}`}><Dashboard workspace={ws} navigate={navigate} /></div>
        ) : NATIVE[route] ? (() => {
          const Page = NATIVE[route]
          return <div className="stage" key={`${route}${space}`}><Suspense fallback={<div className="page-loading" />}><Page workspace={ws} space={space} navigate={navigate} /></Suspense></div>
        })() : (
          <LegacyFrame route={route} navigate={navigate} known={KNOWN} />
        )}
      </main>
    </div>
    </ToastProvider>
  )
}
