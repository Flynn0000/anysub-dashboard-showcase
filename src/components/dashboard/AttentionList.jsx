import { useState } from 'react'

const FILTERS = [['all', 'All'], ['risk', 'Risk'], ['lead', 'Lead'], ['mention', 'Mention']]
const TAG = { risk: 'Risk', lead: 'Lead', mention: 'Mention' }

export default function AttentionList({ queue, onOpen }) {
  const [filter, setFilter] = useState('all')
  const rows = queue.filter(([kind]) => filter === 'all' || kind === filter)
  return (
    <>
      <div className="dl-cardhead">
        <h2 className="dl-h2">Needs attention today</h2>
        <span className="dl-cardmeta">{queue.length} to review</span>
      </div>
      <div className="dl-filters" role="group" aria-label="Filter">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" className="dl-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>
      <ul className="dl-queue">
        {rows.map(([kind, title, project, when]) => (
          <li key={title} className="dl-qrow" tabIndex={0} role="button" onClick={() => onOpen([kind, title, project, when])} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen([kind, title, project, when]))}>
            <h3>{title}</h3>
            <span className={`dl-tag dl-tag--${kind}`}><i />{TAG[kind]}</span>
            <small>{project} · {when}</small>
          </li>
        ))}
        {rows.length === 0 && <li className="dl-empty">Nothing needs attention here.</li>}
      </ul>
    </>
  )
}
