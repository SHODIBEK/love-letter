import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useId } from 'react'
import paperUrl from '../assets/paper.webp'
import WaxSeal from './WaxSeal'
import { ease, ms, opening as T } from '../config/animation'
import { shades } from '../config/theme'

/**
 * Конверт в системе координат 1000×700.
 * Слои снизу вверх:
 *   задняя стенка (внутренняя сторона с подкладкой) → письмо (children)
 *   → карман (боковые и нижний клапаны) → тень клапана → верхний клапан (3D) → сургучная печать
 */

const W = 1000
const H = 700
const FLAP_H = 420
const FLAP_PATH = 'M0,0 L1000,0 L540,394 Q500,426 460,394 Z'
const LEFT_PATH = 'M0,0 L478,360 Q502,380 478,398 L0,700 Z'
const RIGHT_PATH = 'M1000,0 L522,360 Q498,380 522,398 L1000,700 Z'
const BOTTOM_PATH = 'M0,700 L456,404 Q500,374 544,404 L1000,700 Z'

type Props = {
  opening: boolean
  reduced: boolean
  flapBehind: boolean
  letterFront: boolean
  children: ReactNode
}

function shellOut(opening: boolean, reduced: boolean) {
  if (!opening) return { opacity: 1, y: '0%', scale: 1 }
  if (reduced) return { opacity: 0, transition: { duration: 0.5, ease: ease.soft } }
  return {
    opacity: 0,
    y: '14%',
    scale: 0.94,
    transition: { delay: ms(T.zoom.start), duration: ms(T.zoom.end - T.zoom.start), ease: ease.soft },
  }
}

function PaperPattern({ id, size = 320 }: { id: string; size?: number }) {
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={size} height={size}>
      <image href={paperUrl} width={size} height={size} preserveAspectRatio="xMidYMid slice" />
    </pattern>
  )
}

const multiply = { mixBlendMode: 'multiply' as const }

export default function LoveEnvelope({ opening, reduced, flapBehind, letterFront, children }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (s: string) => `${s}-${uid}`
  const shell = shellOut(opening, reduced)
  const flapping = opening && !reduced

  return (
    <div className="relative h-full w-full">
      {/* мягкая тень под конвертом */}
      <motion.div
        aria-hidden
        className="absolute inset-x-[4%] -bottom-[8%] h-[24%] rounded-[50%]"
        style={{ background: 'radial-gradient(closest-side, rgba(92,46,38,0.30), rgba(92,46,38,0))', filter: 'blur(10px)' }}
        animate={shell}
        initial={false}
      />

      {/* ── Задняя стенка: внутренняя сторона и подкладка ── */}
      <motion.div
        aria-hidden
        className="absolute inset-0 z-10 overflow-hidden"
        style={{
          borderRadius: '1.6% / 2.3%',
          boxShadow:
            '0 1px 2px rgba(80,40,30,0.12), 0 14px 30px -12px rgba(90,45,35,0.38), 0 36px 70px -28px rgba(90,45,35,0.34)',
        }}
        animate={shell}
        initial={false}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <PaperPattern id={id('paperB')} />
            <linearGradient id={id('inside')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={shades.paperShade} />
              <stop offset="0.55" stopColor={shades.paperDeep} />
              <stop offset="1" stopColor="#CDB79F" />
            </linearGradient>
            <linearGradient id={id('lining')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={shades.liningLight} />
              <stop offset="1" stopColor={shades.liningDeep} />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill={`url(#${id('inside')})`} />
          <rect x="34" y="30" width="932" height="500" fill={`url(#${id('lining')})`} />
          <rect width={W} height={H} fill={`url(#${id('paperB')})`} style={multiply} opacity="0.55" />
          <rect width={W} height="160" fill="#5a3326" opacity="0.08" />
        </svg>
      </motion.div>

      {/* ── Письмо ── */}
      <div className="absolute inset-0" style={{ zIndex: letterFront ? 45 : 20 }}>
        {children}
      </div>

      {/* ── Карман: боковые и нижний клапаны ── */}
      <motion.div aria-hidden className="absolute inset-0 z-30" animate={shell} initial={false}>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          <defs>
            <PaperPattern id={id('paperP')} />
            <clipPath id={id('round')}>
              <rect width={W} height={H} rx="16" ry="16" />
            </clipPath>
            <linearGradient id={id('left')} x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0" stopColor="#F8F0E4" />
              <stop offset="0.65" stopColor="#EFE3D3" />
              <stop offset="1" stopColor="#E2D2BE" />
            </linearGradient>
            <linearGradient id={id('right')} x1="1" y1="0.5" x2="0" y2="0.5">
              <stop offset="0" stopColor="#EEE2D2" />
              <stop offset="0.65" stopColor="#E6D7C4" />
              <stop offset="1" stopColor="#D9C6B0" />
            </linearGradient>
            <linearGradient id={id('bottom')} x1="0.5" y1="1" x2="0.5" y2="0.5">
              <stop offset="0" stopColor="#F6EDE1" />
              <stop offset="1" stopColor="#EADDCB" />
            </linearGradient>
            <filter id={id('soft')} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <filter id={id('softS')} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g clipPath={`url(#${id('round')})`}>
            {/* тени клапанов на внутреннюю стенку */}
            <path d={LEFT_PATH} fill="#4a2a20" opacity="0.22" filter={`url(#${id('soft')})`} transform="translate(6 -4)" />
            <path d={RIGHT_PATH} fill="#4a2a20" opacity="0.22" filter={`url(#${id('soft')})`} transform="translate(-6 -4)" />
            <path d={LEFT_PATH} fill={`url(#${id('left')})`} />
            <path d={RIGHT_PATH} fill={`url(#${id('right')})`} />
            {/* тень нижнего клапана на боковые */}
            <path d={BOTTOM_PATH} fill="#4a2a20" opacity="0.32" filter={`url(#${id('softS')})`} transform="translate(0 -6)" />
            <path d={BOTTOM_PATH} fill={`url(#${id('bottom')})`} />
            {/* фактура бумаги */}
            <path d={`${LEFT_PATH} ${RIGHT_PATH} ${BOTTOM_PATH}`} fill={`url(#${id('paperP')})`} style={multiply} opacity="0.6" />
            {/* световые кромки сгибов */}
            <path d="M0,700 L456,404 Q500,374 544,404 L1000,700" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2" />
            <path d="M0,2 L478,360 Q502,380 478,398" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" />
            <path d="M1000,2 L522,360 Q498,380 522,398" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.6" />
            {/* толщина бумаги по периметру */}
            <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="15" fill="none" stroke="#B89E84" strokeOpacity="0.35" strokeWidth="3" />
            <rect x="4" y="4" width={W - 8} height={H - 8} rx="13" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
          </g>
        </svg>
      </motion.div>

      {/* ── Тень закрытого клапана на кармане ── */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[35]"
        style={{ height: `${(FLAP_H / H) * 100}%` }}
        initial={false}
        animate={opening ? { opacity: 0, transition: { delay: ms(T.flap.start), duration: 0.25 } } : { opacity: 1 }}
      >
        <svg viewBox={`0 0 ${W} ${FLAP_H}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          <defs>
            <filter id={id('flapShadow')} x="-10%" y="-10%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>
          <path d={FLAP_PATH} fill="#3e2219" opacity="0.42" filter={`url(#${id('flapShadow')})`} transform="translate(0 12)" />
        </svg>
      </motion.div>

      {/* ── Верхний клапан: 3D-раскрытие ── */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: flapBehind ? 15 : 40, perspective: 1400, perspectiveOrigin: '50% 0%' }}
        animate={shell}
        initial={false}
      >
        <motion.div
          aria-hidden
          className="preserve-3d absolute inset-x-0 top-0"
          style={{ height: `${(FLAP_H / H) * 100}%`, transformOrigin: '50% 0%' }}
          initial={false}
          animate={
            flapping
              ? { rotateX: 180, transition: { delay: ms(T.flap.start), duration: ms(T.flap.end - T.flap.start), ease: ease.flap } }
              : { rotateX: 0 }
          }
        >
          {/* внешняя сторона */}
          <div className="backface-hidden absolute inset-0">
            <svg viewBox={`0 0 ${W} ${FLAP_H}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <PaperPattern id={id('paperF')} />
                <linearGradient id={id('flapOut')} x1="0.3" y1="0" x2="0.6" y2="1">
                  <stop offset="0" stopColor="#FFFBF5" />
                  <stop offset="0.55" stopColor="#F8EFE3" />
                  <stop offset="1" stopColor="#EFE2D1" />
                </linearGradient>
                <clipPath id={id('flapClip')}>
                  <path d={FLAP_PATH} />
                </clipPath>
              </defs>
              <path d={FLAP_PATH} fill={`url(#${id('flapOut')})`} />
              <path d={FLAP_PATH} fill={`url(#${id('paperF')})`} style={multiply} opacity="0.6" />
              <rect x="0" y="0" width={W} height="26" fill="#fff" opacity="0.35" clipPath={`url(#${id('flapClip')})`} />
              <path d="M0,0 L460,394 Q500,426 540,394 L1000,0" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2" />
              <path d="M2,2 L460,396 Q500,428 540,396 L998,2" fill="none" stroke="#A98D72" strokeOpacity="0.25" strokeWidth="1.2" transform="translate(0 2)" />
            </svg>
            {/* затемнение при повороте к «ребру» */}
            <motion.div
              className="absolute inset-0"
              style={{ clipPath: 'polygon(0 0, 100% 0, 54% 94%, 50% 100%, 46% 94%)', background: '#3b2019' }}
              initial={false}
              animate={
                flapping
                  ? { opacity: 0.3, transition: { delay: ms(T.flap.start), duration: ms((T.flap.end - T.flap.start) / 2), ease: 'easeIn' } }
                  : { opacity: 0 }
              }
            />
          </div>
          {/* внутренняя сторона с пудровой подкладкой */}
          <div className="backface-hidden absolute inset-0" style={{ transform: 'rotateX(180deg)' }}>
            <svg viewBox={`0 0 ${W} ${FLAP_H}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <PaperPattern id={id('paperI')} />
                <linearGradient id={id('flapIn')} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={shades.liningLight} />
                  <stop offset="1" stopColor={shades.liningDeep} />
                </linearGradient>
              </defs>
              <g transform={`matrix(1 0 0 -1 0 ${FLAP_H})`}>
                <path d={FLAP_PATH} fill="#EFE3D4" />
                <path d="M62,30 L938,30 L527,368 Q500,390 473,368 Z" fill={`url(#${id('flapIn')})`} />
                <path d={FLAP_PATH} fill={`url(#${id('paperI')})`} style={multiply} opacity="0.55" />
              </g>
            </svg>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Сургучная печать ── */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-50"
        style={{ left: '38.5%', top: '39%', width: '23%' }}
        initial={false}
        animate={
          opening
            ? reduced
              ? { opacity: 0, transition: { duration: 0.3 } }
              : {
                  scale: [1, 1.1, 1.04],
                  y: ['0%', '-12%', '-40%'],
                  rotate: [0, -5, -12],
                  opacity: [1, 1, 0],
                  transition: { duration: ms(T.seal.end - T.seal.start), ease: ease.lift, times: [0, 0.45, 1] },
                }
            : { scale: 1, y: '0%', rotate: 0, opacity: 1 }
        }
      >
        <WaxSeal className="block h-auto w-full" />
      </motion.div>
    </div>
  )
}
