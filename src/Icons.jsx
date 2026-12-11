// Kleine eigene Icons (SVG), damit keine Emoji oder fremden Icon-Pakete nötig sind.
const P = {
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
  paw: 'M7 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm10 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM10 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm4 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm-2 5c3 0 6 4 6 6.5 0 1.6-1.4 2.5-3 2.5-1.3 0-2-.6-3-.6s-1.7.6-3 .6c-1.6 0-3-.9-3-2.5C6 16 9 12 12 12Z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  flame: 'M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-1 2-2 3-4 4 0-2-1-4-1-5-3 3-5 7-5 11a7 7 0 0 0 7 7Z',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z',
  key: 'M14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 0h8m-3 0v3m-3-3v2',
  phone: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z',
  house: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z',
  snow: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2',
  alert: 'M12 3 2 20h20L12 3Zm0 6v5m0 3v.5',
  check: 'M4 12l5 5L20 6',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  play: 'M7 4v16l13-8L7 4Z',
  pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
  thermo: 'M10 13V5a2 2 0 1 1 4 0v8a4 4 0 1 1-4 0Z',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l7-7a5 5 0 0 1 7 7l-7 7ZM7 10l7 7',
}

export function Icon({ name, size = 20, stroke = 2, ...rest }) {
  const fill = name === 'play' || name === 'pause' || name === 'bolt'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={P[name]} />
    </svg>
  )
}

// Logo: Haus mit Schneeflocke im Türschild
export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--signal)" />
      <path d="M7 15 16 8l9 7v10H7V15Z" fill="#fff" />
      <rect x="12.5" y="15.5" width="7" height="7" rx="1.2" fill="var(--signal)" />
      <path d="M16 16.5v5M13.8 17.8l4.4 2.4M13.8 20.2l4.4-2.4" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
