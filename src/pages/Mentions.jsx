import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Select from '../components/Select.jsx'
import ScanStatus from '../components/dashboard/ScanStatus.jsx'
import { Delta, Donut, Drawer, MetricStrip, PageHeader, VotePill, CommentPill, ageText, useToast } from '../components/ui.jsx'
import DATA from '../data/mentions.json'

const PERIODS = { 'Last 24 Hours': 1, 'Last 7 Days': 7, 'Last 14 Days': 14, 'Last 30 Days': 30 }
const VIEWS = ['All', 'Unread', 'Saved', 'Tracked', 'Archived']
const SORTS = ['Newest First', 'Oldest First', 'Most Engagement']
const SENTS = ['Positive', 'Neutral', 'Negative']
const SENT_COLORS = ['#1fbf8f', '#7aa2d6', '#f0617a']
const KW_COLORS = ['#078289', '#65a69f', '#94c5bc', '#c1dcd5']
const CLOCK = Date.UTC(2026, 11, 18, 17)
const fmtDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' })
const fmtHour = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: true })
const dateAt = (h, f = fmtDay) => f.format(new Date(CLOCK - h * 3600000))
const share = (n, t) => (t ? Math.round((n / t) * 100) : 0)

const stores = new Map()
function storeFor(space, workspace) {
  if (!stores.has(space)) {
    const projects = space === 0 ? DATA.projects.map((p) => ({ ...p })) : []
    workspace.projects.forEach((p) => {
      if (!projects.some((x) => x.name === p.n || (x.name === 'INUI' && p.n === 'INIU shop'))) projects.push({ name: p.n, topics: [], competitors: [], subs: [], empty: true })
    })
    const mentions = space === 0 ? DATA.mentions : []
    const first = projects[0]
    stores.set(space, {
      projects, mentions,
      state: { project: first.name, mode: 'Brand', competitor: first.competitors[0], date: 'Last 7 Days', view: 'All', sort: 'Newest First', query: '', metric: '', sentiment: '', community: '', keyword: '', page: 1 },
      read: new Set(), saved: new Set(space === 0 && mentions[0] ? [mentions[0].id] : []), tracked: new Set(), archived: new Set(), drafts: new Map(),
    })
  }
  return stores.get(space)
}

export default function Mentions({ workspace, space, navigate }) {
  const toast = useToast()
  const store = storeFor(space, workspace)
  const { projects, mentions, read, saved, tracked, archived } = store
  const [s, setS] = useState(store.state)
  const [, bump] = useState(0)
  const rerender = () => bump((n) => n + 1)
  const [selected, setSelected] = useState(() => new Set())
  const [openId, setOpenId] = useState(null)
  const [composer, setComposer0] = useState(null)
  const [swap, setSwap] = useState(false)
  const setComposer = (v) => { setSwap(true); setComposer0(v) }
  const [expanded, setExpanded] = useState(false)
  const patch = (p) => setS((cur) => { const n = { ...cur, ...p }; store.state = n; return n })

  const project = projects.find((p) => p.name === s.project) || projects[0]
  const mode = project.competitors.length ? s.mode : 'Brand'
  const target = mode === 'Brand' ? s.project : s.competitor
  const days = PERIODS[s.date]
  const win = days * 24
  const resetFeed = { metric: '', sentiment: '', community: '', keyword: '', query: '', view: 'All', sort: 'Newest First', page: 1 }

  const upd = (key, value) => {
    setSelected(new Set())
    if (key === 'project') { const p = projects.find((x) => x.name === value); patch({ project: value, competitor: p.competitors[0], mode: 'Brand', ...resetFeed }) }
    else if (['mode', 'competitor', 'date'].includes(key)) patch({ [key]: value, ...resetFeed, ...(key === 'mode' && value === 'Competitor' && !s.competitor ? { competitor: project.competitors[0] } : {}) })
    else patch({ [key]: value, page: 1 })
  }
  const filterBy = (key, value) => { patch({ [key]: s[key] === value ? '' : value, page: 1 }); setSelected(new Set()) }

  const scoped = (prev = false) => mentions.filter((m) => m.project === s.project && m.target === target && (prev ? m.hours > win && m.hours <= win * 2 : m.hours <= win))
  const rows = useMemo(scoped, [mentions, s.project, target, win])
  const prevRows = useMemo(() => scoped(true), [mentions, s.project, target, win])
  const isTracked = (m) => tracked.has(m.threadId)

  const visible = rows.filter((m) => {
    const arch = archived.has(m.id)
    if (s.view === 'Archived' ? !arch : arch) return false
    if (s.view === 'Unread' && read.has(m.id)) return false
    if (s.view === 'Saved' && !saved.has(m.id)) return false
    if (s.view === 'Tracked' && !isTracked(m)) return false
    if (s.metric === 'Posts' && m.source !== 'Post') return false
    if (s.metric === 'Comments' && m.source !== 'Comment') return false
    if (s.metric === 'attention' && !m.needsReply) return false
    if (s.sentiment && m.sentiment !== s.sentiment) return false
    if (s.community && m.sub !== s.community) return false
    if (s.keyword && m.keyword !== s.keyword) return false
    return [m.title, m.body, m.sub, m.topic, m.signal, m.keyword, m.target].join(' ').toLowerCase().includes(s.query.toLowerCase())
  }).sort((a, b) => (s.sort === 'Oldest First' ? b.hours - a.hours : s.sort === 'Most Engagement' ? b.votes + b.comments - (a.votes + a.comments) || a.hours - b.hours : a.hours - b.hours))

  const pages = Math.max(1, Math.ceil(visible.length / 10))
  const page = Math.min(s.page, pages)
  const pageRows = visible.slice((page - 1) * 10, page * 10)

  /* chart groups */
  const bins = days === 1 ? 6 : days === 7 ? 7 : days === 14 ? 7 : 6
  const interval = win / bins
  const groups = Array.from({ length: bins }, (_, i) => {
    const start = (bins - i - 1) * interval
    const end = (bins - i) * interval
    const g = rows.filter((m) => (m.hours > start || (start === 0 && m.hours === 0)) && m.hours <= end)
    return {
      label: days === 1 ? dateAt(end, fmtHour) : dateAt(start),
      range: days === 1 ? `${dateAt(end, fmtHour)} – ${dateAt(start, fmtHour)} ET` : interval === 24 ? dateAt(start) : `${dateAt(end - 1)} – ${dateAt(start)}`,
      count: g.length, counts: SENTS.map((t) => g.filter((m) => m.sentiment === t).length),
    }
  })
  const step = Math.max(1, Math.ceil(Math.max(1, ...groups.map((g) => g.count)) / 4))
  const maxY = step * 4
  const ticks = [4, 3, 2, 1, 0].map((k) => step * k)

  const sentCounts = SENTS.map((t) => rows.filter((m) => m.sentiment === t).length)
  const communities = Object.entries(rows.reduce((a, m) => ({ ...a, [m.sub]: (a[m.sub] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 50)

  const topics = [...project.topics, 'Other']
  const variation = (target || '').split('').reduce((t, c) => t + c.charCodeAt(0), 0) % 5 + 1
  const kwCounts = [Math.max(3, days * 2 + variation), Math.max(2, days + variation), Math.max(1, days + 2), days * (30 + variation * 9)]
  const kwTotal = kwCounts.reduce((a, b) => a + b, 0)
  const kwTarget = Math.min(kwTotal, Math.max(rows.length, Math.round(kwTotal * (0.12 + variation * 0.025))))
  const kwOrder = [3, 0, 1, 2]

  const monthRows = mentions.filter((m) => m.project === s.project && m.hours <= 720)
  const brandCount = monthRows.filter((m) => m.type === 'Brand').length

  const vals = [rows.filter((m) => m.source === 'Post').length, rows.filter((m) => m.source === 'Comment').length, rows.filter((m) => m.needsReply).length]
  const before = [prevRows.filter((m) => m.source === 'Post').length, prevRows.filter((m) => m.source === 'Comment').length, prevRows.filter((m) => m.needsReply).length]
  const attention = mode === 'Brand' ? 'Needs a reply' : 'Opportunities'
  const metricItems = ['Posts', 'Comments', attention].map((label, i) => {
    const key = ['Posts', 'Comments', 'attention'][i]
    return { key, label, value: vals[i], active: s.metric === key, trend: <Delta cur={vals[i]} prev={before[i]} />, caption: `vs previous ${days === 1 ? '24 hours' : `${days} days`}`, tip: `${target} · ${s.date}\nCurrent: ${vals[i]} · Previous: ${before[i]}` }
  })

  const activeMetricLabel = s.metric === 'attention' ? attention : s.metric
  const chips = ['metric', 'sentiment', 'community', 'keyword'].filter((k) => s[k])
  const hasFilters = chips.length || s.query || s.view !== 'All'

  const exportCsv = () => {
    if (!visible.length) return
    const cell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
    const head = ['Project', 'Mention type', 'Target', 'Source', 'Sentiment', 'Subreddit', 'Title', 'Conversation', 'Signal', 'Topic', 'Age', 'Votes', 'Comments']
    const body = visible.map((m) => [m.project, m.type, m.target, m.source, m.sentiment, m.sub, m.title, m.body, m.signal, m.topic, ageText(m.hours), m.votes, m.comments])
    const url = URL.createObjectURL(new Blob(['\ufeff', [head, ...body].map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `anysub-mentions-${s.project.replace(/[^\w-]/g, '-').toLowerCase()}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Mention export downloaded.')
  }
  const toggle = (set, id, msgOn, msgOff, extra) => {
    const was = set.has(id)
    was ? set.delete(id) : set.add(id)
    extra && extra(!was)
    rerender()
    toast(was ? msgOff : msgOn)
  }
  const openOnReddit = (m) => window.open(`https://www.reddit.com/${m.sub}/search/?q=${encodeURIComponent(m.target)}&restrict_sr=1`, '_blank', 'noopener,noreferrer')
  const bulk = (kind) => {
    selected.forEach((id) => { if (kind === 'read') read.add(id); else if (s.view === 'Archived') archived.delete(id); else archived.add(id) })
    setSelected(new Set())
    rerender()
  }
  const open = (m) => { read.add(m.id); setOpenId(m.id); setSwap(false); setComposer0(null); setExpanded(false); rerender() }
  const active = openId && mentions.find((m) => m.id === openId)

  const modeOptions = ['Brand', 'Competitor']
  return (
    <div className="page rise lq bm">
      <PageHeader
        title={<>Brand Mentions Plus <span className="ctx">/ {s.project}</span></>}
        desc="Track brand and competitor mentions across your tracked subreddits."
        extra={<div className="quota"><b>{rows.length} {rows.length === 1 ? 'mention' : 'mentions'} found</b><span>Brand: {brandCount}/900 · Competitor: {monthRows.length - brandCount}/600</span></div>}
      >
        <ScanStatus />
        <Select variant="page" value={s.project} label="Project" options={projects.map((p) => ({ value: p.name, label: p.inactive ? `${p.name} · Plan-inactive` : p.name }))} onChange={(v) => upd('project', v)} align="right" />
        <Select variant="page" value={mode} label="Mention type" options={modeOptions} onChange={(v) => upd('mode', v)} disabled={!project.competitors.length} align="right" />
        {mode === 'Competitor' && <Select variant="page" value={s.competitor} label="Competitor" options={project.competitors} onChange={(v) => upd('competitor', v)} align="right" />}
        <Select variant="page" value={s.date} label="Reporting period" options={Object.keys(PERIODS)} onChange={(v) => upd('date', v)} align="right" />
        <button type="button" className="btn btn--primary btn--lg" onClick={exportCsv} disabled={!visible.length}><Icon name="arrowdown" size={16} stroke={2} /> Export</button>
      </PageHeader>

      <div className="overview-head">
        <h2>{target} opportunity overview</h2>
        <p>See {target}’s visibility, sentiment and opportunities you can use.</p>
        <span>{s.date} · Eastern Time</span>
      </div>

      <MetricStrip items={metricItems} onPick={(m) => { filterBy('metric', m.key) }} />

      <div className="bm-charts">
        <section className="panel">
          <div className="panel-head"><div><h2>Mentions volume</h2><p className="sub">Total tracked posts and comments</p></div><div className="total"><b>{rows.length}</b><Delta cur={rows.length} prev={prevRows.length} /></div></div>
          <Plot groups={groups} ticks={ticks} maxY={maxY} kind="line" empty={!rows.length} />
          <div className="key"><span><i style={{ background: '#08b3a8' }} />{target}</span><span>US Eastern Time (ET)</span></div>
        </section>
        <section className="panel">
          <div className="panel-head"><div><h2>Sentiment by day</h2><p className="sub">Hover a bar for the daily breakdown</p></div></div>
          <Plot groups={groups} ticks={ticks} maxY={maxY} kind="bars" empty={!rows.length} />
          <div className="key">{SENTS.map((t, i) => <span key={t}><i style={{ background: SENT_COLORS[i] }} />{t}</span>)}</div>
        </section>
      </div>

      <div className="two-col two-col--bm">
        <section className="panel feed">
          <div className="panel-head">
            <div><h2>{activeMetricLabel || 'Latest mentions'}</h2><p className="sub">{s.metric === 'attention' ? 'Recent questions and issues that may need attention.' : 'Posts and comments, clearly labelled'}</p></div>
            {hasFilters && <button type="button" className="link-btn" onClick={() => { patch(resetFeed); setSelected(new Set()) }}>Clear filters</button>}
          </div>
          <div className="toolbar">
            <label className="search"><Icon name="search" size={17} /><input type="search" aria-label="Search mentions" placeholder="Search mentions..." value={s.query} onChange={(e) => { patch({ query: e.target.value, page: 1 }); setSelected(new Set()) }} /></label>
            <Select variant="soft" value={s.view} options={VIEWS} onChange={(v) => upd('view', v)} label="View" align="right" />
            <Select variant="soft" value={s.sort} options={SORTS} onChange={(v) => upd('sort', v)} label="Sort by" align="right" />
          </div>
          {chips.length > 0 && (
            <div className="chip-row">
              {chips.map((k) => <button key={k} type="button" className="filter-chip" aria-label={`Remove ${k} filter`} onClick={() => filterBy(k, s[k])}>{k === 'metric' ? activeMetricLabel : s[k]}<Icon name="x" size={12} stroke={2.2} /></button>)}
            </div>
          )}
          <div className="strip"><span>{pageRows.length} {pageRows.length === 1 ? 'mention' : 'mentions'} on page {page}{pages > page ? ' · more available' : ''}</span><span>Select a mention to open details</span></div>
          {selected.size > 0 && (
            <div className="bulkbar">
              <strong>{selected.size} selected</strong>
              <button type="button" className="link-btn" onClick={() => bulk('read')}>Mark as read</button>
              <button type="button" className="link-btn" onClick={() => bulk('archive')}>{s.view === 'Archived' ? 'Restore' : 'Archive'}</button>
              <button type="button" className="link-btn" onClick={() => setSelected(new Set())}>Clear selection</button>
            </div>
          )}
          <div className="results">
            {pageRows.map((m) => (
              <article key={m.id} className="item" onClick={(e) => { if (!e.target.closest('button,input,a')) open(m) }}>
                <input type="checkbox" aria-label={`Select ${m.title}`} checked={selected.has(m.id)} onChange={(e) => setSelected((c) => { const n = new Set(c); e.target.checked ? n.add(m.id) : n.delete(m.id); return n })} />
                <div className="copy">
                  <div className="meta">
                    {!read.has(m.id) && <i className="unread" title="Unread" />}
                    <button type="button" className="kind kind-btn" onClick={() => filterBy('metric', `${m.source}s`)}>{m.source} Mention</button>
                    <strong>{m.sub}</strong> · {ageText(m.hours)}
                    <button type="button" className="ext" onClick={() => openOnReddit(m)}>View on Reddit <Icon name="chevr" size={12} /></button>
                  </div>
                  <h3><button type="button" onClick={() => open(m)}>{m.title}</button></h3>
                  <p>{m.body}</p>
                  <div className="tags">
                    <span className={`badge ${m.type === 'Brand' ? 'badge--brand' : ''}`}>{m.type} Mention</span>
                    <button type="button" className={`badge sent-${m.sentiment.toLowerCase()}`} title={m.context} onClick={() => filterBy('sentiment', m.sentiment)}>{m.sentiment}</button>
                    <span className="badge" title={m.context}>{m.signal}</span>
                    <span className="badge" title={m.reason}>{m.topic}</span>
                  </div>
                  <div className="actions">
                    <VotePill votes={m.votes} /><CommentPill count={m.comments} />
                    <div className="ops">
                      <button type="button" className={`op${saved.has(m.id) ? ' is-set' : ''}`} onClick={() => toggle(saved, m.id, 'Mention saved', 'Removed from saved')}><Icon name="bookmark" size={15} />{saved.has(m.id) ? 'Saved' : 'Save'}</button>
                      <button type="button" className={`op${isTracked(m) ? ' is-set' : ''}`} onClick={() => toggle(tracked, m.threadId, 'Thread tracked', 'Tracking stopped')}><Icon name="reply" size={15} />{isTracked(m) ? 'Tracking' : 'Track'}</button>
                      <button type="button" className="op" onClick={() => toggle(archived, m.id, 'Mention archived', 'Mention restored')}><Icon name="doc" size={15} />{archived.has(m.id) ? 'Restore' : 'Archive'}</button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            {!pageRows.length && (
              <div className="empty">
                <h3>{!rows.length ? 'No mentions yet' : 'No mentions match these filters'}</h3>
                <p>{!rows.length ? 'New mentions will appear here once conversations are found.' : 'Adjust the filters or search to find more conversations.'}</p>
                {hasFilters && <button type="button" className="soft-btn" onClick={() => patch(resetFeed)}>Show all mentions</button>}
              </div>
            )}
          </div>
          <div className="pager">
            <span>Page {page} · {visible.length} {visible.length === 1 ? 'mention' : 'mentions'}</span>
            <div className="pages">
              <button type="button" className="page-btn" aria-label="Previous page" disabled={page === 1} onClick={() => patch({ page: page - 1 })}>‹</button>
              {Array.from({ length: pages }, (_, i) => <button key={i} type="button" className={`page-btn${page === i + 1 ? ' active' : ''}`} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => patch({ page: i + 1 })}>{i + 1}</button>)}
              <button type="button" className="page-btn" aria-label="Next page" disabled={page === pages} onClick={() => patch({ page: page + 1 })}>›</button>
            </div>
          </div>
        </section>

        <aside className="side-col" aria-label="Mention insights">
          <section className="panel">
            <h2>Top subreddits</h2><p className="sub">Click a community to filter mentions.</p>
            <div className="community-list">
              {communities.length ? communities.map(([sub, n]) => (
                <button key={sub} type="button" className={`community-item${s.community === sub ? ' active' : ''}`} aria-pressed={s.community === sub} title={`Mentions: ${n} · ${share(n, rows.length)}%`} onClick={() => filterBy('community', sub)}>
                  <span className="community-name"><span>{sub}</span><span className="meter meter--sm"><i style={{ width: `${share(n, rows.length)}%` }} /></span></span>
                  <span><strong>{n}</strong><small>{share(n, rows.length)}%</small></span>
                </button>
              )) : <p className="muted">No subreddit data yet.</p>}
            </div>
          </section>
          <section className="panel">
            <h2>Overall sentiment</h2><p className="sub">All {target} mentions · {s.date}</p>
            <Donut
              parts={SENTS.map((t, i) => ({ label: t, value: sentCounts[i], color: SENT_COLORS[i], display: sentCounts[i] }))}
              selected={s.sentiment ? SENTS.indexOf(s.sentiment) : -1}
              onSelect={(i) => filterBy('sentiment', SENTS[i])}
            />
          </section>
          {!project.empty && (
            <section className="panel">
              <div className="panel-head"><h2>Category keyword mentions</h2>{s.keyword && <button type="button" className="link-btn" onClick={() => filterBy('keyword', s.keyword)}>Clear</button>}</div>
              <p className="sub">Matches across tracked category keywords, including broader discussion beyond direct brand mentions. Each post or comment counts once.</p>
              <div className="kw-share"><strong>{target}</strong><span>{kwTarget.toLocaleString()} mentions · {share(kwTarget, kwTotal)}% share</span></div>
              <div className="meter" title={`${target}: ${kwTarget} of ${kwTotal}`}><i style={{ width: `${share(kwTarget, kwTotal)}%` }} /></div>
              <Donut
                parts={kwOrder.map((k) => ({ label: topics[k], value: kwCounts[k], color: KW_COLORS[k], display: `${share(kwCounts[k], kwTotal)}%` }))}
                selected={s.keyword ? kwOrder.findIndex((k) => topics[k] === s.keyword) : -1}
                onSelect={(i) => filterBy('keyword', topics[kwOrder[i]])}
              />
              <div className="note"><b>Opportunity</b><p>{mode === 'Competitor' ? `Review the most discussed features and compare them with ${s.project}’s product positioning.` : `Lead with useful product context around ${(project.topics[0] || 'your category').toLowerCase()} and review recurring questions.`}</p></div>
            </section>
          )}
        </aside>
      </div>

      {active && !composer && (
        <Drawer
          title="Mention details"
          subtitle={`${active.sub} · ${ageText(active.hours)} · ${active.project}`}
          onClose={() => { setOpenId(null); setSwap(false); setComposer0(null) }}
          instant={swap}
          footer={(
            <div className="draft-foot">
              <p>Drafts are published by you on Reddit. Nothing is posted automatically.</p>
              <div className="tool-row"><button type="button" className="soft-btn" onClick={() => setComposer('post')}><Icon name="pen" size={15} /> Draft native post</button><button type="button" className="soft-btn" onClick={() => setComposer('reply')}><Icon name="reply" size={15} /> Draft native reply</button></div>
            </div>
          )}
        >
          <article className="source-card">
            <div className="tags"><span className="badge">{active.source} mention</span><span className={`badge sent-${active.sentiment.toLowerCase()}`} title={active.context}>{active.sentiment}</span></div>
            <h3 className="detail-title">{active.title}</h3>
            <p className="body-copy">{expanded || active.body.length <= 150 ? active.body : `${active.body.slice(0, 150)}…`}</p>
            {active.body.length > 150 && <button type="button" className="link-btn" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>{expanded ? 'Read less' : 'Read more'}</button>}
            <div className="meta">↑ {active.votes} · {active.comments} {active.comments === 1 ? 'comment' : 'comments'}</div>
            <div className="tool-row">
              <button type="button" className="soft-btn" aria-pressed={saved.has(active.id)} onClick={() => toggle(saved, active.id, 'Mention saved', 'Removed from saved')}>{saved.has(active.id) ? 'Saved' : 'Save'}</button>
              <button type="button" className="soft-btn" aria-pressed={isTracked(active)} onClick={() => toggle(tracked, active.threadId, 'Thread tracked', 'Tracking stopped')}>{isTracked(active) ? 'Tracking' : 'Track'}</button>
              <button type="button" className="soft-btn" onClick={() => { navigator.clipboard?.writeText(`${location.href.split('#')[0]}#/mentions`); toast('Preview link copied') }}>Share</button>
              <button type="button" className="soft-btn" onClick={() => openOnReddit(active)}>Open on Reddit</button>
            </div>
          </article>
          <article className="source-card">
            <h3 className="with-icon"><Icon name="spark" size={17} /> What is happening</h3>
            <p>{active.context}</p>
            <details><summary><strong>Why these labels</strong>{active.reason}</summary><div className="tags"><span className="badge">{active.type} Mention</span><span className="badge">{active.signal}</span><span className="badge">{active.topic}</span></div></details>
            <details><summary><strong>Suggested next step</strong>{active.nextStep}</summary><p><b>Goal:</b> {active.goal}</p><p><b>Reply notes:</b> {active.notes}</p></details>
          </article>
        </Drawer>
      )}
      {active && composer && (
        <Drawer
          title={`Draft Native ${composer === 'post' ? 'Post' : 'Reply'}`}
          subtitle={`${active.sub} · ${active.project}`}
          onClose={() => { setOpenId(null); setSwap(false); setComposer0(null) }}
          instant={swap}
          footer={(<><button type="button" className="btn" onClick={() => setComposer(null)}>Back</button><button type="button" className="btn btn--primary" onClick={() => { const t = store.drafts.get(`${active.id}:${composer}`); if (!t || !t.trim()) return toast('Write a draft first.'); navigator.clipboard?.writeText(t); toast('Draft copied') }}>Copy draft</button></>)}
        >
          <section className="source-card"><h3 className="muted-h">Source conversation</h3><h3 className="detail-title">{active.title}</h3></section>
          <section className="source-card">
            <label htmlFor="draft-input"><h3>Your {composer}</h3></label>
            <textarea id="draft-input" rows={8} className="draft-area" placeholder={`Write your ${composer} here…`} defaultValue={store.drafts.get(`${active.id}:${composer}`) || ''} onChange={(e) => store.drafts.set(`${active.id}:${composer}`, e.target.value)} autoFocus />
            <small className="muted">Demo draft editor</small>
          </section>
        </Drawer>
      )}
    </div>
  )
}

function Plot({ groups, ticks, maxY, kind, empty }) {
  const [hover, setHover] = useState(-1)
  if (empty) return <div className="plot-empty"><b>No mentions yet</b>Data will appear once mentions are found in this period.</div>
  const n = groups.length
  const pts = groups.map((g, i) => [((i + 0.5) * 100) / n, 100 - (100 * g.count) / maxY])
  let d = `M${pts[0][0]},${pts[0][1]}`
  pts.slice(1).forEach(([x, y], i) => { const mid = (x + pts[i][0]) / 2; d += ` C${mid},${pts[i][1]} ${mid},${y} ${x},${y}` })
  return (
    <div className="plot" onMouseLeave={() => setHover(-1)}>
      <div className="plot-area">
        {ticks.map((v, i) => <span key={i} className="plot-tick" style={{ top: `${i * 25}%` }}><small>{v}</small></span>)}
        {kind === 'line' && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="bmFill" x2="0" y2="1"><stop stopColor="#08b3a8" stopOpacity=".24" /><stop offset="1" stopColor="#08b3a8" stopOpacity=".02" /></linearGradient></defs>
            <path d={`${d} L${pts.at(-1)[0]},100 L${pts[0][0]},100Z`} fill="url(#bmFill)" />
            <path d={d} pathLength="1" stroke="#08b3a8" strokeWidth="2.6" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>
        )}
        <div className="plot-cols" style={{ '--n': n }}>
          {groups.map((g, i) => (
            <div key={i} className={`plot-col${hover === i ? ' hot' : ''}`} tabIndex={0} role="img" aria-label={`${g.range}, ${g.count} mentions`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
              {kind === 'line'
                ? <i className="plot-dot" style={{ bottom: `${(100 * g.count) / maxY}%` }} />
                : <div className="plot-bar" style={{ height: `${(100 * g.count) / maxY}%` }}>{g.counts.map((v, k) => <i key={k} style={{ flex: v, background: SENT_COLORS[k] }} />)}</div>}
              {hover === i && (
                <div className="plot-tip">
                  <strong>{g.range}</strong>
                  {SENTS.map((t, k) => <span key={t}>{t}: {g.counts[k]}</span>)}
                  <span>Total mentions: {g.count}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="plot-x" style={{ '--n': n }}>{groups.map((g, i) => <small key={i}>{g.label}</small>)}</div>
    </div>
  )
}
