import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import useDismiss from './useDismiss.js'

/** Pill-shaped dropdown. Options: array of {value,label} or plain strings. */
export default function Select({ value, options, onChange, variant = 'page', align = 'left', label, disabled }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useDismiss(open, () => setOpen(false), [root])
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const current = opts.find((o) => o.value === value)
  return (
    <div className={`select select--${variant}`} ref={root}>
      <button type="button" className="select-btn" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span>{current ? current.label : value}</span>
        <Icon name="chev" size={14} className="select-chev" />
      </button>
      {open && (
        <ul className={`select-menu select-menu--${align}`} role="listbox">
          {opts.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value} onClick={() => { onChange(o.value); setOpen(false) }}>
                {o.label}
                {o.value === value && <Icon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
