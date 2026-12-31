import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../Icon.jsx'
import useDismiss from '../useDismiss.js'
import { Trend } from './MetricCards.jsx'

const SENT_TIPS = { pos: 'Positive', neu: 'Neutral', neg: 'Negative' }

function sentiment(project) {
  const [pos, neg] = project.se
  if (!project.l && !project.m) return null
  if (project.n === 'LEVEL8 Cases') return null
  const seed = project.n.length
  const p = pos ? 14 + (seed % 5) * 3 : 0
  const n = neg ? 12 + (seed % 3) * 3 : 0
  return { pos: p, neg: n, neu: 100 - p - n }
}

function SentimentBar({ project }) {
  const s = sentiment(project)
  if (!s) {
    return (
      <div className="dl-sent">
        <div className="dl-sent-track"><i className="neu" style={{ width: '100%', opacity: 0.45 }} /></div>
        <span className="dl-sent-label">No activity</span>
      </div>
    )
  }
  const dominant = s.neu >= s.pos && s.neu >= s.neg ? 'Mixed' : s.pos > s.neg ? 'Positive' : 'Negative'
  return (
    <div className="dl-sent">
      <div className="dl-sent-track" role="img" aria-label={`Positive ${s.pos}%, neutral ${s.neu}%, negative ${s.neg}%`}>
        {['pos', 'neu', 'neg'].map((k) => (
          <i key={k} className={k} style={{ width: `${s[k]}%` }} title={`${SENT_TIPS[k]} ${s[k]}%`} />
        ))}
      </div>
      <span className="dl-sent-label">{dominant}</span>
    </div>
  )
}

function ActionMenu({ project, paused, anchor, onClose, onTogglePause, navigate, focusProject, onOpenProject }) {
  const ref = useRef(null)
  useDismiss(true, onClose, [ref, anchor])
  const rect = anchor.current.getBoundingClientRect()
  const run = (fn) => () => { onClose(); fn() }
  const items = [
    ['eye', 'Open project overview', () => onOpenProject(project)],
    ['doc', 'Intelligence report', () => navigate('projects')],
    ['chart', 'View leads', () => navigate('leads')],
    ['at', 'View mentions', () => navigate('mentions')],
    ['grid', 'Best times to engage', () => focusProject(project.n, 'heat')],
    [paused ? 'play' : 'pause', paused ? 'Resume monitoring' : 'Pause monitoring', onTogglePause],
  ]
  return createPortal(
    <div className="project-action-menu" ref={ref} role="menu" style={{ top: rect.bottom + 6, left: Math.max(12, rect.right - 232) }}>
      <div className="project-menu-title">{project.n}</div>
      {items.map(([icon, text, fn], i) => (
        <button key={text} type="button" role="menuitem" className={i === items.length - 1 ? 'separated' : ''} onClick={run(fn)}>
          <Icon name={icon} size={16} /> <span>{text}</span>
        </button>
      ))}
    </div>,
    document.body,
  )
}

function Row({ project, paused, togglePause, navigate, focusProject, onOpenProject }) {
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  const isPaused = paused.has(project.n)
  return (
    <tr onClick={() => onOpenProject(project)} className={isPaused ? 'is-paused' : ''}>
      <td><span className="dl-pname">{project.n}</span></td>
      <td className="c"><span className={`dl-status${isPaused ? ' off' : ''}`} title={isPaused ? 'Monitoring paused' : 'Monitoring active'}><i /></span></td>
      <td className="c"><div className="dl-total"><b className="dl-total-value">{project.l}</b><Trend dir={project.lt[0]} pct={project.lt[1]} /></div></td>
      <td className="c"><div className="dl-total"><b className="dl-total-value">{project.m}</b><Trend dir={project.mt[0]} pct={project.mt[1]} /></div></td>
      <td className="c"><SentimentBar project={project} /></td>
      <td className="c"><span className="dl-count">{project.tracked}</span></td>
      <td className="c" onClick={(e) => e.stopPropagation()}>
        <button type="button" ref={btn} className="project-action-button" aria-haspopup="menu" aria-expanded={open} aria-label={`Actions for ${project.n}`} onClick={() => setOpen((o) => !o)}>
          <Icon name="more" size={17} stroke={2.4} />
        </button>
        {open && <ActionMenu project={project} paused={isPaused} anchor={btn} onClose={() => setOpen(false)} onTogglePause={() => togglePause(project.n)} navigate={navigate} focusProject={focusProject} onOpenProject={onOpenProject} />}
      </td>
    </tr>
  )
}

export default function ProjectsTable({ projects, paused, setPaused, navigate, focusProject, onOpenProject }) {
  const togglePause = (name) => setPaused((s) => {
    const next = new Set(s)
    next.has(name) ? next.delete(name) : next.add(name)
    return next
  })
  return (
    <>
      <div className="dl-cardhead">
        <h2 className="dl-h2">Projects overview</h2>
        <span className="dl-cardmeta">{projects.length} projects</span>
      </div>
      <div className="dl-tablewrap">
        <table className="dl-table">
          <thead>
            <tr>
              <th>Project</th><th className="c">Status</th><th className="c">Total Leads</th><th className="c">Brand Mentions</th>
              <th className="c">Sentiment</th><th className="c">Tracked</th><th className="c">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <Row key={p.n} project={p} paused={paused} togglePause={togglePause} navigate={navigate} focusProject={focusProject} onOpenProject={onOpenProject} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
