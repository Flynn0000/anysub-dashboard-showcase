import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import useDismiss from './useDismiss.js'
import logo from '../assets/logo-full.png'
import { NOTICES, PLAN_LIMITS } from '../data/workspaces.js'

function Credits({ credits, projectCount }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useDismiss(open, () => setOpen(false), [root])
  const used = 1 - credits / 7500
  return (
    <div className="pop-wrap" ref={root}>
      <button type="button" className="top-usage" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="usage-plan">Growth</span>
        <Icon name="bolt" size={15} />
        <span>{credits.toLocaleString()} credits</span>
      </button>
      {open && (
        <div className="pop pop--credits" role="dialog" aria-label="Plan and credits">
          <h3>Plan and credits</h3>
          <div className="credit-row"><b>{credits.toLocaleString()}</b><span>credits left</span></div>
          <div className="meter"><i style={{ width: `${Math.round(Math.min(1, Math.max(0.05, used)) * 100)}%` }} /></div>
          <h4>Plan limits</h4>
          <ul className="limits">
            {PLAN_LIMITS(projectCount).map(([label, val, ratio]) => (
              <li key={label}>
                <div><span>{label}</span><b>{val}</b></div>
                <div className="meter meter--sm"><i style={{ width: `${Math.max(3, Math.round(ratio * 100))}%` }} /></div>
              </li>
            ))}
          </ul>
          <div className="pop-actions">
            <button type="button" className="btn btn--ghost">Manage billing</button>
            <button type="button" className="btn btn--primary">Upgrade plan</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Notifications() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('All')
  const [read, setRead] = useState(() => new Set())
  const root = useRef(null)
  useDismiss(open, () => setOpen(false), [root])
  const list = NOTICES.filter((n) => tab === 'All' || n.kind === tab)
  const unread = NOTICES.filter((n) => !read.has(n.id)).length
  return (
    <div className="pop-wrap" ref={root}>
      <button type="button" className="icon-btn" id="bell" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="bell" size={17} />
        {unread > 0 && <span className="pill-badge">{unread}</span>}
      </button>
      {open && (
        <div className="pop pop--notices" role="dialog" aria-label="Notifications">
          <div className="pop-head"><h3>Notifications</h3><button type="button" className="link-btn" onClick={() => setRead(new Set(NOTICES.map((n) => n.id)))}>Mark all read</button></div>
          <div className="chips" role="tablist">
            {['All', 'General', 'Leads', 'Brand mentions'].map((t) => (
              <button key={t} type="button" role="tab" className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          <ul className="notice-list" key={tab}>
            {list.map((n) => (
              <li key={n.id} className={read.has(n.id) ? '' : 'unread'}>
                <button type="button" onClick={() => setRead((r) => new Set(r).add(n.id))}>
                  <strong>{n.title}</strong>
                  <small>{n.meta}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function Topbar({ credits, projectCount, onHome }) {
  return (
    <header className="top">
      <a className="hlogo" href="#/" onClick={onHome} aria-label="AnySub home"><img src={logo} alt="anysub" /></a>
      <div className="spacer" />
      <Credits credits={credits} projectCount={projectCount} />
      <Notifications />
      <button type="button" className="top-account" aria-label="Account">MW</button>
    </header>
  )
}
