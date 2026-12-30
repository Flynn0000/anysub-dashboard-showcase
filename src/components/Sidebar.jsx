import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import useDismiss from './useDismiss.js'
import { workspaces } from '../data/workspaces.js'

export const NAV = [
  { group: 0, route: '', label: 'Dashboard', icon: 'dash' },
  { group: 1, route: 'leads', label: 'Leads', icon: 'leads', badge: '4' },
  { group: 1, route: 'mentions', label: 'Brand Mentions', icon: 'at' },
  { group: 1, route: 'threads', label: 'Threads Tracker', icon: 'threads' },
  { group: 1, route: 'saved', label: 'Saved', icon: 'bookmark' },
  { group: 1, route: 'projects', label: 'Projects', icon: 'folder' },
  { group: 2, route: 'post', label: 'Reddit Native Post', icon: 'pen' },
  { group: 2, route: 'reply', label: 'Reddit Native Reply', icon: 'reply' },
  { group: 2, route: 'blueprint', label: 'Post Blueprint', icon: 'blueprint' },
  { group: 3, route: 'find', label: 'Find Subreddits', icon: 'search' },
]

export default function Sidebar({ route, navigate, collapsed, onToggle, space, onSpace }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useDismiss(open, () => setOpen(false), [root])
  const ws = workspaces[space]
  let lastGroup = 0
  return (
    <aside className="side" aria-label="Primary">
      <div className="side-bg" />
      <button type="button" className="side-toggle" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        <Icon name={collapsed ? 'chevr' : 'chevl'} size={14} stroke={2} />
      </button>
      <nav className="side-nav">
        {NAV.map((item) => {
          const divider = item.group !== lastGroup
          lastGroup = item.group
          const on = route === item.route
          return (
            <div key={item.route || 'dashboard'} className="side-item">
              {divider && <hr className="side-rule" />}
              <button type="button" className={`ni${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined} onClick={() => navigate(item.route)} title={collapsed ? item.label : undefined}>
                <Icon name={item.icon} size={19} stroke={1.65} />
                <span className="nl">{item.label}</span>
                {item.badge && <span className="ni-badge">{item.badge}</span>}
              </button>
            </div>
          )
        })}
      </nav>
      <div className="side-foot" ref={root}>
        {open && (
          <div className="ws-menu" role="menu">
            {workspaces.map((w, i) => (
              <button key={w.name} type="button" role="menuitemradio" aria-checked={i === space} onClick={() => { onSpace(i); setOpen(false) }}>
                <span className="ws-avatar">{w.initials}</span>
                <span className="ws-name">{w.name}</span>
                {i === space && <Icon name="check" size={15} />}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="ws-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span className="ws-avatar">{ws.initials}</span>
          <span className="ws-name">{ws.name}</span>
          <Icon name="chev" size={14} className="ws-chev" />
        </button>
      </div>
    </aside>
  )
}
