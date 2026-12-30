import { useEffect, useRef } from 'react'

/**
 * Hosts a not-yet-converted page from the legacy single-file app.
 * The legacy document runs in embed mode (its own sidebar/top bar are hidden),
 * and in-frame navigation is mirrored back to the React router.
 */
export default function LegacyFrame({ route, navigate, known }) {
  const ref = useRef(null)
  const base = import.meta.env.BASE_URL
  const src = `${base}dashboard.html?embed=1#${route}`

  useEffect(() => {
    const frame = ref.current
    if (!frame) return undefined
    let win
    const onHash = () => {
      const h = (win.location.hash || '').replace(/^#/, '').split('/')[0].replace(/^native-/, '')
      if (h === '' || h === 'dashboard') return navigate('')
      if (known.includes(h) && h !== route) navigate(h)
    }
    const attach = () => {
      try {
        win = frame.contentWindow
        win.addEventListener('hashchange', onHash)
      } catch { /* cross-origin: ignore */ }
    }
    frame.addEventListener('load', attach)
    return () => {
      frame.removeEventListener('load', attach)
      try { win && win.removeEventListener('hashchange', onHash) } catch { /* noop */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  return <iframe key={route} ref={ref} className="legacy-frame" title={`AnySub ${route}`} src={src} />
}
