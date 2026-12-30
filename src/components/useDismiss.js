import { useEffect } from 'react'

/** Close a floating element on outside click / Escape. */
export default function useDismiss(open, onClose, refs) {
  useEffect(() => {
    if (!open) return undefined
    const down = (e) => {
      if (refs.some((r) => r.current && r.current.contains(e.target))) return
      onClose()
    }
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}
