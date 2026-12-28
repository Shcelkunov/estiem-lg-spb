# Подключение Telegram Login и облачной синхронизации профиля

Личный кабинет (`#/profile`) работает сразу и без сервера (локальный режим), а после настройки переменных ниже автоматически включает **настоящий Telegram Login Widget** с проверкой подписи `HMAC-SHA256` и синхронизацию между устройствами через бесплатный Supabase.

## 1. Создайте Telegram-бота (`@BotFather`)

1. Откройте `@BotFather` в Telegram → отправьте `/newbot` и выберите имя и `@username` (например, `estiem_spb_login_bot`).
2. Сохраните **Bot Token** (никому не пересылайте и не коммитьте в Git!).
3. Отправьте `/setdomain`, выберите созданного бота и укажите домен вашего сайта на Netlify (например, `estiem-spb.netlify.app`, без `https://`).

## 2. Переменные окружения в Netlify

Откройте **Site configuration → Environment variables** и добавьте:

| Переменная | Обязательно | Описание |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | Да (для TG Login) | Токен от `@BotFather` |
| `TELEGRAM_BOT_USERNAME` | Да (для TG Login) | Имя бота без `@`, например `estiem_spb_login_bot` |
| `SESSION_SECRET` | Рекомендуется | Случайная строка ≥ 32 символов для подписи сессий |
| `SUPABASE_URL` | Опционально | URL проекта Supabase (`https://xxxx.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Опционально | `service_role` ключ Supabase (только для серверной функции!) |

> После сохранения переменных сделайте **Trigger deploy → Clear cache and deploy site**.

## 3. Таблица в Supabase (опционально, для синхронизации и попутчиков)

В **Supabase → SQL Editor** выполните один раз:

```sql
create table if not exists public.estiem_profiles (
  tg_id bigint primary key,
  username text default '',
  first_name text default '',
  committee text default '',
  role text default 'member',
  share_trips boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.estiem_profiles enable row level security;
```

Прямой публичный доступ с клиента закрыт (RLS включён без анонимных политик) — все чтения и записи идут строго через `netlify/functions/profile.mjs` после проверки подписанной Telegram-сессии.
