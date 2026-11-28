/** Все тексты сайта в одном месте. */
export const content = {
  title: 'Для моей любимой Покизы',
  teaser: 'Есть кое-что, что я хочу тебе сказать…',
  hint: 'Нажми, чтобы открыть письмо',
  envelopeAria: 'Открыть письмо',
  monogram: 'SH',
  signature: 'С любовью, твой Шодибек.',
  replay: 'Посмотреть ещё раз',
  tapToPlay: 'Нажми, чтобы посмотреть',
  loading: 'Видео загружается…',
  error: 'Не получилось воспроизвести видео',
  retry: 'Попробовать снова',
  player: {
    play: 'Воспроизвести',
    pause: 'Пауза',
    mute: 'Выключить звук',
    unmute: 'Включить звук',
    volume: 'Громкость',
    fullscreen: 'Во весь экран',
    exitFullscreen: 'Выйти из полноэкранного режима',
    progress: 'Позиция видео',
  },
} as const

export const videoSrc = `${import.meta.env.BASE_URL}videos/message.mp4`
