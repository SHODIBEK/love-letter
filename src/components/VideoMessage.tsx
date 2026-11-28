import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { content, videoSrc } from '../config/content'
import { ease, player as playerCfg } from '../config/animation'

type WebkitVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void
  webkitExitFullscreen?: () => void
  webkitDisplayingFullscreen?: boolean
}
type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>
  visible: boolean
  needsTap: boolean
  onTapToPlay: () => void
  onEnded: () => void
}

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

/** На iOS громкость управляется только кнопками телефона — проверяем, можно ли менять volume. */
function canControlVolume() {
  try {
    const v = document.createElement('video')
    v.volume = 0.5
    return Math.abs(v.volume - 0.5) < 0.01
  } catch {
    return false
  }
}

function fullscreenElement() {
  const d = document as WebkitDocument
  return document.fullscreenElement ?? d.webkitFullscreenElement ?? null
}

export function exitAnyFullscreen(video?: HTMLVideoElement | null) {
  const d = document as WebkitDocument
  if (fullscreenElement()) {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {})
    else d.webkitExitFullscreen?.()
  }
  const v = video as WebkitVideo | null | undefined
  if (v?.webkitDisplayingFullscreen) v.webkitExitFullscreen?.()
}

export default function VideoMessage({ videoRef, visible, needsTap, onTapToPlay, onEnded }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [error, setError] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [aspect, setAspect] = useState(16 / 9)
  const [controls, setControls] = useState(true)
  const [isFs, setIsFs] = useState(false)
  const volumeSupported = useMemo(canControlVolume, [])

  // ── события видео ─────────────────────────────
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const on = (ev: string, fn: () => void) => {
      v.addEventListener(ev, fn)
      return () => v.removeEventListener(ev, fn)
    }
    const offs = [
      on('loadedmetadata', () => {
        setDuration(v.duration)
        if (v.videoWidth && v.videoHeight) setAspect(v.videoWidth / v.videoHeight)
      }),
      on('durationchange', () => setDuration(v.duration)),
      on('timeupdate', () => setTime(v.currentTime)),
      on('play', () => {
        setPlaying(true)
        setError(false)
        if (v.readyState < 3) setBuffering(true)
      }),
      on('playing', () => {
        setPlaying(true)
        setBuffering(false)
      }),
      on('pause', () => {
        setPlaying(false)
        setBuffering(false)
      }),
      on('waiting', () => setBuffering(true)),
      on('canplay', () => {
        if (!v.paused) setBuffering(false)
      }),
      on('seeked', () => {
        if (v.paused) setBuffering(false)
      }),
      on('volumechange', () => {
        setMuted(v.muted)
        setVolume(v.volume)
      }),
      on('error', () => {
        setError(true)
        setBuffering(false)
      }),
      on('ended', () => {
        setPlaying(false)
        exitAnyFullscreen(v)
        onEnded()
      }),
    ]
    return () => offs.forEach((off) => off())
  }, [videoRef, onEnded])

  // ── полноэкранный режим ────────────────────────
  useEffect(() => {
    const sync = () => setIsFs(Boolean(fullscreenElement()))
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
    }
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = frameRef.current as WebkitElement | null
    const v = videoRef.current as WebkitVideo | null
    if (!el || !v) return
    if (fullscreenElement()) {
      exitAnyFullscreen(v)
      return
    }
    if (el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' })
        .then(() => {
          const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
          if (aspect > 1) o?.lock?.('landscape').catch(() => {})
        })
        .catch(() => v.webkitEnterFullscreen?.())
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen()
    } else {
      // iPhone: только нативный полноэкранный плеер
      v.webkitEnterFullscreen?.()
    }
  }, [videoRef, aspect])

  // ── автоскрытие панели ─────────────────────────
  const poke = useCallback(() => {
    setControls(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControls(false)
    }, playerCfg.hideControlsAfter)
  }, [videoRef])

  useEffect(() => {
    if (!playing) {
      setControls(true)
      window.clearTimeout(hideTimer.current)
    } else poke()
    return () => window.clearTimeout(hideTimer.current)
  }, [playing, poke])

  // ── управление ────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      v.muted = false
      v.play().catch(() => {})
    } else v.pause()
  }, [videoRef])

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted && v.volume === 0) v.volume = 0.8
  }

  const onVolume = (val: number) => {
    const v = videoRef.current
    if (!v) return
    v.volume = val
    v.muted = val === 0
  }

  const onSeek = (val: number) => {
    const v = videoRef.current
    if (!v || !Number.isFinite(val)) return
    v.currentTime = val
    setTime(val)
  }

  const retry = () => {
    const v = videoRef.current
    if (!v) return
    setError(false)
    setBuffering(true)
    const at = v.currentTime
    v.load()
    if (at > 0) v.currentTime = at
    v.muted = false
    v.play().catch(() => {})
  }

  // клавиатура
  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'BUTTON') return
      if (e.code === 'Space' || e.key === 'k') {
        e.preventDefault()
        togglePlay()
        poke()
      } else if (e.key === 'f') toggleFullscreen()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, togglePlay, toggleFullscreen, poke])

  const onSurface = () => {
    if (needsTap || error) return
    if (!controls) {
      poke()
      return
    }
    togglePlay()
    poke()
  }

  const progress = duration > 0 ? (time / duration) * 100 : 0
  const showPanel = controls || !playing
  const showBigPlay = !playing && !buffering && !needsTap && !error && visible

  const frameStyle: CSSProperties = {
    width: `min(94vw, calc((100dvh - 6.5rem) * ${aspect.toFixed(4)}), 72rem)`,
    aspectRatio: `${aspect}`,
  }

  return (
    <motion.div
      className="safe-pad fixed inset-0 z-30 flex items-center justify-center"
      initial={false}
      animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.965 }}
      transition={{ duration: visible ? 0.9 : 0.6, ease: ease.paper }}
      style={{ pointerEvents: visible ? 'auto' : 'none', visibility: visible ? 'visible' : 'hidden' }}
      aria-hidden={!visible}
    >
      <div
        ref={frameRef}
        className="player-frame relative overflow-hidden rounded-[14px] bg-black"
        style={{
          ...frameStyle,
          border: '1px solid rgba(201,164,120,0.35)',
          boxShadow: '0 0 0 6px rgba(255,248,240,0.04), 0 30px 80px -20px rgba(0,0,0,0.7), 0 0 120px -10px rgba(201,164,120,0.18)',
        }}
        onPointerMove={(e) => e.pointerType === 'mouse' && poke()}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          className="absolute inset-0 h-full w-full object-contain"
          playsInline
          // старые версии iOS
          {...{ 'webkit-playsinline': 'true', 'x-webkit-airplay': 'allow' }}
          preload="auto"
          controls={false}
          disablePictureInPicture={false}
          onClick={onSurface}
          aria-label="Видеопослание"
        />

        {/* загрузка */}
        <AnimatePresence>
          {visible && buffering && !error && !needsTap && (
            <motion.div
              key="loading"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-9 w-9 text-[#E9D3B0]" style={{ animation: 'spin-slow 1.1s linear infinite' }} strokeWidth={1.3} />
              <span className="font-serif text-sm italic tracking-wide text-[#F5E9DF]/85">{content.loading}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* запасной сценарий: браузер не разрешил автозапуск со звуком */}
        <AnimatePresence>
          {visible && needsTap && !error && (
            <motion.button
              key="tap"
              type="button"
              onClick={onTapToPlay}
              className="focus-ring absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 text-[#FFF8F0]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="flex h-20 w-20 items-center justify-center rounded-full border border-[#C9A478]/70 bg-[#963E51]/80 shadow-[0_10px_40px_rgba(150,62,81,0.55)] backdrop-blur-sm"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Play className="ml-1 h-8 w-8 fill-[#FFF8F0]" strokeWidth={1} />
              </motion.span>
              <span className="font-serif text-lg italic tracking-wide">{content.tapToPlay}</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* ошибка */}
        <AnimatePresence>
          {visible && error && (
            <motion.div
              key="error"
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 px-6 text-center text-[#FFF8F0]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="alert"
            >
              <span className="font-serif text-lg italic">{content.error}</span>
              <button
                type="button"
                onClick={retry}
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#C9A478]/70 px-5 py-2 font-serif text-base tracking-wide text-[#F5E9DF] transition-colors hover:bg-[#C9A478]/15"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                {content.retry}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* большая кнопка воспроизведения на паузе */}
        <AnimatePresence>
          {showBigPlay && (
            <motion.button
              key="bigplay"
              type="button"
              aria-label={content.player.play}
              onClick={togglePlay}
              className="focus-ring absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#C9A478]/60 bg-black/35 text-[#FFF8F0] backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Play className="ml-1 h-7 w-7 fill-[#FFF8F0]" strokeWidth={1} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* панель управления */}
        <motion.div
          className="absolute inset-x-0 bottom-0 flex items-center gap-1 px-2 pb-1.5 pt-8 text-[#FFF8F0] sm:gap-2 sm:px-4 sm:pb-3"
          style={{
            background: 'linear-gradient(to top, rgba(20,10,12,0.78), rgba(20,10,12,0))',
            pointerEvents: showPanel && !needsTap && !error ? 'auto' : 'none',
          }}
          initial={false}
          animate={{ opacity: showPanel && !needsTap && !error && visible ? 1 : 0 }}
          transition={{ duration: 0.35 }}
          onPointerDown={poke}
        >
          <CtrlButton label={playing ? content.player.pause : content.player.play} onClick={togglePlay}>
            {playing ? <Pause className="h-[18px] w-[18px] fill-current" strokeWidth={1} /> : <Play className="ml-0.5 h-[18px] w-[18px] fill-current" strokeWidth={1} />}
          </CtrlButton>

          <span className="shrink-0 font-serif text-[0.78rem] tabular-nums text-[#F5E9DF]/85 sm:text-sm">
            {fmt(time)}
            <span className="hidden min-[400px]:inline"> / {fmt(duration)}</span>
          </span>

          <input
            type="range"
            className="player-range mx-1 min-w-0 flex-1"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label={content.player.progress}
            aria-valuetext={`${fmt(time)} из ${fmt(duration)}`}
            style={{ '--fill': `${progress}%` } as CSSProperties}
          />

          <CtrlButton label={muted || volume === 0 ? content.player.unmute : content.player.mute} onClick={toggleMute}>
            {muted || volume === 0 ? <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.5} /> : <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          </CtrlButton>
          {volumeSupported && (
            <input
              type="range"
              className="player-range hidden w-20 sm:block"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => onVolume(Number(e.target.value))}
              aria-label={content.player.volume}
              style={{ '--fill': `${(muted ? 0 : volume) * 100}%` } as CSSProperties}
            />
          )}

          <CtrlButton label={isFs ? content.player.exitFullscreen : content.player.fullscreen} onClick={toggleFullscreen}>
            {isFs ? <Minimize className="h-[18px] w-[18px]" strokeWidth={1.5} /> : <Maximize className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          </CtrlButton>
        </motion.div>
      </div>
    </motion.div>
  )
}

function CtrlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#FFF8F0]/90 transition-colors hover:bg-white/10 hover:text-white active:bg-white/15"
    >
      {children}
    </button>
  )
}
