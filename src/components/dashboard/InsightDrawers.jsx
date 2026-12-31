import { useState } from 'react'
import Icon from '../Icon.jsx'
import { Drawer, Modal, useToast } from '../ui.jsx'
import { ALERT_ACTIONS, alertExamples, dailyExamples, briefExamples } from '../../data/insights.js'
import { BRIEF_ITEMS, HEAT_COMMUNITIES } from '../../data/workspaces.js'

const savedKeys = new Set()
const redditLink = (sub, q) => `https://www.reddit.com/r/${encodeURIComponent(sub.replace(/^r\//, ''))}/search/?q=${encodeURIComponent(q)}&restrict_sr=1`

function useSave(key) {
  const toast = useToast()
  const [, bump] = useState(0)
  return [savedKeys.has(key), () => {
    savedKeys.has(key) ? savedKeys.delete(key) : savedKeys.add(key)
    bump((n) => n + 1)
    toast(savedKeys.has(key) ? 'Insight saved' : 'Insight removed from saved')
  }]
}

function SourceLink({ sub, q }) {
  return <a className="reddit-search" href={redditLink(sub, q)} target="_blank" rel="noopener noreferrer">Search on Reddit</a>
}

/** Drawer opened from a "Needs attention today" row. */
export function ConversationDrawer({ item, onClose, navigate }) {
  const [kind, title, project, when] = item
  const example = alertExamples[title]
  const sub = example?.sub || HEAT_COMMUNITIES[project]?.[0] || 'r/reddit'
  const action = ALERT_ACTIONS[title] || 'Review the relevant conversation and provide helpful guidance if appropriate.'
  const why = example?.why || 'The example is relevant to the monitored conversation.'
  const label = kind === 'risk' ? 'Risk alert' : kind === 'lead' ? 'Lead opportunity' : 'Brand mention'
  const [saved, toggle] = useSave(`${kind}:${title}`)
  return (
    <Drawer
      title={title}
      subtitle={`${project} · ${sub} · ${label}`}
      onClose={onClose}
      footer={(<><button type="button" className="btn" aria-pressed={saved} onClick={toggle}>{saved ? 'Saved' : 'Save insight'}</button><button type="button" className="btn btn--primary" onClick={() => { onClose(); navigate('reply') }}><Icon name="reply" size={16} /> Draft Native Reply</button></>)}
    >
      <section className="source-card">
        <div className="source-heading"><h3>Source conversation</h3></div>
        {example ? <blockquote>{example.excerpt}</blockquote> : <p>{title}</p>}
        <SourceLink sub={sub} q={title} />
        <span className="visually-hidden">{when}</span>
      </section>
      <section className="insight-section">
        <h3>{kind === 'risk' ? 'Why this needs attention' : 'Why this is relevant'}<span className="ai-label">AI interpretation</span></h3>
        <p>{why}</p>
      </section>
      <section className="recommended-action"><h3>Recommended action</h3><p>{action}</p></section>
      <p className="insight-demo-note">Illustrative conversation. Reddit links search for similar public discussions.</p>
    </Drawer>
  )
}

/** Drawer for the AnySub Insights dropdown / "Show all insights". */
export function BriefDrawer({ index, onClose, navigate }) {
  const [i, setI] = useState(index)
  const toast = useToast()
  const item = BRIEF_ITEMS[i]
  const project = item.source.split(' · ')[0]
  const sub = item.source.split(' · ')[1]
  const ex = dailyExamples[project]
  const brief = briefExamples[project]
  const [saved, toggle] = useSave(`brief:${project}`)
  const copy = (text, msg) => { navigator.clipboard?.writeText(text); toast(msg) }
  return (
    <Drawer
      title={ex?.title || item.title}
      subtitle={`${project} · ${ex?.sub || sub} · ${ex?.tag || 'Insight'}`}
      onClose={onClose}
      footer={(<><button type="button" className="btn" aria-pressed={saved} onClick={toggle}>{saved ? 'Saved' : 'Save insight'}</button><button type="button" className="btn btn--primary" onClick={() => { onClose(); navigate('reply') }}><Icon name="reply" size={16} /> Draft Native Reply</button></>)}
    >
      <div className="seg" role="tablist" aria-label="Insights">
        {BRIEF_ITEMS.map((b, k) => <button key={b.title} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}>{b.source.split(' · ')[0]}</button>)}
      </div>
      <section className="insight-section"><h3>What changed<span className="ai-label">AI interpretation</span></h3><p>{ex?.change || brief?.finding || item.title}</p></section>
      <section className="recommended-action"><h3>Recommended action</h3><p>{ex?.action || item.action}</p></section>
      {ex?.sources && (
        <section className="source-card">
          <div className="source-heading"><h3>Source conversations</h3></div>
          {ex.sources.map(([t, text, when]) => (
            <div key={t} className="src-row"><strong>{t}</strong><blockquote>{text}</blockquote><small>{when}</small></div>
          ))}
          <SourceLink sub={ex.sub || sub} q={ex.sources[0][0]} />
        </section>
      )}
      {ex?.reply && (
        <section className="insight-section">
          <h3>Suggested reply</h3><p className="pre">{ex.reply}</p>
          <button type="button" className="soft-btn" onClick={() => copy(ex.reply, 'Reply copied')}>Copy reply</button>
        </section>
      )}
      {ex?.post && (
        <section className="insight-section">
          <h3>Suggested post</h3><p className="pre">{ex.post}</p>
          <button type="button" className="soft-btn" onClick={() => copy(ex.post, 'Post copied')}>Copy post</button>
        </section>
      )}
      <p className="insight-demo-note">Illustrative conversation. Nothing is posted automatically.</p>
    </Drawer>
  )
}

/** Modal opened by clicking a project row. */
export function ProjectModal({ project, paused, onClose, onActivity }) {
  return (
    <Modal title={project.n} onClose={onClose} footer={<button type="button" className="btn btn--primary btn--block" onClick={() => { onClose(); setTimeout(onActivity, 200) }}>View activity</button>}>
      <div className="project-summary"><span className={`dl-status${paused ? ' off' : ''}`}><i /></span><span>{project.c}</span><em>{paused ? 'Paused' : 'Active'}</em></div>
      <div className="project-summary-stats"><div><small>Total leads</small><strong>{project.l}</strong></div><div><small>Brand mentions</small><strong>{project.m}</strong></div></div>
      <div className="fld"><label>Monitored keywords</label><div className="project-keywords">{(project.kw || []).map((k) => <span key={k}>{k}</span>)}</div></div>
    </Modal>
  )
}
