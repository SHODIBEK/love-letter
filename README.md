# Для тебя ♡

Интерактивное запечатанное письмо с видеопосланием.
React + Vite + TypeScript + Tailwind CSS + Framer Motion, публикуется на GitHub Pages.

Адрес после публикации: **https://shodibek.github.io/love-letter/**

## Запуск локально

```bash
npm install
npm run dev          # http://localhost:5173/love-letter/
```

Проверка production-сборки:

```bash
npm run build
npm run preview      # http://localhost:4173/love-letter/
npm run screenshots  # скриншоты 320/375/390/430/768/1440 px в папку screenshots/ (нужен Google Chrome)
```

## Структура

```
public/videos/message.mp4      видео (бит-в-бит копия videos/message.mp4)
src/config/content.ts          все тексты сайта
src/config/theme.ts            цвета
src/config/animation.ts        тайминги открытия письма и параметры анимаций
src/components/
  RomanticBackground.tsx       фон: свет, текстура, блики
  RosePetals.tsx               падающие лепестки
  LoveEnvelope.tsx             многослойный SVG-конверт и 3D-клапан
  WaxSeal.tsx                  сургучная печать с сердцем SH
  LetterOpening.tsx            первый экран и сценарий открытия
  VideoMessage.tsx             видеоплеер
  FinalScreen.tsx              финальный экран
  MonogramHeart.tsx            сердце с монограммой SH
```

Состояния интерфейса: `sealed → opening → playing → finished`.

## Видео

- Исходник: H.264 High + AAC, 1920×1080, 35.5 MiB. Это меньше лимита GitHub в 100 MiB.
- Файл уже содержит `faststart` (атом `moov` в начале), поэтому перекодирование не понадобилось. Он скопирован без изменений.
- Git LFS не используется: GitHub Pages не отдаёт LFS-файлы.

Если видео когда-нибудь превысит 100 MiB, создайте оптимизированную копию (оригинал не меняется):

```bash
ffmpeg -i videos/message.mp4 -c:v libx264 -preset slow -crf 20 -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart public/videos/message.mp4
```

### Автозапуск на телефонах

При нажатии на конверт прямо в обработчике касания вызывается `video.play()` (беззвучно), и видео сразу ставится на паузу в начале.
Так элемент «разблокируется» в Safari на iPhone и в Chrome на Android. Когда письмо раскроется (через 2.5 с), видео запускается со звуком с 0:00.
Если браузер всё же запретит звук, появится кнопка «Нажми, чтобы посмотреть».

## Публикация на GitHub Pages

1. Создайте на GitHub репозиторий **love-letter** (аккаунт `SHODIBEK`).
2. Отправьте код:
   ```bash
   git init -b main
   git add .
   git commit -m "Love letter"
   git remote add origin https://github.com/SHODIBEK/love-letter.git
   git push -u origin main
   ```
3. В репозитории: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Каждый push в `main` запускает `.github/workflows/deploy.yml`. Workflow собирает сайт и публикует папку `dist`.
5. Через 1–2 минуты сайт откроется по адресу https://shodibek.github.io/love-letter/.

Если имя репозитория будет другим, поменяйте `base` в `vite.config.ts`.

## Приватность

`<meta name="robots" content="noindex, nofollow">` просит поисковики не индексировать страницу, но **не защищает её**.
На бесплатном тарифе GitHub Pages работает только из публичного репозитория. Это значит, что видео будет доступно
любому, кто найдёт репозиторий или получит ссылку. Если это важно, после праздника репозиторий можно сделать приватным
или удалить.
