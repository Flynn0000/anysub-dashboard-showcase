import { useCallback, useEffect, useState } from 'react'
import Sidebar, { NAV } from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import LegacyFrame from './components/LegacyFrame.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { workspaces } from './data/workspaces.js'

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
    <div className={`app${collapsed ? ' col' : ''}`}>
      <Topbar credits={ws.credits} projectCount={ws.projects.length} onHome={(e) => { e.preventDefault(); navigate('') }} />
      <Sidebar route={route} navigate={navigate} collapsed={collapsed} onToggle={toggle} space={space} onSpace={setSpace} />
      <main className="main">
        {route === '' ? (
          <div className="stage" key={`d${space}`}><Dashboard workspace={ws} navigate={navigate} /></div>
        ) : (
          <LegacyFrame route={route} navigate={navigate} known={KNOWN} />
        )}
      </main>
    </div>
  )
}
