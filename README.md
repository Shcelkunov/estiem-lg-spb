# ESTIEM LG Saint Petersburg

Официальный веб-портал и PWA локальной группы **ESTIEM LG Saint Petersburg** (СПбГЭУ): каталог международных мероприятий сети, калькулятор поездок из Петербурга (с живыми ценами Aviasales/Travelpayouts и курсом ЦБ РФ), интерактивные векторные карты, календарь локальных встреч с подпиской `.ics`, гид новичка, страница проекта PEAK, мерч, «Итоги года» (Wrapped), стикеры локальных групп и ИИ-помощники.

## Быстрый старт

Требуется **Node.js 20+** (сторонние npm-пакеты не нужны).

```bash
# Локальный запуск с серверными функциями (http://127.0.0.1:43817/#/travel)
npm start

# Или двойным кликом на macOS:
# «Открыть сайт.command»

# Запуск автотестов (без сетевых запросов и ключей)
npm test
```

> Сайт также можно открыть напрямую через `estiem-site/index.html` — в этом режиме работают офлайн-снимки событий, цен и калькулятор без сервера.

## Структура проекта

- `estiem-site/` — публичная директория сайта (`publish` на Netlify): HTML, CSS, JS, PWA (`sw.js`, `manifest.webmanifest`), шрифты, иконки, стикеры, паспорта, видео и фото.
- `sources/` — оригиналы пользовательских медиа (`sources/media/`, `sources/matthew/`, `sources/intro/`, `sources/audio/`). Хранятся отдельно от `estiem-site/`, чтобы не дублироваться в деплое.
- `server/` — общая серверная логика без зависимостей (`data.mjs`, `prices.mjs`, `calendar-data.mjs`) и тесты (`check.mjs`).
- `netlify/functions/` — серверные хендлеры (работают и на Netlify, и локально через `estiem-tools/preview.mjs`):
  - `events.mjs`, `event.mjs` — живые данные и альбомы из API ESTIEM;
  - `fares.mjs` — месячные тренды и кэш цен Travelpayouts;
  - `rate.mjs` — курс EUR/RUB ЦБ РФ с резервным зеркалом;
  - `calendar.mjs` — подписка `/events.ics` на локальное расписание;
  - `assistant.mjs` — ИИ-помощники (OpenAI API или локальная Ollama).
- `estiem-tools/` — утилиты обслуживания (`preview.mjs`, `update-events.mjs`, `make_ics.js`, `add_local_media.py`, `update_media.py`, `social-preview.mjs`, `build_single.py`, `connect.mjs`, `macos-key.mjs`).
- `netlify.toml` — конфигурация деплоя, прогон тестов перед сборкой, редирект `/events.ics` и HTTP-заголовки безопасности/кэширования.

## Полезные команды

| Команда | Назначение |
|---|---|
| `npm run dev` | Запустить локальный сервер без открытия браузера (поддерживает `PORT=...`, `localhost` и `127.0.0.1`). |
| `npm test` | Прогнать локальные тесты (`server/check.mjs`). |
| `npm run update:events` | Обновить офлайн-снимки событий (`events.js`), цен (`prices.js`) и `events.ics`. |
| `npm run update:ics` | Пересобрать `estiem-site/events.ics` и `server/calendar-data.mjs` после правки `data.js`. |
| `npm run update:media` | Обработать фото/видео из `sources/media/` и `sources/matthew/` (на macOS конвертирует `.mov` → `.mp4`) и обновить `js/media.js`. |
| `npm run update:telegram` | Подтянуть свежие фото/видео из публичного Telegram-канала без затирания локальных медиа. |
| `npm run build:single` | Собрать портативную однофайловую HTML-версию (`estiem-lg-spb.html`). |
| `npm run connect:aviasales` | Подключить и проверить API-ключ Travelpayouts через Связку ключей macOS. |

## Деплой на Netlify

Подключите корень репозитория (где лежит `netlify.toml`) к Netlify. Перед публикацией автоматически запускаются `node server/check.mjs` и `node estiem-tools/social-preview.mjs`.

Опциональные переменные окружения в Netlify Functions:
- `TRAVELPAYOUTS_TOKEN` — живые цены на перелёты Aviasales;
- `OPENAI_API_KEY` (и опционально `OPENAI_BASE_URL`, `ESTIEM_AI_MODEL`) — ИИ-помощники.

## Работа в команде (GitHub + Netlify)

1. Не пушьте напрямую в `main`: создавайте ветку под задачу (`git checkout -b feat/...` или `fix/...`) и открывайте Pull Request.
2. На каждый PR автоматически запускается GitHub Actions (`CI`) с проверкой синтаксиса и `npm test`, а Netlify создаёт временную ссылку **Deploy Preview** для визуальной проверки.
3. Исходные тяжёлые видео/аудио храните локально в папке `sources/` (она в `.gitignore`) и на общем Google Диске команды, а в git коммитьте только сжатые веб-версии внутри `estiem-site/`.
4. В разделе **Actions → Update Events & Price Snapshots** можно в один клик обновить офлайн-снимки событий и цен прямо из GitHub.

Подробная пользовательская памятка по разделам и режимам запуска также доступна в [Как открыть сайт.txt](Как%20открыть%20сайт.txt).
