import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Select from '../components/Select.jsx'
import ScanStatus from '../components/dashboard/ScanStatus.jsx'
import { Delta, Donut, Drawer, MetricStrip, Modal, PageHeader, Pager, ageText, useToast } from '../components/ui.jsx'
import SEED from '../data/threads.json'

const PERIODS = { 'Last 24 hours': 1, 'Last 7 days': 7, 'Last 30 days': 30, 'Last 90 days': 90 }
const SCOPES = ['All tracked', 'Your posts', 'Community conversations']
const VIEWS = ['All views', 'Needs attention', 'Unread', 'Saved', 'Archived']
const SORTS = ['Newest', 'Oldest', 'Most engagement', 'Upvotes gained']
const COMMUNITY_METRICS = ['Upvotes gained', 'New comments', 'Threads monitored', 'Reported views']
const SENTS = ['Positive', 'Neutral', 'Negative']
const SENT_COLORS = ['#1fbf8f', '#7aa2d6', '#f0617a']
const STATUSES = ['Live', 'Locked', 'Removed', 'Paused']
const STATUS_COLORS = ['#2fb985', '#f2a23a', '#ee6b7e', '#88a9b0']
const CLOCK = Date.UTC(2026, 11, 18, 17)
const fmtDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' })
const etDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' })
const fmt = (n) => Number(n).toLocaleString('en-US')
const sum = (rows, fn) => rows.reduce((t, r) => t + fn(r), 0)
const dayOf = (t) => etDay.format(new Date(CLOCK - t.published * 3600000))
const dayLabel = (d) => fmtDay.format(new Date(`${d}T17:00:00Z`))
const statusOf = (t) => (t.paused ? 'Paused' : t.status)
const needsReview = (t) => !!t.review && !t.read && !t.archived
const PAGE = 8

const stores = new Map()
function storeFor(space, workspace) {
  if (!stores.has(space)) {
    const data = space === 0 ? structuredClone(SEED) : { projects: [], threads: [], keywords: [] }
    workspace.projects.forEach((p) => {
      if (!data.projects.some((x) => x.name === p.n || (x.name === 'INUI' && p.n === 'INIU shop'))) data.projects.push({ name: p.n, subs: [], topics: [] })
    })
    stores.set(space, { data, state: { project: data.projects[0].name, date: 'Last 30 days', scope: 'All tracked', tableScope: 'All tracked', view: 'All views', sort: 'Newest', communityMetric: 'Upvotes gained', query: '', status: '', community: '', topic: '', keyword: '', publishDay: '', metric: '', page: 0 } })
  }
  return stores.get(space)
}

export default function Threads({ workspace, space }) {
  const toast = useToast()
  const store = storeFor(space, workspace)
  const { data } = store
  const [s, setS] = useState(store.state)
  const [, bump] = useState(0)
  const rerender = () => bump((n) => n + 1)
  const patch = (p) => setS((c) => { const n = { ...c, page: 0, ...p }; store.state = n; return n })
  const [openId, setOpenId] = useState(null)
  const [track, setTrack] = useState(null)

  const project = data.projects.find((p) => p.name === s.project) || data.projects[0]
  const win = PERIODS[s.date] * 24
  const mine = data.threads.filter((t) => t.project === project.name)
  const owns = (t, sc) => sc === 'All tracked' || (sc === 'Your posts' ? t.owner === 'Your post' : t.owner === 'Community post')
  const rows = mine.filter((t) => !t.archived && owns(t, s.scope))
  const act = (t, prev = false) => {
    const e = t.activity.filter((a) => (prev ? a.hours > win && a.hours <= win * 2 : a.hours <= win))
    return { votes: sum(e, (a) => a.votes), comments: sum(e, (a) => a.comments) }
  }
  const reported = (t, k) => { const v = t.reports.filter((r) => r[k] != null).sort((a, b) => a.hours - b.hours); return v.length ? v[0][k] : null }

  const votes = sum(rows, (t) => act(t).votes)
  const comments = sum(rows, (t) => act(t).comments)
  const review = rows.filter(needsReview).length
  const priorThreads = rows.filter((t) => t.published <= win * 2 && t.published > win).length
  const metricItems = [
    { key: 'Threads monitored', value: rows.length, trend: <span className="dl-trend dl-trend--flat">Current tracking</span> },
    { key: 'Upvotes gained', value: fmt(votes), trend: <Delta cur={votes} prev={sum(rows, (t) => act(t, true).votes)} /> },
    { key: 'New comments', value: fmt(comments), trend: <Delta cur={comments} prev={sum(rows, (t) => act(t, true).comments)} /> },
    { key: 'Needs review', value: review, trend: <span className="dl-trend dl-trend--flat">Awaiting action</span> },
  ].map((m) => ({ ...m, label: m.key, active: s.metric === m.key || (m.key === 'Needs review' && s.view === 'Needs attention'), caption: `${s.project} · ${s.date}` }))
  void priorThreads

  const reports = ['views', 'shares', 'crossposts'].map((k) => {
    const rr = rows.filter((t) => reported(t, k) != null)
    return { label: k[0].toUpperCase() + k.slice(1), value: rr.length ? fmt(sum(rr, (t) => reported(t, k))) : 'Not available', n: rr.length }
  })
  const withViews = rows.filter((t) => reported(t, 'views') > 0)
  const viewsTotal = sum(withViews, (t) => reported(t, 'views'))
  reports.push({ label: 'Engagement rate', value: viewsTotal ? `${Math.round((sum(withViews, (t) => act(t).votes + act(t).comments + Number(reported(t, 'shares') || 0)) / viewsTotal) * 1000) / 10}%` : 'Not available', n: withViews.length })

  /* timeline: per publish day */
  const byDay = {}
  rows.filter((t) => t.published <= win).forEach((t) => { (byDay[dayOf(t)] ||= []).push(t) })
  const timeline = Object.keys(byDay).sort().map((d) => ({ day: d, votes: sum(byDay[d], (t) => act(t).votes), comments: sum(byDay[d], (t) => act(t).comments), n: byDay[d].length }))

  const statusCounts = STATUSES.map((st) => rows.filter((t) => statusOf(t) === st).length)
  const sentTotals = [0, 1, 2].map((i) => sum(rows, (t) => t.sentiment[i]))
  const metricOf = (list) => ({ 'Upvotes gained': sum(list, (t) => act(t).votes), 'New comments': sum(list, (t) => act(t).comments), 'Threads monitored': list.length, 'Reported views': sum(list, (t) => reported(t, 'views') || 0) })[s.communityMetric]
  const commGroups = Object.entries(rows.reduce((a, t) => ((a[t.sub] ||= []).push(t), a), {})).map(([sub, list]) => [sub, metricOf(list)]).sort((a, b) => b[1] - a[1])
  const topicGroups = Object.entries(rows.reduce((a, t) => ((a[t.topic] = (a[t.topic] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])
  const kwRows = data.keywords.filter((k) => mine.some((t) => t.id === k.thread))

  /* table */
  const q = s.query.toLowerCase()
  const table = mine.filter((t) => {
    if (!owns(t, s.scope)) return false
    if (s.view === 'Archived' ? !t.archived : t.archived) return false
    if (!owns(t, s.tableScope)) return false
    if (s.view === 'Needs attention' && !needsReview(t)) return false
    if (s.view === 'Unread' && t.read) return false
    if (s.view === 'Saved' && !t.saved) return false
    if (s.status && statusOf(t) !== s.status) return false
    if (s.community && t.sub !== s.community) return false
    if (s.topic && t.topic !== s.topic) return false
    if (s.keyword && !t.keywords.includes(s.keyword)) return false
    if (s.publishDay && dayOf(t) !== s.publishDay) return false
    if (s.metric === 'New comments' && act(t).comments <= 0) return false
    if (s.metric === 'Upvotes gained' && act(t).votes <= 0) return false
    return [t.title, t.sub, t.url, t.topic, t.keywords.join(' ')].join(' ').toLowerCase().includes(q)
  }).sort((a, b) => {
    if (s.metric === 'New comments') return act(b).comments - act(a).comments || a.published - b.published
    if (s.sort === 'Upvotes gained' || s.metric === 'Upvotes gained') return act(b).votes - act(a).votes || a.published - b.published
    if (s.sort === 'Most engagement') { const x = act(a); const y = act(b); return y.votes + y.comments - x.votes - x.comments || a.published - b.published }
    return s.sort === 'Oldest' ? b.published - a.published : a.published - b.published
  })
  const pages = Math.ceil(table.length / PAGE)
  const page = Math.min(s.page, Math.max(0, pages - 1))
  const shown = table.slice(page * PAGE, (page + 1) * PAGE)
  const chips = ['status', 'community', 'topic', 'keyword', 'publishDay', 'metric'].filter((k) => s[k])
  const clear = { status: '', community: '', topic: '', keyword: '', publishDay: '', metric: '', query: '', view: 'All views' }

  const active = openId && data.threads.find((t) => t.id === openId)
  const flip = (t, key, on, off) => { t[key] = !t[key]; rerender(); toast(t[key] ? on : off) }
  const openThread = (t) => { t.read = true; setOpenId(t.id); rerender() }
  const exportCsv = () => {
    if (!table.length) return
    const cell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
    const head = ['Project', 'Title', 'Subreddit', 'Owner', 'Status', 'Topic', 'Published', 'Upvotes gained', 'New comments', 'URL']
    const body = table.map((t) => [t.project, t.title, t.sub, t.owner, statusOf(t), t.topic, dayLabel(dayOf(t)), act(t).votes, act(t).comments, t.url])
    const url = URL.createObjectURL(new Blob(['\ufeff', [head, ...body].map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a'); a.href = url; a.download = 'anysub-threads.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Thread export downloaded.')
  }
  const addThread = () => {
    const p = data.projects.find((x) => x.name === track.project)
    const m = /reddit\.com\/(r\/[^/]+)/i.exec(track.url)
    const t = { id: `thread-new-${Date.now()}`, project: p.name, title: track.title || 'Newly tracked thread', sub: m ? m[1] : 'r/unknown', owner: track.owner === 'You' ? 'Your post' : 'Community post', published: 1, hours: 1, status: 'Live', paused: false, topic: p.topics[0] || 'General', keywords: [], activity: [{ hours: 1, votes: 0, comments: 0 }], sentiment: [0, 0, 0], reports: [], review: '', archived: false, saved: false, read: false, url: track.url, takeaway: 'Tracking started. Activity will appear after the next scan.' }
    data.threads.unshift(t)
    patch({ project: p.name }); setTrack(null); toast('Thread added to tracking')
  }

  const quota = mine.filter((t) => !t.archived).length
  const maxV = Math.max(4, ...timeline.map((d) => Math.max(d.votes, d.comments)))
  const top = Math.ceil(maxV / 4) * 4

  return (
    <div className="page rise lq tt">
      <PageHeader title="Threads Tracker" desc="See what is gaining traction, what people are saying and which posts need your attention." extra={<p className="quota">Tracked threads <b>{quota} / 50</b></p>}>
        <ScanStatus />
        <button type="button" className="btn btn--lg" onClick={exportCsv} disabled={!table.length}><Icon name="arrowdown" size={16} stroke={2} /> Export</button>
        <button type="button" className="btn btn--primary btn--lg" disabled={project.inactive || quota >= 50} onClick={() => setTrack({ project: project.name, owner: 'Community members', url: '', title: '' })}><Icon name="plus" size={16} stroke={2} /> Track a thread</button>
      </PageHeader>

      <div className="tt-controls">
        <Select variant="page" value={s.project} label="Project" options={data.projects.map((p) => ({ value: p.name, label: p.inactive ? `${p.name} · Plan-inactive` : p.name }))} onChange={(v) => patch({ project: v, ...clear })} />
        <Select variant="page" value={s.date} label="Reporting period" options={Object.keys(PERIODS)} onChange={(v) => patch({ date: v })} />
        <div className="tabs scope-tabs" role="tablist">{SCOPES.map((sc) => <button key={sc} type="button" role="tab" className="tab" aria-selected={s.scope === sc} aria-pressed={s.scope === sc} onClick={() => patch({ scope: sc, tableScope: sc })}>{sc}</button>)}</div>
        <span className="perf">{s.project} · {s.date} · Eastern Time</span>
      </div>

      <MetricStrip items={metricItems} onPick={(m) => (m.key === 'Needs review' ? patch({ view: s.view === 'Needs attention' ? 'All views' : 'Needs attention', metric: '' }) : patch({ metric: s.metric === m.key ? '' : m.key, view: 'All views' }))} />

      <div className="reported">
        <div className="reported-intro"><strong>Reported post metrics</strong><small>User-supplied views, shares and crossposts.</small></div>
        {reports.map((r) => <div key={r.label} tabIndex={0} title={`Reported posts: ${r.n} of ${rows.length}`}><span>{r.label}</span><strong className={r.n ? '' : 'unavailable'}>{r.value}</strong></div>)}
      </div>

      <div className="tt-grid">
        <section className="panel span2">
          <div className="panel-head"><div><h2>Activity timeline</h2><p className="sub">Upvotes gained and new comments by publish day · click a day to filter</p></div>
            <div className="key key--inline"><span><i style={{ background: '#08b3a8' }} />Upvotes</span><span><i style={{ background: '#f2a23a' }} />Comments</span></div></div>
          {timeline.length ? <Timeline data={timeline} top={top} active={s.publishDay} onPick={(d) => patch({ publishDay: s.publishDay === d ? '' : d })} /> : <div className="plot-empty"><b>No tracked posts in this window</b>Activity will appear here as the scope changes.</div>}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Thread status</h2></div>
          <Donut size={120} thickness={18} parts={STATUSES.map((st, i) => ({ label: st, value: statusCounts[i], color: STATUS_COLORS[i] }))} selected={s.status ? STATUSES.indexOf(s.status) : -1} onSelect={(i) => patch({ status: s.status === STATUSES[i] ? '' : STATUSES[i] })} center={(i) => statusCounts[i]} />
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Conversation sentiment</h2></div>
          <Donut size={120} thickness={18} parts={SENTS.map((t, i) => ({ label: t, value: sentTotals[i], color: SENT_COLORS[i] }))} />
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Top communities</h2><Select variant="soft" value={s.communityMetric} options={COMMUNITY_METRICS} onChange={(v) => patch({ communityMetric: v })} align="right" label="Community metric" /></div>
          <div className="community-list">
            {commGroups.length ? commGroups.map(([sub, v]) => (
              <button key={sub} type="button" className={`community-item${s.community === sub ? ' active' : ''}`} aria-pressed={s.community === sub} onClick={() => patch({ community: s.community === sub ? '' : sub })}>
                <span className="community-name"><span>{sub}</span><span className="meter meter--sm"><i style={{ width: `${(100 * v) / Math.max(1, commGroups[0][1])}%` }} /></span></span>
                <span><strong>{fmt(v)}</strong></span>
              </button>
            )) : <p className="muted">No communities yet.</p>}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Topics</h2></div>
          <div className="community-list">
            {topicGroups.length ? topicGroups.map(([tp, n]) => (
              <button key={tp} type="button" className={`community-item${s.topic === tp ? ' active' : ''}`} aria-pressed={s.topic === tp} onClick={() => patch({ topic: s.topic === tp ? '' : tp })}>
                <span className="community-name"><span>{tp}</span><span className="meter meter--sm"><i style={{ width: `${(100 * n) / topicGroups[0][1]}%` }} /></span></span><span><strong>{n}</strong></span>
              </button>
            )) : <p className="muted">No topics yet.</p>}
          </div>
        </section>
        <section className="panel span2">
          <div className="panel-head"><div><h2>Keyword rankings</h2><p className="sub">Google position for tracked keywords</p></div><span className="muted">{kwRows.length} / 20 keywords</span></div>
          {kwRows.length ? (
            <table className="mini-table">
              <thead><tr><th>Keyword</th><th>Country</th><th>Device</th><th className="c">Position</th><th className="c">Change</th><th>Checked</th></tr></thead>
              <tbody>
                {kwRows.map((k) => {
                  const d = k.previous - k.position
                  return (
                    <tr key={k.id} onClick={() => patch({ keyword: s.keyword === k.keyword ? '' : k.keyword })} className={s.keyword === k.keyword ? 'sel' : ''}>
                      <td><b>{k.keyword}</b></td><td>{k.country}</td><td>{k.device}</td><td className="c"><b>#{k.position}</b></td>
                      <td className="c">{d === 0 ? <span className="dl-trend dl-trend--flat">−</span> : <span className={`dl-trend ${d > 0 ? 'dl-trend--up' : 'dl-trend--down'}`}>{d > 0 ? '↑' : '↓'} {Math.abs(d)}</span>}</td><td>{k.checked}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <p className="muted pad">No keywords tracked for this project yet.</p>}
        </section>
      </div>

      <section className="panel table-panel">
        <div className="panel-head"><div><h2>Tracked threads</h2><p className="sub">{table.length} {table.length === 1 ? 'thread' : 'threads'} · select a row for details</p></div>
          {(chips.length > 0 || s.query) && <button type="button" className="link-btn" onClick={() => patch(clear)}>Clear filters</button>}</div>
        <div className="toolbar">
          <label className="search"><Icon name="search" size={17} /><input type="search" placeholder="Search threads, communities, topics…" aria-label="Search threads" value={s.query} onChange={(e) => patch({ query: e.target.value })} /></label>
          <Select variant="soft" value={s.view} options={VIEWS} onChange={(v) => patch({ view: v })} align="right" label="View" />
          <Select variant="soft" value={s.sort} options={SORTS} onChange={(v) => patch({ sort: v })} align="right" label="Sort" />
        </div>
        {chips.length > 0 && <div className="chip-row">{chips.map((k) => <button key={k} type="button" className="filter-chip" onClick={() => patch({ [k]: '' })}>{k === 'publishDay' ? dayLabel(s[k]) : s[k]}<Icon name="x" size={12} stroke={2.2} /></button>)}</div>}
        <div className="tablewrap">
          <table className="tt-table">
            <thead><tr><th>Thread</th><th>Status</th><th>Published</th><th className="c">Upvotes</th><th className="c">Comments</th><th className="c">Sentiment</th><th /></tr></thead>
            <tbody>
              {shown.map((t) => {
                const a = act(t)
                const tot = t.sentiment.reduce((x, y) => x + y, 0) || 1
                return (
                  <tr key={t.id} onClick={() => openThread(t)} className={t.read ? '' : 'unread-row'}>
                    <td><div className="t-title">{!t.read && <i className="unread" />}{t.title}</div><small>{t.sub} · {t.owner} · {t.topic}</small>{needsReview(t) && <span className="review">{t.review}</span>}</td>
                    <td><span className={`status status--${statusOf(t).toLowerCase()}`}>{statusOf(t)}</span></td>
                    <td>{dayLabel(dayOf(t))}<small>{ageText(t.published)}</small></td>
                    <td className="c"><b>+{fmt(a.votes)}</b></td><td className="c"><b>+{fmt(a.comments)}</b></td>
                    <td className="c"><div className="sent-bar">{t.sentiment.map((v, i) => <i key={i} style={{ width: `${(100 * v) / tot}%`, background: SENT_COLORS[i] }} />)}</div></td>
                    <td className="c" onClick={(e) => e.stopPropagation()}><button type="button" className={`icon-btn${t.saved ? ' is-set' : ''}`} aria-label={t.saved ? 'Remove from saved' : 'Save thread'} onClick={() => flip(t, 'saved', 'Thread saved', 'Removed from saved')}><Icon name="bookmark" size={16} /></button></td>
                  </tr>
                )
              })}
              {!shown.length && <tr><td colSpan={7}><div className="empty"><h3>No threads found</h3><p>{mine.length ? 'Adjust the filters or search.' : 'Track a thread to start monitoring its activity.'}</p></div></td></tr>}
            </tbody>
          </table>
        </div>
        <Pager page={page} pages={pages} onPage={(p) => setS((c) => ({ ...c, page: p }))} label={table.length ? `${page * PAGE + 1}–${Math.min((page + 1) * PAGE, table.length)} of ${table.length}` : ''} />
      </section>

      {active && (
        <Drawer title="Thread details" subtitle={`${active.sub} · ${active.project} · ${statusOf(active)}`} onClose={() => setOpenId(null)}
          footer={(<><button type="button" className="btn" onClick={() => { flip(active, 'archived', 'Thread archived', 'Thread restored'); setOpenId(null) }}>{active.archived ? 'Restore' : 'Archive'}</button><button type="button" className="btn" onClick={() => { active.paused = !active.paused; rerender(); toast(active.paused ? 'Tracking paused' : 'Tracking resumed') }}>{active.paused ? 'Resume tracking' : 'Pause tracking'}</button><a className="btn btn--primary" href={active.url} target="_blank" rel="noopener noreferrer">Open on Reddit</a></>)}>
          <section className="source-card">
            <h3 className="detail-title">{active.title}</h3>
            <div className="tags"><span className="badge">{active.owner}</span><span className="badge">{active.topic}</span>{active.keywords.map((k) => <span key={k} className="badge">{k}</span>)}</div>
            <div className="mini-stats">
              <div><span>Upvotes gained</span><b>+{fmt(act(active).votes)}</b></div>
              <div><span>New comments</span><b>+{fmt(act(active).comments)}</b></div>
              <div><span>Published</span><b>{dayLabel(dayOf(active))}</b></div>
            </div>
          </section>
          <section className="source-card">
            <h3 className="with-icon"><Icon name="spark" size={17} /> What is happening</h3>
            <p>{active.takeaway}</p>
            {active.review && <p><b>Needs review:</b> {active.review}</p>}
            <div className="sent-bar sent-bar--lg">{active.sentiment.map((v, i) => <i key={i} style={{ width: `${(100 * v) / (active.sentiment.reduce((x, y) => x + y, 0) || 1)}%`, background: SENT_COLORS[i] }} title={`${SENTS[i]}: ${v}`} />)}</div>
            <div className="key">{SENTS.map((t, i) => <span key={t}><i style={{ background: SENT_COLORS[i] }} />{t} {active.sentiment[i]}</span>)}</div>
          </section>
        </Drawer>
      )}

      {track && (
        <Modal title="Track a thread" onClose={() => setTrack(null)} footer={(<><button type="button" className="btn" onClick={() => setTrack(null)}>Cancel</button><button type="button" className="btn btn--primary" disabled={!/reddit\.com\/r\//i.test(track.url)} onClick={addThread}>Start tracking</button></>)}>
          <div className="form">
            <label>Project<Select variant="soft" value={track.project} options={data.projects.filter((p) => !p.inactive).map((p) => p.name)} onChange={(v) => setTrack({ ...track, project: v })} label="Project" /></label>
            <label>Post owner<Select variant="soft" value={track.owner} options={['Community members', 'You']} onChange={(v) => setTrack({ ...track, owner: v })} label="Owner" /></label>
            <label>Reddit post URL<input className="field" placeholder="https://www.reddit.com/r/…" value={track.url} onChange={(e) => setTrack({ ...track, url: e.target.value })} /></label>
            <label>Title (optional)<input className="field" value={track.title} onChange={(e) => setTrack({ ...track, title: e.target.value })} /></label>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Timeline({ data, top, active, onPick }) {
  const [hover, setHover] = useState(-1)
  const n = data.length
  const W = 1000
  const H = 160
  const x = (i) => ((i + 0.5) * W) / n
  const y = (v) => H - (v / top) * H
  const path = (key) => {
    let d = `M${x(0)},${y(data[0][key])}`
    for (let i = 1; i < n; i++) { const mid = (x(i) + x(i - 1)) / 2; d += ` C${mid},${y(data[i - 1][key])} ${mid},${y(data[i][key])} ${x(i)},${y(data[i][key])}` }
    return d
  }
  const ticks = [4, 3, 2, 1, 0].map((k) => (top / 4) * k)
  return (
    <div className="timeline" onMouseLeave={() => setHover(-1)}>
      <div className="timeline-plot">
        {ticks.map((v, i) => <span key={i} className="plot-tick" style={{ top: `${i * 25}%` }}><small>{v}</small></span>)}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="draw" pathLength="1" d={path('votes')} stroke="#08b3a8" strokeWidth="2.6" vectorEffect="non-scaling-stroke" fill="none" />
          <path d={path('comments')} stroke="#f2a23a" strokeWidth="2.2" vectorEffect="non-scaling-stroke" fill="none" strokeDasharray="6 5" />
        </svg>
        <div className="plot-cols" style={{ '--n': n }}>
          {data.map((d, i) => (
            <button key={d.day} type="button" className={`plot-col${hover === i ? ' hot' : ''}${active === d.day ? ' sel' : ''}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => onPick(d.day)} aria-label={`${dayLabel(d.day)}: ${d.votes} upvotes, ${d.comments} comments`}>
              <i className="plot-dot" style={{ bottom: `${(100 * d.votes) / top}%` }} />
              <i className="plot-dot plot-dot--b" style={{ bottom: `${(100 * d.comments) / top}%` }} />
              {hover === i && <div className="plot-tip"><strong>{dayLabel(d.day)}</strong><span>Upvotes: {d.votes}</span><span>Comments: {d.comments}</span><span>Threads: {d.n}</span></div>}
            </button>
          ))}
        </div>
      </div>
      <div className="plot-x" style={{ '--n': n }}>{data.map((d, i) => <small key={d.day}>{n > 14 && i % Math.ceil(n / 8) ? '' : dayLabel(d.day)}</small>)}</div>
    </div>
  )
}
