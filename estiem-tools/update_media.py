#!/usr/bin/env python3
"""
Скачивает свежие фото и видео из публичного Telegram-канала в папку сайта
и обновляет файл estiem-site/js/media.js. После этого на главной странице
сайта показываются случайные фото из канала, а видео играют сами.

КАК ЗАПУСТИТЬ (нужен Python 3, сторонние библиотеки не нужны)
  1. Положите папки estiem-site и estiem-tools рядом (как в архиве).
  2. Откройте терминал в папке estiem-tools и выполните:
         python update_media.py
     (на macOS/Linux: python3 update_media.py)
  3. Перетащите папку estiem-site на Netlify заново.

Канал и лимиты меняются в начале файла. Скрипт берёт только то, что показывает
публичная страница https://t.me/s/<канал>. Видео, которые Telegram там не отдаёт
(слишком большие), пропускаются: такие файлы можно положить в video/social/ вручную.
"""
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request

CHANNEL = "estiemspb"      # имя канала без @
MAX_PAGES = 8              # сколько страниц истории просмотреть (примерно по 20 постов)
MAX_PHOTOS = 40            # сколько фото оставить
MAX_VIDEOS = 6             # сколько видео оставить
MAX_VIDEO_MB = 25          # видео крупнее пропускаем, чтобы сайт не тормозил

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, "..", "estiem-site"))
UA = {"User-Agent": "Mozilla/5.0 (compatible; estiem-site-updater)"}


def get(url, limit_mb=None):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        if limit_mb:
            size = r.headers.get("Content-Length")
            if size and int(size) > limit_mb * 1024 * 1024:
                return None
        return r.read()


def parse_page(page_html):
    """Возвращает список постов: {id, photos: [url], videos: [url]}."""
    parts = re.split(r'data-post="[^"/]+/(\d+)"', page_html)
    posts = []
    for i in range(1, len(parts) - 1, 2):
        pid, chunk = int(parts[i]), parts[i + 1]
        photos = [html.unescape(u) for u in re.findall(
            r'tgme_widget_message_photo_wrap[^>]*?background-image:\s*url\([\'"]?([^\'")]+)', chunk)]
        videos = []
        for tag in re.findall(r"<video\b[^>]*>", chunk):
            if "tgme_widget_message" in tag:
                m = re.search(r'\bsrc="([^"]+)"', tag)
                if m:
                    videos.append(html.unescape(m.group(1)))
        posts.append({"id": pid, "photos": photos, "videos": videos})
    return posts


def ext_of(url, default):
    path = urllib.parse.urlparse(url).path
    e = os.path.splitext(path)[1].lower()
    return e if e in (".jpg", ".jpeg", ".png", ".webp", ".mp4", ".webm") else default


def collect():
    seen, posts, before = set(), [], None
    for _ in range(MAX_PAGES):
        url = "https://t.me/s/%s" % CHANNEL + ("?before=%d" % before if before else "")
        page = get(url).decode("utf-8", "replace")
        found = [p for p in parse_page(page) if p["id"] not in seen]
        if not found:
            break
        for p in found:
            seen.add(p["id"])
            posts.append(p)
        before = min(p["id"] for p in found)
    posts.sort(key=lambda p: -p["id"])
    return posts


def main():
    if not os.path.isdir(SITE):
        sys.exit("Не найдена папка сайта: %s\nПоложите estiem-tools рядом с estiem-site." % SITE)
    img_dir = os.path.join(SITE, "img", "social")
    vid_dir = os.path.join(SITE, "video", "social")
    os.makedirs(img_dir, exist_ok=True)
    os.makedirs(vid_dir, exist_ok=True)

    print("Читаю канал t.me/%s ..." % CHANNEL)
    posts = collect()
    print("Постов просмотрено: %d" % len(posts))

    photos, videos = [], []
    for p in posts:
        link = "https://t.me/%s/%d" % (CHANNEL, p["id"])
        for n, url in enumerate(p["photos"], 1):
            if len(photos) >= MAX_PHOTOS:
                break
            name = "tg-%d-%d%s" % (p["id"], n, ext_of(url, ".jpg"))
            path = os.path.join(img_dir, name)
            if not os.path.exists(path):
                try:
                    data = get(url)
                    open(path, "wb").write(data)
                except Exception as e:
                    print("  пропуск фото %s: %s" % (name, e))
                    continue
            photos.append({"src": "img/social/" + name, "from": "telegram", "link": link})
        for n, url in enumerate(p["videos"], 1):
            if len(videos) >= MAX_VIDEOS:
                break
            name = "tg-%d-%d%s" % (p["id"], n, ext_of(url, ".mp4"))
            path = os.path.join(vid_dir, name)
            if not os.path.exists(path):
                try:
                    data = get(url, MAX_VIDEO_MB)
                except Exception as e:
                    print("  пропуск видео %s: %s" % (name, e))
                    continue
                if data is None:
                    print("  видео %s больше %d МБ, пропущено" % (name, MAX_VIDEO_MB))
                    continue
                open(path, "wb").write(data)
            videos.append({"type": "file", "src": "video/social/" + name})

    media_path = os.path.join(SITE, "js", "media.js")
    existing = {}
    if os.path.isfile(media_path):
        try:
            m = re.search(r"window\.MEDIA\s*=\s*(\{[\s\S]*\})\s*;", open(media_path, encoding="utf-8").read())
            if m:
                existing = json.loads(m.group(1))
        except Exception:
            existing = {}

    kept_photos = [x for x in existing.get("photos", []) if isinstance(x, dict) and not str(x.get("src", "")).startswith("img/social/")]
    kept_videos = [x for x in existing.get("videos", []) if isinstance(x, dict) and not str(x.get("src", "")).startswith("video/social/")]
    merged = {
        "photos": kept_photos + photos,
        "videos": kept_videos + videos,
        "intro": existing.get("intro", []),
        "introDay": existing.get("introDay", []),
        "introNight": existing.get("introNight", []),
        "matthew": existing.get("matthew"),
        "peakLogos": existing.get("peakLogos", []),
    }
    manifest = (
        "/* Обновлено скриптом estiem-tools/update_media.py. Можно править руками. */\n"
        "window.MEDIA = %s;\n" % json.dumps(merged, ensure_ascii=False, indent=1)
    )
    open(media_path, "w", encoding="utf-8").write(manifest)
    print("Готово: фото из Telegram %d (всего %d), видео %d (всего %d)." % (len(photos), len(merged["photos"]), len(videos), len(merged["videos"])))
    if not photos and not videos:
        print("Ничего не найдено. Проверьте имя канала и что у него включён публичный просмотр (t.me/s/%s)." % CHANNEL)


if __name__ == "__main__":
    main()
