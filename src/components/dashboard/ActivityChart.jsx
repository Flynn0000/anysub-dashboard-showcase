import { useEffect, useMemo, useRef, useState } from 'react'
import Select from '../Select.jsx'
import { gen } from '../../data/workspaces.js'

const METRICS = [{ value: 'Leads', label: 'Leads' }, { value: 'Mentions', label: 'Mentions' }]
const LEVEL8 = { Leads: [5, 8, 4, 7, 6, 8, 5], Mentions: [3, 4, 2, 5, 3, 4, 2] }
const H = 250
const PAD = { l: 34, r: 14, t: 14, b: 28 }

function seriesFor(project, metric, days) {
  if (project.n === 'LEVEL8 Cases' && days === 7) return LEVEL8[metric]
  const total = metric === 'Leads' ? project.l : project.m
  const base = Math.max(0.6, total / days)
  const seed = project.n.length * 97 + days * 13 + (metric === 'Leads' ? 1 : 5)
  return gen(days, base, base * 0.7, 0, seed)
}

function smooth(pts) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += `C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`
  }
  return d
}

function dayLabel(offset, days) {
  const d = new Date()
  d.setDate(d.getDate() - (days - 1 - offset))
  return days <= 7
    ? d.toLocaleDateString('en-US', { weekday: 'short' })
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function ActivityChart({ projects, projectOptions, project, setProject, days, periodLabel }) {
  const [metric, setMetric] = useState('Leads')
  const [show, setShow] = useState({ cur: true, prev: true })
  const [hover, setHover] = useState(null)
  const [width, setWidth] = useState(720)
  const wrap = useRef(null)

  useEffect(() => {
    if (!wrap.current) return undefined
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.floor(e.contentRect.width))))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const proj = projects.find((p) => p.n === project) || projects[0]
  const cur = useMemo(() => seriesFor(proj, metric, days), [proj, metric, days])
  const prev = useMemo(() => gen(days, Math.max(0.6, cur.reduce((a, b) => a + b, 0) / days) * 0.85, 1.6, 0, proj.n.length * 31 + days), [cur, proj, days])
  const total = cur.reduce((a, b) => a + b, 0)

  const max = Math.max(4, ...(show.cur ? cur : [0]), ...(show.prev ? prev : [0]))
  const top = Math.ceil(max / 3) * 3
  const iw = width - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const x = (i) => PAD.l + (days === 1 ? iw / 2 : (i / (days - 1)) * iw)
  const y = (v) => PAD.t + ih - (v / top) * ih
  const toPts = (arr) => arr.map((v, i) => [x(i), y(v)])
  const curPts = toPts(cur)
  const prevPts = toPts(prev)
  const curPath = smooth(curPts)
  const area = `${curPath}L${x(days - 1)},${PAD.t + ih}L${x(0)},${PAD.t + ih}Z`
  const ticks = [0, 1, 2, 3].map((t) => (top / 3) * t)
  const everyLabel = Math.ceil(days / 7)

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left
    const i = days === 1 ? 0 : Math.round(((px - PAD.l) / iw) * (days - 1))
    setHover(Math.max(0, Math.min(days - 1, i)))
  }
  const tipLeft = hover === null ? 0 : Math.min(width - 150, Math.max(4, x(hover) + 12))

  return (
    <>
      <div className="dl-cardhead">
        <div>
          <h2 className="dl-h2">Activity overview</h2>
          <p className="dl-period"><b>{total} {metric.toLowerCase()}</b><span>{days} days · {proj.n}</span></p>
        </div>
        <div className="dl-selects">
          <Select variant="chart" value={project} options={projectOptions} onChange={setProject} align="right" label="Project" />
          <Select variant="chart" value={metric} options={METRICS} onChange={setMetric} align="right" label="Metric" />
        </div>
      </div>
      <div className="dl-chart" ref={wrap}>
        <svg width={width} height={H} role="img" aria-label={`${metric} per day for ${proj.n}, ${periodLabel}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
          <defs>
            <linearGradient id="actArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#08b3a8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#08b3a8" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} className="grid-line" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="axis">{Math.round(t)}</text>
            </g>
          ))}
          {cur.map((_, i) => (i % everyLabel === 0 || i === days - 1) && (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="axis">{dayLabel(i, days)}</text>
          ))}
          {show.prev && <path d={smooth(prevPts)} className="line-prev" />}
          {show.cur && <><path d={area} fill="url(#actArea)" /><path d={curPath} className="line-cur" pathLength="1" /></>}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + ih} className="crosshair" />
              {show.prev && <circle cx={x(hover)} cy={y(prev[hover])} r="4.5" className="dot-prev" />}
              {show.cur && <circle cx={x(hover)} cy={y(cur[hover])} r="5.5" className="dot-cur" />}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div className="chart-tip" style={{ left: tipLeft, top: 18 }}>
            <strong>{dayLabel(hover, days)}</strong>
            {show.cur && <span><i className="sw sw--cur" />{metric} <b>{cur[hover]}</b></span>}
            {show.prev && <span><i className="sw sw--prev" />Previous <b>{prev[hover]}</b></span>}
          </div>
        )}
      </div>
      <div className="dl-legend">
        <button type="button" className="dl-legend-btn" aria-pressed={show.cur} onClick={() => setShow((s) => ({ ...s, cur: !s.cur }))}><i className="sw sw--cur" />This period</button>
        <button type="button" className="dl-legend-btn" aria-pressed={show.prev} onClick={() => setShow((s) => ({ ...s, prev: !s.prev }))}><i className="sw sw--prev" />Previous period</button>
      </div>
    </>
  )
}
