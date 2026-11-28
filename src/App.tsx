import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import RomanticBackground from './components/RomanticBackground'
import LetterOpening from './components/LetterOpening'
import VideoMessage from './components/VideoMessage'
import FinalScreen from './components/FinalScreen'
import { opening as T, reducedOpening } from './config/animation'
import { shades } from './config/theme'

export type Stage = 'sealed' | 'opening' | 'playing' | 'finished'

export default function App() {
  const reduced = useReducedMotion() ?? false
  const [stage, setStage] = useState<Stage>('sealed')
  const [needsTap, setNeedsTap] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const stageRef = useRef<Stage>('sealed')
  stageRef.current = stage

  /** Запуск со звуком с самого начала. Если браузер запретил — показываем кнопку. */
  const playFromStart = useCallback((v: HTMLVideoElement) => {
    try {
      if (v.currentTime > 0) v.currentTime = 0
    } catch {
      /* метаданные ещё не загружены — видео и так начнётся с нуля */
    }
    v.muted = false
    const p = v.play()
    p?.then(() => setNeedsTap(false)).catch((err: DOMException) => {
      if (err?.name === 'NotAllowedError') setNeedsTap(true)
    })
  }, [])

  /**
   * Нажатие на конверт. Здесь, синхронно в обработчике жеста, вызываем video.play():
   * это «разблокирует» элемент в Safari на iPhone и Chrome на Android.
   * Видео запускается беззвучно и сразу ставится на паузу в начале,
   * а настоящее воспроизведение со звуком начинается, когда письмо раскроется —
   * так первые секунды не теряются.
   */
  const handleOpen = useCallback(() => {
    if (stageRef.current !== 'sealed') return
    const v = videoRef.current
    if (v) {
      v.muted = true
      const p = v.play()
      p?.then(() => {
        if (stageRef.current === 'opening') {
          v.pause()
          v.currentTime = 0
        }
      }).catch(() => {
        /* разблокировка не удалась — сработает запасная кнопка */
      })
    }
    stageRef.current = 'opening'
    setStage('opening')
  }, [])

  // Письмо раскрылось — начинаем видео.
  useEffect(() => {
    if (stage !== 'opening') return
    const timer = window.setTimeout(
      () => {
        const v = videoRef.current
        stageRef.current = 'playing'
        setStage('playing')
        if (v) playFromStart(v)
      },
      reduced ? reducedOpening.videoReveal : T.videoReveal,
    )
    return () => window.clearTimeout(timer)
  }, [stage, reduced, playFromStart])

  const handleTapToPlay = useCallback(() => {
    const v = videoRef.current
    if (v) playFromStart(v)
  }, [playFromStart])

  const handleEnded = useCallback(() => {
    stageRef.current = 'finished'
    setStage('finished')
  }, [])

  const handleReplay = useCallback(() => {
    const v = videoRef.current
    stageRef.current = 'playing'
    setStage('playing')
    if (v) playFromStart(v)
  }, [playFromStart])

  const darkness =
    stage === 'opening'
      ? {
          opacity: 0.9,
          transition: reduced ? { duration: 0.5 } : { delay: T.zoom.start / 1000, duration: (T.zoom.end - T.zoom.start) / 1000, ease: 'easeInOut' as const },
        }
      : stage === 'playing'
        ? { opacity: 0.93, transition: { duration: 0.6 } }
        : { opacity: 0, transition: { duration: stage === 'finished' ? 1.6 : 0.4, ease: 'easeInOut' as const } }

  return (
    <main className="app-shell">
      <RomanticBackground reduced={reduced} />

      <AnimatePresence>
        {(stage === 'sealed' || stage === 'opening') && (
          <motion.div key="letter" className="absolute inset-0 z-10" exit={{ opacity: 0, transition: { duration: 0.4 } }}>
            <LetterOpening opening={stage === 'opening'} reduced={reduced} onOpen={handleOpen} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* постепенное затемнение — как в кинозале */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{ background: `radial-gradient(120% 90% at 50% 45%, #2a171b 0%, ${shades.night} 70%, #120a0c 100%)` }}
        initial={{ opacity: 0 }}
        animate={darkness}
      />

      <VideoMessage
        videoRef={videoRef}
        visible={stage === 'playing'}
        needsTap={needsTap}
        onTapToPlay={handleTapToPlay}
        onEnded={handleEnded}
      />

      <AnimatePresence>{stage === 'finished' && <FinalScreen key="final" reduced={reduced} onReplay={handleReplay} />}</AnimatePresence>
    </main>
  )
}
