import { useMemo, useState } from 'react'
import Select from '../Select.jsx'
import { HEAT_WINDOWS, heatRows, recommendHeat } from '../../data/workspaces.js'

export default function HeatMap({ projects, projectOptions, project, setProject }) {
  const rows = useMemo(() => heatRows(projects, project), [projects, project])
  const best = useMemo(() => recommendHeat(rows), [rows])
  const [sel, setSel] = useState(null)
  const picked = sel && rows.find((r) => r.name === sel.name)?.counts[sel.col]
  const shown = picked ? { ...picked, name: sel.name } : best

  return (
    <>
      <div className="dl-cardhead">
        <div>
          <h2 className="dl-h2">Best times to engage</h2>
          <p className="dl-sub">Eastern Time · 4-hour windows</p>
        </div>
        <Select variant="chart" value={project} options={projectOptions} onChange={(v) => { setProject(v); setSel(null) }} align="right" label="Project" />
      </div>
      <div className="dl-heat" role="table" aria-label="Best times to engage">
        <div className="dl-heat-line" role="row">
          <span className="heat-corner" role="columnheader">Subreddit</span>
          {HEAT_WINDOWS.map((w) => <span key={w} className="dl-heat-head" role="columnheader">{w}</span>)}
        </div>
        {rows.map((row) => (
          <div className="dl-heat-line" role="row" key={row.name}>
            <span className="dl-heat-row" role="rowheader">{row.name}</span>
            {row.counts.map((c, col) => (
              <button
                key={col}
                type="button"
                role="cell"
                className={`dl-heat-btn${sel && sel.name === row.name && sel.col === col ? ' is-selected' : ''}`}
                data-level={c.level}
                title={`${row.name} · ${c.window} ET · ${c.level} (${c.posts} posts, ${c.comments} comments)`}
                aria-label={`${row.name}, ${c.window} Eastern Time, ${c.level}: ${c.posts} posts and ${c.comments} comments`}
                onClick={() => setSel({ name: row.name, col })}
              />
            ))}
          </div>
        ))}
      </div>
      {shown && (
        <p className="dl-callout">
          <b>{picked ? `${shown.level} activity` : 'Recommended'}</b>
          <span>{shown.name} · {shown.window} ET · {shown.posts} posts, {shown.comments} comments</span>
        </p>
      )}
      <div className="dl-heat-key" aria-hidden="true">
        {['Low', 'Moderate', 'High', 'Peak'].map((l) => <span key={l}><i data-level={l} />{l}</span>)}
      </div>
    </>
  )
}
