import RosePetals from './RosePetals'
import { colors } from '../config/theme'

type Props = { reduced: boolean }

/**
 * Тёплый молочный фон: рассеянный свет, мягкая виньетка,
 * текстура бумаги, едва заметные блики и лепестки.
 */
export default function RomanticBackground({ reduced }: Props) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ background: colors.milk }}>
      {/* рассеянный тёплый свет */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(120% 70% at 50% 42%, rgba(255,251,245,1) 0%, rgba(255,248,240,0) 60%),
            radial-gradient(70% 50% at 12% 8%, rgba(232,196,196,0.38) 0%, rgba(232,196,196,0) 70%),
            radial-gradient(65% 45% at 92% 96%, rgba(232,196,196,0.34) 0%, rgba(232,196,196,0) 70%),
            radial-gradient(60% 40% at 88% 6%, rgba(201,164,120,0.18) 0%, rgba(201,164,120,0) 70%),
            linear-gradient(180deg, #FFF8F0 0%, #F8EDE3 55%, #F5E9DF 100%)`,
        }}
      />
      {/* световые блики */}
      <div
        className="glow absolute rounded-full"
        style={{ width: '70vmax', height: '70vmax', left: '-20vmax', top: '-28vmax', background: 'radial-gradient(circle, rgba(255,236,206,0.55) 0%, rgba(255,236,206,0) 62%)' }}
      />
      <div
        className="glow absolute rounded-full"
        style={{ width: '55vmax', height: '55vmax', right: '-22vmax', bottom: '-20vmax', animationDelay: '-4s', background: 'radial-gradient(circle, rgba(240,205,200,0.45) 0%, rgba(240,205,200,0) 62%)' }}
      />
      {[
        { x: '18%', y: '22%', s: 7, d: '0s' },
        { x: '82%', y: '30%', s: 5, d: '-3s' },
        { x: '72%', y: '78%', s: 9, d: '-6s' },
        { x: '10%', y: '70%', s: 6, d: '-2s' },
      ].map((b, i) => (
        <span
          key={i}
          className="glow absolute rounded-full"
          style={{
            left: b.x,
            top: b.y,
            width: b.s,
            height: b.s,
            animationDelay: b.d,
            background: 'radial-gradient(circle, rgba(255,240,215,0.95), rgba(201,164,120,0) 70%)',
            boxShadow: '0 0 18px 6px rgba(232,206,170,0.35)',
          }}
        />
      ))}
      {/* текстура бумаги */}
      <div className="paper-texture absolute inset-0 opacity-[0.35] mix-blend-multiply" />
      <RosePetals reduced={reduced} />
      {/* виньетка */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(130% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(120,70,60,0.13) 100%)' }} />
    </div>
  )
}
