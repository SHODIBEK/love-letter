// Проверка production-сборки: скриншоты, кадры анимации, горизонтальный скролл, воспроизведение видео.
// Запуск: npm run build && npm run screenshots
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'

const PORT = 4173
const URL = `http://localhost:${PORT}/love-letter/`
const OUT = 'screenshots'
mkdirSync(OUT, { recursive: true })

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const waitServer = async () => {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(URL)
      if (r.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('preview server did not start')
}

const sizes = [
  { name: '320', width: 320, height: 568, mobile: true },
  { name: '375', width: 375, height: 667, mobile: true },
  { name: '390', width: 390, height: 844, mobile: true },
  { name: '430', width: 430, height: 932, mobile: true },
  { name: '768', width: 768, height: 1024, mobile: true },
  { name: '1440', width: 1440, height: 900, mobile: false },
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

try {
  await waitServer()
  // Настоящий Chrome — в нём есть H.264/AAC. Автозапуск только после жеста, как на телефоне.
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL ?? 'chrome',
    args: ['--autoplay-policy=user-gesture-required'],
  })
  const report = []

  for (const s of sizes) {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 2,
      isMobile: s.mobile,
      hasTouch: s.mobile,
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('requestfailed', (r) => errors.push(`failed: ${r.url()}`))

    await page.goto(URL, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await sleep(2600)
    await page.screenshot({ path: `${OUT}/${s.name}-1-sealed.png` })

    const overflow = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      sh: document.documentElement.scrollHeight,
      ch: document.documentElement.clientHeight,
    }))

    const btn = page.getByRole('button', { name: 'Открыть письмо' })
    if (s.mobile) await btn.tap({ force: true })
    else await btn.click({ force: true })
    const frames = s.name === '390' || s.name === '1440' ? [250, 650, 900, 1400, 1900, 2300] : [900, 1600]
    let last = 0
    for (const t of frames) {
      await sleep(t - last)
      last = t
      await page.screenshot({ path: `${OUT}/${s.name}-2-opening-${t}ms.png` })
    }
    await sleep(4200 - last)
    const v = await page.evaluate(() => {
      const el = document.querySelector('video')
      return { paused: el.paused, muted: el.muted, t: el.currentTime, ready: el.readyState, err: el.error?.code ?? null, w: el.videoWidth, h: el.videoHeight }
    })
    await page.screenshot({ path: `${OUT}/${s.name}-3-playing.png` })

    // перематываем к концу, чтобы проверить финальный экран
    await page.evaluate(() => {
      const el = document.querySelector('video')
      el.currentTime = Math.max(0, el.duration - 0.6)
    })
    await sleep(5200)
    await page.screenshot({ path: `${OUT}/${s.name}-4-finished.png` })
    const finalText = await page.locator('text=С любовью, твой Шодибек.').count()

    // повтор
    const replay = page.getByRole('button', { name: 'Посмотреть ещё раз' })
    if (s.mobile) await replay.tap({ force: true })
    else await replay.click({ force: true })
    await sleep(1500)
    const r = await page.evaluate(() => {
      const el = document.querySelector('video')
      return { paused: el.paused, t: el.currentTime }
    })

    report.push({ size: s.name, overflow, video: v, finalShown: finalText > 0, replay: r, errors })
    await ctx.close()
  }

  // prefers-reduced-motion
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(URL, { waitUntil: 'networkidle' })
  await sleep(1500)
  await page.screenshot({ path: `${OUT}/reduced-1-sealed.png` })
  await page.getByRole('button', { name: 'Открыть письмо' }).tap({ force: true })
  await sleep(2000)
  const rv = await page.evaluate(() => ({ paused: document.querySelector('video').paused }))
  report.push({ size: 'reduced-motion-390', video: rv })
  await ctx.close()

  await browser.close()
  console.log(JSON.stringify(report, null, 2))
} finally {
  server.kill()
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
}
