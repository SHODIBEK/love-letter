/**
 * Тайминги открытия письма (мс от момента нажатия).
 * 0–400     печать отделяется
 * 400–1000  клапан раскрывается в 3D
 * 1000–1800 лист поднимается из конверта
 * 1800–2500 лист увеличивается, конверт исчезает, фон темнеет
 * 2500      появляется видео
 */
export const opening = {
  seal: { start: 0, end: 400 },
  flap: { start: 400, end: 1000 },
  letterRise: { start: 1000, end: 1800 },
  zoom: { start: 1800, end: 2500 },
  videoReveal: 2500,
  /** Момент, когда клапан прошёл 90° и должен уйти за лист. */
  flapBehind: 700,
} as const

/** Укороченный сценарий для prefers-reduced-motion. */
export const reducedOpening = {
  videoReveal: 600,
} as const

export const ease = {
  paper: [0.22, 0.61, 0.36, 1] as const,
  soft: [0.4, 0, 0.2, 1] as const,
  lift: [0.16, 1, 0.3, 1] as const,
  flap: [0.45, 0.05, 0.25, 1] as const,
}

export const ms = (v: number) => v / 1000

export const petals = {
  count: 14,
  countReduced: 0,
  minDuration: 16,
  maxDuration: 28,
} as const

export const player = {
  hideControlsAfter: 2600,
} as const
