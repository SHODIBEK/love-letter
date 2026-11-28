import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import LoveEnvelope from './LoveEnvelope'
import MonogramHeart from './MonogramHeart'
import { content } from '../config/content'
import { ease, ms, opening as T } from '../config/animation'

type Props = {
  opening: boolean
  reduced: boolean
  /** Вызывается синхронно в обработчике нажатия — там же разблокируется видео. */
  onOpen: () => void
}

const LETTER_TOTAL = T.zoom.end + 300
const t = (v: number) => v / LETTER_TOTAL

/** Лист бумаги внутри конверта. */
function LetterSheet({ opening, reduced }: { opening: boolean; reduced: boolean }) {
  return (
    <motion.div
      className="absolute overflow-hidden"
      style={{
        left: '6%',
        right: '6%',
        top: '5%',
        height: '88%',
        borderRadius: '1.2% / 1.7%',
        background: 'linear-gradient(170deg, #FFFCF7 0%, #FBF3E8 55%, #F4E8DA 100%)',
        boxShadow: '0 1px 2px rgba(80,40,30,0.12), 0 10px 26px -10px rgba(80,40,30,0.35)',
        transformOrigin: '50% 50%',
      }}
      initial={false}
      animate={
        opening && !reduced
          ? {
              y: ['0%', '0%', '-104%', '-6%', '-6%'],
              scale: [1, 1, 1, 1.32, 1.4],
              opacity: [1, 1, 1, 1, 0],
              transition: {
                duration: ms(LETTER_TOTAL),
                times: [0, t(T.letterRise.start), t(T.letterRise.end), t(T.zoom.end), 1],
                ease: ['linear', ease.paper, ease.soft, 'linear'],
              },
            }
          : { y: '0%', scale: 1, opacity: 1 }
      }
    >
      <div className="paper-texture absolute inset-0 opacity-50 mix-blend-multiply" />
      <div className="absolute inset-[5%] rounded-[2px] border border-[#C9A478]/45" />
      <div className="absolute inset-[6.5%] rounded-[2px] border border-[#C9A478]/20" />
      <div className="absolute left-1/2 top-[14%] w-[24%] -translate-x-1/2">
        <MonogramHeart className="h-auto w-full" />
      </div>
      <div className="absolute left-1/2 top-[52%] h-px w-[34%] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A478]/60 to-transparent" />
      {/* блик на бумаге */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(115deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 38%)' }} />
    </motion.div>
  )
}

export default function LetterOpening({ opening, reduced, onOpen }: Props) {
  const [flapBehind, setFlapBehind] = useState(false)
  const [letterFront, setLetterFront] = useState(false)

  useEffect(() => {
    if (!opening || reduced) {
      setFlapBehind(false)
      setLetterFront(false)
      return
    }
    const a = window.setTimeout(() => setFlapBehind(true), T.flapBehind)
    const b = window.setTimeout(() => setLetterFront(true), T.zoom.start)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [opening, reduced])

  const fadeText = (delay = 0) =>
    opening ? { opacity: 0, y: -8, transition: { duration: 0.5, delay, ease: ease.soft } } : { opacity: 1, y: 0 }

  return (
    <div className="safe-pad absolute inset-0 flex flex-col items-center justify-center gap-[clamp(1.75rem,7vh,4.5rem)]">
      <motion.h1
        className="title-script px-2 text-center"
        initial={{ opacity: 0, y: -12 }}
        animate={opening ? fadeText() : { opacity: 1, y: 0, transition: { duration: 1.4, delay: 0.2, ease: ease.paper } }}
      >
        {content.title}
      </motion.h1>

      <motion.div
        className="flex w-full items-center justify-center"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 1.6, delay: 0.4, ease: ease.paper } }}
      >
        <motion.div
          animate={opening || reduced ? { y: 0 } : { y: [0, -5, 0], transition: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' } }}
        >
          <motion.button
            type="button"
            aria-label={content.envelopeAria}
            disabled={opening}
            onClick={onOpen}
            className="envelope-stage focus-ring relative block cursor-pointer touch-manipulation select-none rounded-[2%] border-0 bg-transparent p-0 disabled:cursor-default"
            whileHover={opening || reduced ? undefined : { scale: 1.015, transition: { duration: 0.4 } }}
            whileTap={opening || reduced ? undefined : { scale: 0.985 }}
          >
            <LoveEnvelope opening={opening} reduced={reduced} flapBehind={flapBehind} letterFront={letterFront}>
              <LetterSheet opening={opening} reduced={reduced} />
            </LoveEnvelope>
          </motion.button>
        </motion.div>
      </motion.div>

      <motion.div
        className="flex flex-col items-center gap-3 px-3 text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={opening ? fadeText(0.05) : { opacity: 1, y: 0, transition: { duration: 1.4, delay: 0.9, ease: ease.paper } }}
      >
        <p className="teaser">{content.teaser}</p>
        <motion.p
          className="hint flex items-center gap-3"
          animate={reduced || opening ? { opacity: 0.85 } : { opacity: [0.45, 1, 0.45], transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }}
        >
          <span className="hidden h-px w-6 bg-gradient-to-r min-[400px]:block from-transparent to-[#C9A478]" />
          {content.hint}
          <span className="hidden h-px w-6 bg-gradient-to-l min-[400px]:block from-transparent to-[#C9A478]" />
        </motion.p>
      </motion.div>
    </div>
  )
}
