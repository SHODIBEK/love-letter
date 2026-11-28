import { useId, useMemo } from 'react'
import { shades } from '../config/theme'
import { content } from '../config/content'

/** Неровный контур капли сургуча — гладкая замкнутая кривая с «наплывами». */
function waxBlobPath(cx: number, cy: number, r: number) {
  const pts: [number, number][] = []
  const n = 28
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const wobble =
      Math.sin(a * 3 + 0.6) * 0.035 + Math.sin(a * 5 + 1.9) * 0.025 + Math.sin(a * 9 + 0.3) * 0.012 + (i % 7 === 2 ? 0.05 : 0)
    const rr = r * (1 + wobble)
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr])
  }
  // Catmull-Rom → кубические Безье
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d + 'Z'
}

export const HEART_PATH =
  'M100 146C74 127 54 110 54 86 54 71 65 61 78 61 88 61 95 67 100 76 105 67 112 61 122 61 135 61 146 71 146 86 146 110 126 127 100 146Z'

type Props = { className?: string }

export default function WaxSeal({ className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const blob = useMemo(() => waxBlobPath(100, 100, 86), [])
  const id = (s: string) => `${s}-${uid}`

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={id('wax')} cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor={shades.waxLight} />
          <stop offset="0.45" stopColor={shades.wax} />
          <stop offset="0.85" stopColor={shades.waxDeep} />
          <stop offset="1" stopColor={shades.waxShadow} />
        </radialGradient>
        <radialGradient id={id('well')} cx="55%" cy="60%" r="70%">
          <stop offset="0" stopColor={shades.wax} />
          <stop offset="0.7" stopColor={shades.waxDeep} />
          <stop offset="1" stopColor="#5a1d2b" />
        </radialGradient>
        <linearGradient id={id('gold')} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#F4E2BF" />
          <stop offset="0.35" stopColor={shades.goldLight} />
          <stop offset="0.6" stopColor="#C9A478" />
          <stop offset="1" stopColor={shades.goldDeep} />
        </linearGradient>
        <linearGradient id={id('goldEdge')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3DA" />
          <stop offset="1" stopColor="#8E6A3E" />
        </linearGradient>
        <radialGradient id={id('spec')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={id('shadow')} x="-30%" y="-30%" width="160%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
          <feOffset dy="6" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.45" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id('grain')} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={id('emboss')}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.6" />
          <feOffset dx="-0.6" dy="-0.8" result="hi" />
          <feFlood floodColor="#FFF6E0" floodOpacity="0.8" />
          <feComposite in2="hi" operator="in" result="hiC" />
          <feMerge>
            <feMergeNode in="hiC" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* капля сургуча */}
      <g filter={`url(#${id('shadow')})`}>
        <path d={blob} fill={`url(#${id('wax')})`} />
      </g>
      <path d={blob} fill="#000" filter={`url(#${id('grain')})`} opacity="0.5" />
      {/* наплыв по краю */}
      <path d={blob} fill="none" stroke="#C46A7C" strokeOpacity="0.35" strokeWidth="2" transform="translate(-1.2 -1.6)" />

      {/* вдавленное углубление от штампа */}
      <circle cx="100" cy="102" r="66" fill={`url(#${id('well')})`} />
      <circle cx="100" cy="102" r="66" fill="none" stroke={shades.waxShadow} strokeOpacity="0.7" strokeWidth="2.5" transform="translate(0.8 1.2)" />
      <circle cx="100" cy="102" r="66.5" fill="none" stroke="#D07A8B" strokeOpacity="0.55" strokeWidth="1.4" transform="translate(-1 -1.4)" />
      {/* орнаментальное кольцо из точек */}
      <circle cx="100" cy="102" r="58" fill="none" stroke="#C9788A" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="0.1 5.2" strokeLinecap="round" />

      {/* золотое сердце */}
      <g filter={`url(#${id('shadow')})`} transform="translate(0 2)">
        <path d={HEART_PATH} fill={`url(#${id('gold')})`} />
      </g>
      <path d={HEART_PATH} transform="translate(0 2)" fill="none" stroke={`url(#${id('goldEdge')})`} strokeWidth="2" />
      <path
        d={HEART_PATH}
        transform="translate(100 104) scale(0.84) translate(-100 -102)"
        fill="none"
        stroke="#9C7746"
        strokeOpacity="0.55"
        strokeWidth="1.1"
      />
      <text
        x="100"
        y="111"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontStyle="italic"
        fontWeight={600}
        fontSize="34"
        letterSpacing="-1"
        fill="#8A6437"
        filter={`url(#${id('emboss')})`}
      >
        {content.monogram}
      </text>

      {/* блик */}
      <ellipse cx="72" cy="58" rx="30" ry="14" transform="rotate(-28 72 58)" fill={`url(#${id('spec')})`} opacity="0.55" />
      <ellipse cx="128" cy="76" rx="9" ry="4" transform="rotate(-20 128 76)" fill="#fff" opacity="0.28" />
    </svg>
  )
}
