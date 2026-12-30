import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Select from '../components/Select.jsx'
import ScanStatus from '../components/dashboard/ScanStatus.jsx'
import { Delta, Drawer, MetricStrip, PageHeader, Pager, VotePill, CommentPill, ageText, useToast } from '../components/ui.jsx'
import { makeExamples, intents } from '../data/leads.js'

const RANGES = [['Last 24 hours', 24], ['Last 7 days', 168], ['Last 14 days', 336], ['Last 30 days', 720]]
const TABS = ['All leads', 'Needs Attention', 'Unread', 'Saved', 'Tracked', 'Archived']
const SORTS = ['Newest first', 'Oldest first', 'Highest intent', 'Most upvotes', 'Most comments']
const SIGNALS = ['All signals', 'Recommendation request', 'Product interest', 'Competitor mention']
const SOURCES = ['All sources', 'Posts', 'Comments']
const INTENT_OPTS = ['Any intent', 'High intent', 'Medium intent', 'Low intent']
const ALL = 'All projects'
const PAGE = 10
const PREV = { 'LEVEL8 Cases': [60, 0], Firmoo: [6, 4], DDPAI: [64, 6], 'INIU shop': [22, 20], Daybreak: [15, 10], Trailbound: [14, 8] }

const stores = new Map()
function storeFor(space, workspace) {
  if (!stores.has(space)) {
    const projects = workspace.projects.map((p) => ({ n: p.n, l: p.l, tracked: 0 }))
    const items = makeExamples(projects, PREV)
    if (space === 0) items.forEach((x) => { if (x.id === 'l1' || x.id === 'l2') x.saved = true })
    stores.set(space, items)
  }
  return stores.get(space)
}
const needsAttention = (x) => x.waiting && !x.seen && !x.archived
const defaults = () => ({ project: ALL, period: 'Last 7 days', query: '', tab: 'All leads', intent: 'Any intent', source: 'All sources', signal: 'All signals', sort: 'Newest first', filters: false, page: 0 })

function Tag({ x }) { return <span className={`tag tag--${x.intent}`}>{x.intent} intent</span> }

export default function Leads({ workspace, space, navigate }) {
  const toast = useToast()
  const items = storeFor(space, workspace)
  const [, bump] = useState(0)
  const rerender = () => bump((n) => n + 1)
  const [f, setF] = useState(defaults)
  const [selected, setSelected] = useState(() => new Set())
  const [open, setOpen] = useState(null)
  const set = (patch) => { setF((s) => ({ ...s, page: 0, ...patch })); setSelected(new Set()) }

  const hours = RANGES.find((r) => r[0] === f.period)[1]
  const pool = useMemo(() => items.filter((x) => f.project === ALL || x.project === f.project), [items, f.project, items.length])
  const scope = pool.filter((x) => x.hours < hours)
  const prev = pool.filter((x) => x.hours >= hours && x.hours < hours * 2)

  const stats = (arr) => [arr.length, arr.filter((x) => x.intent === 'High').length, arr.filter(needsAttention).length, arr.filter((x) => x.tracked).length]
  const now = stats(scope)
  const old = stats(prev)
  const days = hours / 24

  const q = f.query.trim().toLowerCase()
  const shown = scope.filter((x) =>
    (f.tab === 'Archived' ? x.archived : !x.archived) &&
    (f.tab !== 'Unread' || !x.seen) && (f.tab !== 'Saved' || x.saved) && (f.tab !== 'Tracked' || x.tracked) &&
    (f.tab !== 'Needs Attention' || needsAttention(x)) &&
    (f.intent === 'Any intent' || `${x.intent} intent` === f.intent) &&
    (f.source === 'All sources' || f.source === `${x.kind}s`) && (f.signal === 'All signals' || f.signal === x.signal) &&
    (!q || [x.title, x.body, x.sub, x.project, x.signal].join(' ').toLowerCase().includes(q)))
  const cmp = {
    'Newest first': (a, b) => a.hours - b.hours, 'Oldest first': (a, b) => b.hours - a.hours,
    'Highest intent': (a, b) => intents.indexOf(a.intent) - intents.indexOf(b.intent), 'Most upvotes': (a, b) => b.votes - a.votes, 'Most comments': (a, b) => b.comments - a.comments,
  }[f.sort]
  shown.sort(cmp)
  const pages = Math.ceil(shown.length / PAGE)
  const page = Math.max(0, Math.min(f.page, pages - 1))
  const rows = shown.slice(page * PAGE, (page + 1) * PAGE)

  const reviewed = scope.filter((x) => x.seen).length
  const used = 65 + items.filter((x) => x.seen).length
  const appliedFilters = ['signal', 'source', 'intent'].filter((k) => f[k] !== defaults()[k]).length

  const change = (op, leads, bulk = false) => {
    const on = bulk ? f.tab !== { saved: 'Saved', tracked: 'Tracked', archived: 'Archived' }[op] : !leads[0][op]
    leads.forEach((x) => { x[op] = on })
    setSelected(new Set())
    rerender()
    toast(`${{ saved: on ? 'Saved' : 'Removed from saved', archived: on ? 'Archived' : 'Restored', tracked: on ? 'Tracking started' : 'Tracking stopped' }[op]}${bulk ? ` · ${leads.length}` : ''}`)
  }
  const view = (x) => { x.seen = true; setSelected((s) => { const n = new Set(s); n.delete(x.id); return n }); setOpen(x.id); rerender() }
  const active = open && items.find((x) => x.id === open)

  /* chart */
  const nb = hours === 24 ? 6 : days
  const step = hours / nb
  const labels = Array.from({ length: nb }, (_, i) => {
    if (hours === 24) return ['12 am', '4 am', '8 am', '12 pm', '4 pm', '8 pm'][i]
    const d = new Date(Date.UTC(2026, 10, 18 - nb + i))
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  })
  const values = labels.map((_, i) => scope.filter((x) => Math.floor(x.hours / step) === nb - 1 - i).length)
  const unit = Math.max(1, Math.ceil(Math.max(...values) / 4))
  const top = unit * 4
  const rate = Math.round(scope.length / days)
  const mix = intents.map((t) => scope.filter((x) => x.intent === t).length)
  const projectCounts = workspace.projects.map((p) => [p.n, items.filter((x) => x.project === p.n && x.hours < hours).length]).sort((a, b) => b[1] - a[1])

  const metricItems = ['New leads', 'High-intent leads', 'Threads needing action', 'Tracked threads'].map((label, i) => ({
    label, value: now[i], trend: <Delta cur={now[i]} prev={old[i]} />, caption: `vs previous ${f.period.slice(5)}`,
  }))

  return (
    <div className="page rise lq">
      <PageHeader
        title="Leads Dashboard"
        extra={(
          <div className="quota" title="Resets Dec 6">
            Lead reviews this month <b>{used.toLocaleString('en-US')} / 4,000</b><span className="meter meter--sm"><i style={{ width: `${used / 40}%` }} /></span>
          </div>
        )}
      >
        <ScanStatus />
        <Select variant="page" value={f.project} label="Project" options={[ALL, ...workspace.projects.map((p) => p.n)]} onChange={(v) => set({ project: v })} align="right" />
        <Select variant="page" value={f.period} label="Reporting period" options={RANGES.map((r) => r[0])} onChange={(v) => set({ period: v })} align="right" />
        <button type="button" className="btn btn--primary btn--lg" onClick={() => navigate('projects')}><Icon name="plus" size={16} stroke={2} /> New project</button>
      </PageHeader>

      <MetricStrip items={metricItems} />

      <div className="two-col">
        <section className="panel feed">
          <div className="panel-head"><h2>Conversations</h2><span>{f.project} · {f.period}</span></div>
          <div className="toolbar">
            <label className="search"><Icon name="search" size={17} /><input type="search" placeholder="Search leads + keywords..." aria-label="Search leads" value={f.query} onChange={(e) => set({ query: e.target.value })} /></label>
            <button type="button" className="soft-btn" aria-expanded={f.filters} onClick={() => setF((s) => ({ ...s, filters: !s.filters }))}>Filters{appliedFilters ? ` (${appliedFilters})` : ''}</button>
            <Select variant="soft" value={f.sort} options={SORTS} onChange={(v) => set({ sort: v })} align="right" label="Sort by" />
          </div>
          {f.filters && (
            <div className="facets">
              <Select variant="soft" value={f.intent} options={INTENT_OPTS} onChange={(v) => set({ intent: v })} label="Intent" />
              <Select variant="soft" value={f.signal} options={SIGNALS} onChange={(v) => set({ signal: v })} label="Signal" />
              <Select variant="soft" value={f.source} options={SOURCES} onChange={(v) => set({ source: v })} label="Source" />
              <button type="button" className="link-btn" onClick={() => set({ ...defaults(), project: f.project, period: f.period, filters: true })}>Reset</button>
            </div>
          )}
          <div className="tabs" role="tablist">
            {TABS.map((t) => <button key={t} type="button" role="tab" className="tab" aria-pressed={f.tab === t} onClick={() => set({ tab: t })}>{t}</button>)}
          </div>
          <div className="summary">
            <label>
              <input type="checkbox" aria-label="Select all leads on this page" disabled={!rows.length} checked={selected.size > 0 && selected.size === rows.length} onChange={(e) => setSelected(new Set(e.target.checked ? rows.map((x) => x.id) : []))} />
              {selected.size ? `${selected.size} selected` : `${shown.length} ${shown.length === 1 ? 'lead' : 'leads'}`}
            </label>
            {selected.size > 0 && (
              <div className="ops">
                {[['saved', 'Save'], ['tracked', 'Track'], ['archived', f.tab === 'Archived' ? 'Restore' : 'Archive']].map(([k, t]) => (
                  <button key={k} type="button" className="op" onClick={() => change(k, rows.filter((x) => selected.has(x.id)), true)}>{t}</button>
                ))}
              </div>
            )}
          </div>
          <div className="results">
            {rows.map((x) => (
              <article key={x.id} className="item" onClick={(e) => { if (!e.target.closest('button,input,a')) view(x) }}>
                <input type="checkbox" aria-label={`Select ${x.title}`} checked={selected.has(x.id)} onChange={(e) => setSelected((s) => { const n = new Set(s); e.target.checked ? n.add(x.id) : n.delete(x.id); return n })} />
                <div className="copy">
                  <div className="meta">{!x.seen && <i className="unread" title="Unread" />}<b className="kind">{x.kind} lead</b><strong>{x.sub}</strong> · {ageText(x.hours)} <span className="proj">{x.project}</span></div>
                  <h3><button type="button" onClick={() => view(x)}>{x.title}</button></h3>
                  <p>{x.body}</p>
                  <div className="tags"><Tag x={x} /><span className="signal">{x.signal}</span></div>
                  <div className="actions">
                    <VotePill votes={x.votes} /><CommentPill count={x.comments} />
                    <div className="ops">
                      <button type="button" className={`op${x.saved ? ' is-set' : ''}`} onClick={() => change('saved', [x])}><Icon name="bookmark" size={15} />{x.saved ? 'Saved' : 'Save'}</button>
                      <button type="button" className={`op${x.tracked ? ' is-set' : ''}`} onClick={() => change('tracked', [x])}><Icon name="reply" size={15} />{x.tracked ? 'Tracked' : 'Track'}</button>
                      <button type="button" className="op" onClick={() => change('archived', [x])}><Icon name="doc" size={15} />{x.archived ? 'Restore' : 'Archive'}</button>
                      <button type="button" className="view-lead" onClick={() => view(x)}>View lead <Icon name="chevr" size={13} /></button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            {!rows.length && (
              <div className="empty">
                <h3>{{ Saved: 'No saved leads', Tracked: 'No tracked threads', Archived: 'No archived leads' }[f.tab] || 'No matching leads'}</h3>
                <p>Try another search, date range or filter.</p>
                <button type="button" className="soft-btn" onClick={() => set({ ...defaults(), project: f.project, period: f.period })}>Show all leads</button>
              </div>
            )}
          </div>
          <Pager page={page} pages={pages} onPage={(p) => setF((s) => ({ ...s, page: p }))} label={shown.length ? `${page * PAGE + 1}–${Math.min((page + 1) * PAGE, shown.length)} of ${shown.length}` : ''} />
        </section>

        <aside className="side-col" aria-label="Lead analytics">
          <section className="panel">
            <div className="panel-head"><h2>Lead volume</h2><span>{f.period}</span></div>
            <div className="avg"><b>{scope.length && rate === 0 ? '<1 lead' : `${rate} ${rate === 1 ? 'lead' : 'leads'}`} / day</b><Delta cur={now[0]} prev={old[0]} /></div>
            <div className="bars" style={{ '--n': nb }}>
              {[0, 1, 2, 3, 4].map((i) => <div key={i} className="tick" style={{ top: `${i * 25}%` }}><span>{top - i * unit}</span></div>)}
              {values.map((v, i) => (
                <div key={i} className="bar-col" tabIndex={0} title={`${labels[i]}${hours === 24 ? ' ET' : ''} · ${v} ${v === 1 ? 'lead' : 'leads'}`}>
                  <i style={{ height: `${(100 * v) / top}%` }} />
                  <small>{nb <= 7 || i === 0 || i === nb - 1 || i % 7 === 0 ? labels[i] : ''}</small>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Lead progress</h2><span>{scope.length ? Math.round((reviewed / scope.length) * 100) : 0}% reviewed</span></div>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={scope.length || 1} aria-valuenow={reviewed}><i style={{ width: `${scope.length ? (reviewed / scope.length) * 100 : 0}%` }} /></div>
            <div className="split"><span>To review <b>{scope.length - reviewed}</b></span><span>Reviewed <b>{reviewed}</b></span></div>
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Intent mix</h2></div>
            <div className="stack">
              {mix.map((v, i) => <i key={i} className={`c${i}`} style={{ width: `${scope.length ? (100 * v) / scope.length : 0}%` }} title={`${intents[i]} intent · ${v} (${scope.length ? Math.round((v / scope.length) * 100) : 0}%)`} />)}
            </div>
            <div className="legend">
              {intents.map((t, i) => (
                <button key={t} type="button" aria-pressed={f.intent === `${t} intent`} onClick={() => set({ intent: f.intent === `${t} intent` ? 'Any intent' : `${t} intent`, filters: true })}>
                  <i className={`c${i}`} />{t} <b>{mix[i]}</b>
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Leads by project</h2><span>{projectCounts.length} projects</span></div>
            {projectCounts.map(([name, v]) => (
              <button key={name} type="button" className="proj-row" aria-pressed={f.project === name} onClick={() => set({ project: f.project === name ? ALL : name })}>
                {name}<span className="meter meter--sm"><i style={{ width: `${(100 * v) / Math.max(1, projectCounts[0][1])}%` }} /></span><b>{v}</b>
              </button>
            ))}
          </section>
        </aside>
      </div>

      {active && (
        <Drawer
          title="Lead details"
          subtitle={`${active.sub} · ${ageText(active.hours)} · ${active.project}`}
          onClose={() => setOpen(null)}
          footer={(<><button type="button" className="btn" onClick={() => setOpen(null)}>Back to leads</button><button type="button" className="btn btn--primary" onClick={() => navigate('reply')}><Icon name="reply" size={16} /> Draft Native Reply</button></>)}
        >
          <section className="source-card">
            <h3 className="muted-h">{active.kind} lead</h3>
            <h3 className="detail-title">{active.title}</h3>
            <blockquote>{active.body}</blockquote>
            <div className="meta">{active.votes} upvotes · {active.comments} comments · <a href={`https://www.reddit.com/${active.sub}/search/?q=${encodeURIComponent(active.title)}&restrict_sr=1`} target="_blank" rel="noopener noreferrer">Search on Reddit <Icon name="chevr" size={12} /></a></div>
            <div className="tool-row">
              {[['saved', 'Save', 'Saved'], ['tracked', 'Track', 'Tracked'], ['archived', 'Archive', 'Restore']].map(([k, off, on]) => (
                <button key={k} type="button" className="soft-btn" aria-pressed={!!active[k]} onClick={() => { change(k, [active]); if (k === 'archived') setOpen(null) }}>{active[k] ? on : off}</button>
              ))}
              <button type="button" className="soft-btn" onClick={() => { navigator.clipboard?.writeText(`${location.href.split('#')[0]}#/leads`); toast('Lead link copied') }}>Copy link</button>
            </div>
          </section>
          <section className="source-card">
            <h3 className="with-icon"><Icon name="spark" size={17} /> Why this is a lead</h3>
            <p>{active.why || 'The author is asking the community for a recommendation.'}</p>
            <div className="reason"><div>Intent</div><Tag x={active} /><span>{active.intentCopy || { High: 'Actively considering a purchase.', Medium: 'Comparing options before deciding.', Low: 'Exploring the topic without a clear timeline.' }[active.intent]}</span></div>
            <div className="reason"><div>Signal</div><b className="signal">{active.signal}</b><span>{active.signalCopy || 'The author is asking about a specific product or feature.'}</span></div>
            <div className="next"><h3>Suggested next step</h3><p>{active.next || 'Check the community rules and answer the specific question with verified product details. Disclose your affiliation.'}</p></div>
          </section>
        </Drawer>
      )}
    </div>
  )
}
