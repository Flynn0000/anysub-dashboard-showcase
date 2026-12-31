export const HEAT_WINDOWS = ['00–04', '04–08', '08–12', '12–16', '16–20', '20–24']
export const HEAT_WINDOW_DETAILS = ['00:00–04:00', '04:00–08:00', '08:00–12:00', '12:00–16:00', '16:00–20:00', '20:00–24:00']

export const HEAT_COMMUNITIES = {
  'LEVEL8 Cases': ['r/manybaggers', 'r/onebag', 'r/travel', 'r/BuyItForLife'],
  Firmoo: ['r/glasses', 'r/eyewear', 'r/optometry'],
  DDPAI: ['r/dashcam', 'r/dashcams', 'r/cars'],
  'INIU shop': ['r/UsbCHardware', 'r/PowerBanks', 'r/Android'],
  Daybreak: ['r/Coffee', 'r/espresso', 'r/pourover', 'r/Barista'],
  Trailbound: ['r/hiking', 'r/Ultralight', 'r/onebag'],
}

export const PERIODS = [
  { key: 1, label: 'Last 24 hours', days: 1 },
  { key: 7, label: 'Last 7 days', days: 7 },
  { key: 14, label: 'Last 14 days', days: 14 },
  { key: 30, label: 'Last 30 days', days: 30 },
]

export const BRIEF_ITEMS = [
  { source: 'LEVEL8 Cases · r/onebag', title: 'Carry-on buyers compare size limits before purchase', action: 'Share exact dimensions and fit guidance when the buyer asks.' },
  { source: 'DDPAI · r/dashcams', title: 'Buyers ask about footage and reliability', action: 'Explain how to recover and export footage.' },
  { source: 'INIU shop · r/usbchardware', title: 'Charging heat comes up in USB-C discussions', action: 'Check the charging setup before replying.' },
  { source: 'Firmoo · r/glasses', title: 'Buyers ask about online ordering and lens clarity', action: 'Share lens options and ordering guidance.' },
]

export const workspaces = [
  {
    name: 'Safdar’s workspace',
    initials: 'SW',
    credits: 5990,
    projects: [
      { n: 'LEVEL8 Cases', l: 72, lt: ['up', 20], m: 0, mt: ['flat', 0], se: [0, 0], tracked: 0, c: 'Luggage', kw: ['carry-on', 'luggage', 'hardside'] },
      { n: 'Firmoo', l: 5, lt: ['down', 16.67], m: 4, mt: ['flat', 0], se: [1, 1], tracked: 0, c: 'Eyewear', kw: ['prescription glasses', 'blue light'] },
      { n: 'DDPAI', l: 56, lt: ['down', 12.5], m: 5, mt: ['down', 16.67], se: [1, 1], tracked: 0, c: 'Automotive', kw: ['dash cam', '4K dashcam'] },
      { n: 'INIU shop', l: 27, lt: ['up', 22.73], m: 25, mt: ['up', 25], se: [1, 1], tracked: 0, c: 'Electronics', kw: ['power bank', 'USB-C charger'] },
    ],
    metrics: [[87, 32], [175, -51], [0, 0], [10, -44]],
    queue: [
      ['risk', 'Customer switching to a competitor', 'INIU shop', '9h ago'],
      ['lead', 'Buyer considering the Air carry-on', 'LEVEL8 Cases', '1h ago'],
      ['mention', 'Charging heat raised in USB-C discussion', 'INIU shop', '19h ago'],
      ['lead', 'Buyers ask about online ordering and lens clarity', 'Firmoo', '4h ago'],
      ['mention', 'Thread asking for alternatives to a competitor', 'DDPAI', '2d ago'],
    ],
  },
  {
    name: 'Studio North',
    initials: 'SN',
    credits: 8340,
    projects: [
      { n: 'Daybreak', l: 15, lt: ['up', 0], m: 10, mt: ['up', 0], se: [1, 1], tracked: 0, c: 'Coffee', kw: ['decaf beans', 'pour-over'] },
      { n: 'Trailbound', l: 14, lt: ['up', 0], m: 8, mt: ['up', 0], se: [1, 1], tracked: 0, c: 'Outdoor', kw: ['day pack', '20L backpack'] },
    ],
    metrics: [[29, 12], [18, 6], [2, 0], [1, -20]],
    queue: [
      ['lead', 'Which decaf beans work for pour-over?', 'Daybreak', '3h ago'],
      ['mention', 'Day hikers compare pack sizes', 'Trailbound', '8h ago'],
    ],
  },
]

export const METRIC_LABELS = [
  { label: 'High-intent leads', lowerIsBetter: false },
  { label: 'Brand & competitor mentions', lowerIsBetter: false },
  { label: 'Threads needing action', lowerIsBetter: false },
  { label: 'Risk alerts', lowerIsBetter: true },
]

export const PLAN_LIMITS = (projectCount) => [
  ['Projects', `${projectCount}/10`, projectCount / 10],
  ['Tracked threads', '12/50', 12 / 50],
  ['Lead reviews this month', '65/4,000', 65 / 4000],
  ['Google keywords tracked', '3/20', 3 / 20],
  ['Team members', `${Math.max(1, projectCount - 1)}/5`, Math.max(1, projectCount - 1) / 5],
]

export const NOTICES = [
  { id: 1, kind: 'Leads', title: 'New high-intent lead in r/onebag', meta: 'LEVEL8 Cases · 12m ago', unread: true },
  { id: 2, kind: 'Brand mentions', title: 'Your brand was mentioned in r/UsbCHardware', meta: 'INIU shop · 1h ago', unread: true },
  { id: 3, kind: 'General', title: 'Weekly intelligence brief is ready', meta: 'AnySub · 3h ago', unread: true },
  { id: 4, kind: 'Leads', title: 'Buyer asking about online ordering', meta: 'Firmoo · 4h ago', unread: true },
  { id: 5, kind: 'Brand mentions', title: 'Competitor comparison thread gained traction', meta: 'DDPAI · 9h ago', unread: true },
  { id: 6, kind: 'General', title: 'Scan completed for 4 projects', meta: 'AnySub · 1d ago', unread: true },
  { id: 7, kind: 'Leads', title: 'Lead moved to “Replied”', meta: 'LEVEL8 Cases · 2d ago', unread: true },
]

export function heatRows(projects, project) {
  return projects
    .filter((p) => project === 'All projects' || p.n === project)
    .flatMap((p) =>
      (HEAT_COMMUNITIES[p.n] || []).map((name, row) => {
        const index = projects.indexOf(p) * 4 + row
        const counts = HEAT_WINDOWS.map((_, col) => {
          const posts = [3, 5, 8, 7, 12, 15][(col + (index % 3)) % 6] + ((index * 7 + col * 3) % 5)
          const comments = posts * 3 + ((index + col * 2) % 8)
          const total = posts + comments
          const level = total >= 60 ? 'Peak' : total >= 44 ? 'High' : total >= 27 ? 'Moderate' : 'Low'
          return { posts, comments, total, level, window: HEAT_WINDOW_DETAILS[col] }
        })
        return { project: p.n, name, counts }
      }),
    )
}

export function recommendHeat(rows) {
  let best = null
  rows.forEach((row) => row.counts.forEach((cell) => {
    if (!best || cell.total > best.total) best = { ...cell, name: row.name, project: row.project }
  }))
  return best
}

/* deterministic LCG series used by the Activity chart */
export function gen(n, base, vol, trend, seed) {
  let s = seed
  const out = []
  for (let i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296
    const r = s / 4294967296 - 0.5
    out.push(Math.max(0, Math.round(base + trend * i + r * vol * 2)))
  }
  return out
}
