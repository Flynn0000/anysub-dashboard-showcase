import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'

export default function ScanStatus() {
  const [scannedAt, setScannedAt] = useState(() => Date.now() - 2 * 60000)
  const [scanning, setScanning] = useState(false)
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000)
    return () => clearInterval(t)
  }, [])
  const mins = Math.max(0, Math.floor((Date.now() - scannedAt) / 60000))
  const rescan = () => {
    if (scanning) return
    setScanning(true)
    setTimeout(() => { setScannedAt(Date.now()); setScanning(false) }, 1400)
  }
  return (
    <div className="scan-control">
      <span className="dl-scan" aria-live="polite">
        <i className="dot" />
        {scanning ? 'Scanning…' : mins === 0 ? 'Last scan just now' : `Last scan ${mins}m ago`}
      </span>
      <button type="button" className={`scan-refresh${scanning ? ' spin' : ''}`} onClick={rescan} aria-label="Scan now" disabled={scanning}>
        <Icon name="refresh" size={15} />
      </button>
    </div>
  )
}
