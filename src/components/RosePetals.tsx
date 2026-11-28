import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { petals as cfg } from '../config/animation'
import { shades } from '../config/theme'

/** Детерминированный псевдослучайный генератор — лепестки одинаковы между рендерами. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const PETAL_PATHS = [
  'M20 44C9 37 3 27 4 17 5 8 11 2 17 4 19 5 20 7 20 7 20 7 22 4 26 3 32 2 37 9 36 18 35 29 29 38 20 44Z',
  'M21 45C11 40 4 30 5 19 6 10 12 3 18 5L21 8 24 4C30 2 36 8 36 17 37 30 30 40 21 45Z',
  'M19 44C10 38 4 28 6 18 8 9 14 3 19 6 21 7 22 5 25 4 31 3 36 10 34 20 32 31 27 39 19 44Z',
]

type Props = { reduced: boolean }

export default function RosePetals({ reduced }: Props) {
  const items = useMemo(() => {
    const n = reduced ? cfg.countReduced : cfg.count
    return Array.from({ length: n }, (_, i) => {
      const r = (k: number) => rand(i * 13 + k)
      const size = 14 + r(1) * 18
      const dur = cfg.minDuration + r(2) * (cfg.maxDuration - cfg.minDuration)
      return {
        id: i,
        left: `${r(3) * 100}%`,
        size,
        path: PETAL_PATHS[i % PETAL_PATHS.length],
        opacity: 0.22 + r(4) * 0.3,
        blur: size < 18 ? 1.2 : r(5) > 0.75 ? 0.6 : 0,
        style: {
          '--dur': `${dur}s`,
          '--delay': `${-r(6) * dur}s`,
          '--dx': `${(r(7) - 0.5) * 18}vw`,
          '--sway': `${(r(8) - 0.5) * 60}px`,
          '--r0': `${r(9) * 360}deg`,
        } as CSSProperties,
        tone: r(10) > 0.55 ? 'deep' : 'soft',
      }
    })
  }, [reduced])

  if (!items.length) return null

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={{ ...p.style, left: p.left, width: p.size, height: p.size * 1.15, opacity: p.opacity, filter: p.blur ? `blur(${p.blur}px)` : undefined }}
        >
          <svg viewBox="0 0 40 46" width="100%" height="100%">
            <defs>
              <radialGradient id={`pg-${p.id}`} cx="35%" cy="30%" r="80%">
                <stop offset="0" stopColor={p.tone === 'deep' ? shades.waxLight : '#F6DCDC'} />
                <stop offset="0.6" stopColor={p.tone === 'deep' ? shades.wax : shades.lining} />
                <stop offset="1" stopColor={p.tone === 'deep' ? shades.waxDeep : shades.liningDeep} />
              </radialGradient>
            </defs>
            <path d={p.path} fill={`url(#pg-${p.id})`} />
            <path d="M19 40C18 30 17 20 21 8" stroke="#fff" strokeOpacity=".25" strokeWidth=".8" fill="none" />
          </svg>
        </div>
      ))}
    </div>
  )
}
