const PATHS = {
  dash: 'M4 4h6v7H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 15h6v5H4z',
  leads: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  at: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1',
  threads: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  bookmark: 'M6 4h12v17l-6-4-6 4z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  pen: 'M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16zM14 6l3 3',
  reply: 'M10 8L4 12l6 4M4 12h10a6 6 0 0 1 6 6',
  blueprint: 'M5 3h10l4 4v14H5zM14 3v5h5M9 13h6M9 17h6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  bolt: 'M13 2L5 14h6l-1 8 8-12h-6z',
  plus: 'M12 5v14M5 12h14',
  chev: 'M6 9l6 6 6-6',
  chevr: 'M9 6l6 6-6 6',
  chevl: 'M15 6l-6 6 6 6',
  refresh: 'M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5',
  more: 'M12 6h.01M12 12h.01M12 18h.01',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4l13 8-13 8z',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  arrowup: 'M12 19V5M6 11l6-6 6 6',
  arrowdown: 'M12 5v14M6 13l6 6 6-6',
  spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z',
}

export default function Icon({ name, size = 18, stroke = 1.7, className, style }) {
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] || PATHS.dash} />
    </svg>
  )
}
