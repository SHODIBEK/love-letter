import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import MonogramHeart from './MonogramHeart'
import weddingPhoto from '../assets/wedding.webp'
import { content } from '../config/content'
import { ease } from '../config/animation'

type Props = {
  reduced: boolean
  /** Вызывается синхронно в обработчике нажатия, чтобы video.play() сработал на мобильных. */
  onReplay: () => void
}

export default function FinalScreen({ reduced, onReplay }: Props) {
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.4 : 1.4, delay: reduced ? 0 : delay, ease: ease.paper },
  })

  return (
    <motion.section
      className="safe-pad absolute inset-0 z-20 flex flex-col items-center justify-center text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div {...rise(0.6)} className="relative w-[min(68vw,17.5rem,38dvh)]">
        {/* тёплое свечение за сердцем */}
        <div
          aria-hidden
          className="glow absolute -inset-[35%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(232,196,196,0.55) 0%, rgba(255,240,220,0.35) 40%, rgba(255,248,240,0) 70%)' }}
        />
        <MonogramHeart className="relative h-auto w-full drop-shadow-[0_10px_24px_rgba(150,62,81,0.18)]" draw={!reduced} photo={weddingPhoto} />
      </motion.div>

      <motion.p {...rise(1.6)} className="signature mt-6 px-4">
        {content.signature}
      </motion.p>

      <motion.button
        {...rise(2.4)}
        type="button"
        onClick={onReplay}
        whileHover={reduced ? undefined : { y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="focus-ring mt-10 inline-flex items-center gap-2.5 rounded-full border border-[#C9A478]/70 bg-[#FFF8F0]/60 px-6 py-2.5 font-serif text-[1.02rem] font-medium tracking-[0.06em] text-[#963E51] shadow-[0_8px_24px_-12px_rgba(150,62,81,0.45)] backdrop-blur-[2px] transition-colors hover:bg-[#FFF8F0]"
      >
        <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
        {content.replay}
      </motion.button>
    </motion.section>
  )
}
