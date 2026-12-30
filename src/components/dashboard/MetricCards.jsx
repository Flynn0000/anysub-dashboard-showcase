import Icon from '../Icon.jsx'
import { METRIC_LABELS } from '../../data/workspaces.js'

export function Trend({ dir, pct, lowerIsBetter }) {
  if (dir === 'flat' || pct === 0) return <span className="dl-trend dl-trend--flat">0%</span>
  const good = lowerIsBetter ? dir === 'down' : dir === 'up'
  return (
    <span className={`dl-trend ${good ? 'dl-trend--up' : 'dl-trend--down'}`}>
      <Icon name={dir === 'up' ? 'arrowup' : 'arrowdown'} size={11} stroke={2.2} />
      {Number.isInteger(pct) ? pct : pct.toFixed(2).replace(/0$/, '')}%
    </span>
  )
}

export default function MetricCards({ workspace, days }) {
  return (
    <div className="dl-metrics" role="list">
      {workspace.metrics.map(([value, change], i) => {
        const { label, lowerIsBetter } = METRIC_LABELS[i]
        const scaled = Math.round((value * days) / 7)
        return (
          <div className="dl-metric" role="listitem" key={label}>
            <span className="dl-metric-label">{label}</span>
            <div className="dl-metric-row">
              <span className="dl-number">{scaled}</span>
              <Trend dir={change > 0 ? 'up' : change < 0 ? 'down' : 'flat'} pct={Math.abs(change)} lowerIsBetter={lowerIsBetter} />
            </div>
            <span className="dl-vs">vs previous {days === 1 ? '24 hours' : `${days} days`}</span>
          </div>
        )
      })}
    </div>
  )
}
