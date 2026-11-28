import { motion } from 'framer-motion'
import { useId } from 'react'
import { content } from '../config/content'
import { colors } from '../config/theme'

const HEART =
  'M100 172C66 147 30 120 30 80 30 54 49 36 72 36 86 36 95 43 100 54 105 43 114 36 128 36 151 36 170 54 170 80 170 120 134 147 100 172Z'
const HEART_INNER =
  'M100 160C71 138 41 114 41 81 41 61 56 47 73 47 85 47 94 55 100 67 106 55 115 47 127 47 144 47 159 61 159 81 159 114 129 138 100 160Z'

type Props = {
  className?: string
  /** Прорисовывать контур при появлении. */
  draw?: boolean
  tone?: 'burgundy' | 'gold'
  /** Фото внутри сердца вместо монограммы. */
  photo?: string
}

/** Изящное сердце с монограммой SH — линейная гравировка. */
export default function MonogramHeart({ className, draw = false, tone = 'burgundy', photo }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const main = tone === 'burgundy' ? colors.burgundy : colors.gold
  const accent = colors.gold
  const pathAnim = draw
    ? { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 1.8, ease: [0.4, 0, 0.2, 1] as const } }
    : {}

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <linearGradient id={`mh-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={main} stopOpacity="0.95" />
          <stop offset="1" stopColor={main} stopOpacity="0.75" />
        </linearGradient>
        <clipPath id={`mc-${uid}`}>
          <path d={HEART_INNER} />
        </clipPath>
        <radialGradient id={`mv-${uid}`} cx="50%" cy="42%" r="62%">
          <stop offset="0.6" stopColor="#3b1a22" stopOpacity="0" />
          <stop offset="1" stopColor="#3b1a22" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      {photo && (
        <motion.g
          {...(draw ? { initial: { opacity: 0, scale: 1.04 }, animate: { opacity: 1, scale: 1 }, transition: { delay: 0.5, duration: 1.8, ease: [0.22, 0.61, 0.36, 1] as const } } : {})}
          style={{ transformOrigin: '100px 100px' }}
        >
          <path d={HEART} fill="#FFF8F0" />
          <g clipPath={`url(#mc-${uid})`}>
            <image href={photo} x="38" y="44" width="124" height="124" preserveAspectRatio="xMidYMid slice" />
            {/* лёгкий тёплый тон и мягкая виньетка, чтобы фото вписалось в палитру */}
            <path d={HEART_INNER} fill="#E8C4C4" opacity="0.1" style={{ mixBlendMode: 'soft-light' }} />
            <path d={HEART_INNER} fill={`url(#mv-${uid})`} />
          </g>
        </motion.g>
      )}
      <motion.path d={HEART} fill="none" stroke={`url(#mh-${uid})`} strokeWidth="2.6" strokeLinecap="round" {...pathAnim} />
      <motion.path
        d={HEART_INNER}
        fill="none"
        stroke={accent}
        strokeWidth={photo ? 1.6 : 1}
        strokeOpacity="0.85"
        {...(draw ? { ...pathAnim, transition: { ...pathAnim.transition, delay: 0.35 } } : {})}
      />
      {/* маленькие завитки-листочки у верхней ложбинки */}
      <motion.path
        d="M100 54C96 44 88 40 82 42M100 54C104 44 112 40 118 42"
        fill="none"
        stroke={accent}
        strokeWidth="1"
        strokeLinecap="round"
        {...(draw ? { ...pathAnim, transition: { ...pathAnim.transition, delay: 0.6 } } : {})}
      />
      {!photo && (
      <motion.text
        x="100"
        y="118"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontStyle="italic"
        fontWeight={500}
        fontSize="50"
        letterSpacing="-1.5"
        fill={main}
        {...(draw ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 0.9, duration: 1.2 } } : {})}
      >
        {content.monogram}
      </motion.text>
      )}
    </svg>
  )
}
