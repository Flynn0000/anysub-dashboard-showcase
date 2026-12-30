import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'

/* ---------- toast ---------- */
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState('')
  const timer = useRef(0)
  const show = useCallback((m) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), 2400)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && createPortal(<div className="toast" role="status">{msg}</div>, document.body)}
    </ToastCtx.Provider>
  )
}

/* ---------- drawer ---------- */
export function Drawer({ title, subtitle, onClose, children, footer }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div className="drawer-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer drawer--wide" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="drawer-sub">{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button>
        </div>
        <div className="drawer-body">{children}</div>
        {footer && <div className="drawer-foot">{footer}</div>}
      </aside>
    </div>,
    document.body,
  )
}

/* ---------- modal ---------- */
export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="drawer-head"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button></div>
        <div className="modal-body">{children}</div>
        {footer && <div className="drawer-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------- page header ---------- */
export function PageHeader({ title, desc, extra, children }) {
  return (
    <div className="dl-head pg-head">
      <div className="pg-heading">
        <h1 className="dl-title">{title}</h1>
        {desc && <p className="pg-desc">{desc}</p>}
        {extra}
      </div>
      <div className="dl-actions">{children}</div>
    </div>
  )
}

/* ---------- metric strip ---------- */
export function MetricStrip({ items, onPick }) {
  return (
    <div className="dl-metrics" role="list">
      {items.map((m) => {
        const Tag = onPick ? 'button' : 'div'
        return (
          <Tag key={m.label} type={onPick ? 'button' : undefined} className="dl-metric" role="listitem" aria-pressed={onPick ? !!m.active : undefined} onClick={onPick ? () => onPick(m) : undefined} title={m.tip}>
            <span className="dl-metric-label">{m.label}</span>
            <span className="dl-metric-row"><span className="dl-number">{m.value}</span>{m.trend}</span>
            <span className="dl-vs">{m.caption}</span>
          </Tag>
        )
      })}
    </div>
  )
}

export function Delta({ cur, prev, lowerIsBetter }) {
  if (!prev) return cur ? <span className="dl-trend dl-trend--up">↑ {cur} new</span> : <span className="dl-trend dl-trend--flat">0%</span>
  const pct = Math.round(((cur - prev) / prev) * 1000) / 10
  if (!pct) return <span className="dl-trend dl-trend--flat">0%</span>
  const good = lowerIsBetter ? pct < 0 : pct > 0
  return <span className={`dl-trend ${good ? 'dl-trend--up' : 'dl-trend--down'}`}>{pct > 0 ? '↑' : '↓'} {Math.abs(pct)}%</span>
}

/* ---------- reddit style pills ---------- */
export function VotePill({ votes }) {
  return (
    <span className="rd-vote" title={`${votes} upvotes`}>
      <Icon name="arrowup" size={15} stroke={2} /><b>{votes}</b><Icon name="arrowdown" size={15} stroke={2} />
    </span>
  )
}
export function CommentPill({ count }) {
  return <span className="rd-comments" title={`${count} comments`}><Icon name="threads" size={15} stroke={1.9} /><b>{count}</b></span>
}

/* ---------- interactive donut ---------- */
export function Donut({ parts, size = 132, thickness = 20, center, selected, onSelect }) {
  const [hot, setHot] = useState(-1)
  const total = parts.reduce((a, p) => a + p.value, 0)
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let acc = 0
  const shown = hot >= 0 ? hot : selected >= 0 ? selected : 0
  const pct = total ? Math.round((parts[shown].value / total) * 100) : 0
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ width: size, height: size }} onMouseLeave={() => setHot(-1)}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(', ')}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e4eeed" strokeWidth={thickness} />
          {total > 0 && parts.map((p, i) => {
            const len = (p.value / total) * c
            const el = (
              <circle
                key={p.label}
                cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={p.color}
                strokeWidth={hot === i ? thickness + 3 : thickness}
                strokeDasharray={`${Math.max(0, len - 1.5)} ${c}`}
                strokeDashoffset={-acc}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ opacity: hot >= 0 && hot !== i ? 0.4 : 1, transition: 'opacity .15s, stroke-width .15s', cursor: onSelect ? 'pointer' : 'default' }}
                onMouseEnter={() => setHot(i)}
                onClick={() => onSelect && onSelect(i)}
              >
                <title>{`${p.label}: ${p.value} (${Math.round((p.value / total) * 100)}%)`}</title>
              </circle>
            )
            acc += len
            return el
          })}
        </svg>
        <div className="donut-center"><strong>{center ? center(shown, pct) : `${pct}%`}</strong><small>{parts[shown].label}</small></div>
      </div>
      <ul className="donut-legend">
        {parts.map((p, i) => (
          <li key={p.label}>
            <button type="button" className={hot === i ? 'is-hot' : ''} aria-pressed={selected === i} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(-1)} onClick={() => onSelect && onSelect(i)}>
              <i style={{ background: p.color }} /><span>{p.label}</span><b>{p.display ?? p.value}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const ageText = (h) => (h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`)

export function Pager({ page, pages, onPage, label }) {
  if (pages <= 1) return label ? <div className="pager"><span>{label}</span></div> : null
  return (
    <div className="pager">
      <span>{label}</span>
      <div>
        <button type="button" className="soft-btn" disabled={page === 0} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" className="soft-btn" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  )
}
