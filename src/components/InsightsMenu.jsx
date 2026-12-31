import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import { BriefDrawer } from './dashboard/InsightDrawers.jsx'
import { BRIEF_ITEMS } from '../data/workspaces.js'

export default function InsightsMenu({ navigate }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const [active, setActive] = useState(null)
  const btn = useRef(null)
  const menu = useRef(null)

  useLayoutEffect(() => {
    if (!open) return undefined
    const place = () => {
      const r = btn.current.getBoundingClientRect()
      const w = 380
      setPos({ top: r.bottom + 10, left: Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w)) })
    }
    place()
    const close = () => setOpen(false)
    const down = (e) => { if (!menu.current?.contains(e.target) && !btn.current.contains(e.target)) close() }
    const key = (e) => e.key === 'Escape' && close()
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <>
      <button type="button" ref={btn} id="open-brief" className="ai-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="ai-mark"><Icon name="spark" size={14} stroke={1.8} /></span>
        AnySub Insights
        <span className="ai-count">{BRIEF_ITEMS.length}</span>
      </button>
      {open && createPortal(
        <div className="ib-menu" ref={menu} role="menu" style={{ top: pos.top, left: pos.left }}>
          <div className="ib-title">Today’s insights</div>
          {BRIEF_ITEMS.map((b, i) => (
            <button key={b.title} type="button" role="menuitem" className="ib-item" onClick={() => { setActive(i); setOpen(false) }}>
              <small>{b.source}</small>
              <strong>{b.title}</strong>
            </button>
          ))}
          <button type="button" className="ib-all" onClick={() => { setActive(0); setOpen(false) }}>Show all insights</button>
        </div>,
        document.body,
      )}
      {active !== null && <BriefDrawer index={active} onClose={() => setActive(null)} navigate={navigate} />}
    </>
  )
}
