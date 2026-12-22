#!/usr/bin/env python3
"""
Кладёте фото и видео в папку sources/media/ (любые названия, можно с вложенными папками),
запускаете этот скрипт (на Mac двойной клик по файлу «Обновить медиа.command»),
и они появляются на сайте. Переименовывать ничего не нужно.

Что делает скрипт:
  * фото (jpg, png, webp, heic) уменьшает до 1920 px по длинной стороне и кладёт в estiem-site/img/auto/;
    фото с iPhone в формате HEIC превращает в jpg (на Mac через встроенный sips);
  * видео (mp4, mov, webm) складывает в estiem-site/video/auto/ (на Mac конвертирует .mov в web-friendly .mp4);
  * самые новые файлы идут первыми;
  * записывает список в estiem-site/js/media.js, сохраняя метаданные соцсетей.
Оригиналы в sources/ не меняются и не дублируются в публикуемой папке estiem-site/.
"""
import hashlib, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
SITE = os.path.join(ROOT, "estiem-site")
SOURCES = os.path.join(ROOT, "sources")
PH = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".gif")
VD = (".mp4", ".mov", ".webm", ".m4v")
MAXPX = 1920

try:
    from PIL import Image, ImageOps
except Exception:
    Image = None


def walk(root):
    if not os.path.isdir(root):
        return []
    out = []
    for dp, dn, fn in os.walk(root):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if not f.startswith("."):
                out.append(os.path.join(dp, f))
    return out


def sips(*a):
    try:
        return subprocess.run(["sips"] + list(a), capture_output=True).returncode == 0
    except Exception:
        return False


def make_photo(src, dst_noext):
    ext = os.path.splitext(src)[1].lower()
    heic = ext in (".heic", ".heif")
    if ext == ".gif":
        dst = dst_noext + ".gif"; shutil.copy2(src, dst); return dst
    keep_png = ext == ".png"
    dst = dst_noext + (".png" if keep_png else ".jpg")
    if Image is not None and not heic:
        try:
            im = ImageOps.exif_transpose(Image.open(src))
            im.thumbnail((MAXPX, MAXPX))
            if keep_png:
                im.save(dst, optimize=True)
            else:
                im.convert("RGB").save(dst, quality=85, optimize=True)
            return dst
        except Exception:
            pass
    if sips("-s", "format", "png" if keep_png else "jpeg", "-Z", str(MAXPX), src, "--out", dst):
        return dst
    if not heic:
        dst = dst_noext + ext; shutil.copy2(src, dst); return dst
    print("  ! не удалось превратить в jpg (нужен Mac или Pillow):", os.path.basename(src))
    return None


def make_video(src, dst_noext):
    ext = os.path.splitext(src)[1].lower()
    if ext == ".mov" and shutil.which("avconvert"):
        dst = dst_noext + ".mp4"
        res = subprocess.run(["avconvert", "--source", src, "--preset", "Preset1280x720", "--output", dst, "--replace"], capture_output=True)
        if res.returncode == 0 and os.path.isfile(dst):
            return dst
    dst = dst_noext + ext
    shutil.copy2(src, dst)
    return dst


def load_existing_social_meta():
    p = os.path.join(SITE, "js", "media.js")
    if not os.path.isfile(p):
        return {}
    try:
        raw = open(p, encoding="utf-8").read()
        m = re.search(r"window\.MEDIA\s*=\s*(\{[\s\S]*\})\s*;", raw)
        if not m:
            return {}
        data = json.loads(m.group(1))
        return {x["src"]: x for x in data.get("photos", []) if isinstance(x, dict) and "src" in x}
    except Exception:
        return {}


def matthew_video():
    """Видео для страницы PEAK (Матвей): положите файл в sources/matthew/ (или estiem-site/matthew/)
    или создайте там текстовый файл ссылка.txt со ссылкой на YouTube / VK."""
    dirs = [os.path.join(SOURCES, "matthew"), os.path.join(SITE, "matthew")]
    os.makedirs(dirs[0], exist_ok=True)
    out = os.path.join(SITE, "video", "matthew")
    files = sorted([f for d in dirs for f in walk(d)], key=lambda p: -os.path.getmtime(p))
    for f in files:
        if os.path.splitext(f)[1].lower() in VD:
            shutil.rmtree(out, ignore_errors=True)
            os.makedirs(out, exist_ok=True)
            dst = make_video(f, os.path.join(out, "m"))
            return {"type": "file", "src": "video/matthew/" + os.path.basename(dst)}
    for f in files:
        if os.path.splitext(f)[1].lower() == ".txt" and os.path.basename(f).lower() in ("ссылка.txt", "link.txt", "url.txt"):
            try:
                t = open(f, encoding="utf-8-sig").read()
            except Exception:
                continue
            m = re.search(r"(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})", t)
            if m: return {"type": "youtube", "id": m.group(1)}
            m = re.search(r"video(-?\d+)_(\d+)", t)
            if m: return {"type": "vk", "src": "https://vk.com/video_ext.php?oid=%s&id=%s&hd=2" % (m.group(1), m.group(2))}
            print("  ! в ссылка.txt не нашёл ссылку на YouTube или VK")
    existing = os.path.join(out, "m.mp4")
    if os.path.isfile(existing):
        return {"type": "file", "src": "video/matthew/m.mp4"}
    return None


def peak_logos():
    """Логотипы друзей / благодарности внизу страницы PEAK: положите картинки в estiem-site/peak-logos/."""
    d = os.path.join(SITE, "peak-logos"); os.makedirs(d, exist_ok=True)
    return [{"src": "peak-logos/" + n, "name": os.path.splitext(n)[0]} for n in sorted(os.listdir(d)) if n.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif")) and not n.startswith(".")]


def fp(path):
    try:
        sz = os.path.getsize(path); h = hashlib.md5()
        with open(path, "rb") as f:
            h.update(f.read(524288)); f.seek(max(0, sz - 65536)); h.update(f.read(65536))
        return (sz, h.hexdigest())
    except Exception:
        return (path,)


def main():
    src_dirs = [os.path.join(SOURCES, "media"), os.path.join(SITE, "media")]
    os.makedirs(src_dirs[0], exist_ok=True)
    pdir = os.path.join(SITE, "img", "auto"); vdir = os.path.join(SITE, "video", "auto")
    for d in (pdir, vdir):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    social_meta = load_existing_social_meta()
    files = sorted([f for d in src_dirs for f in walk(d)], key=lambda p: -os.path.getmtime(p))
    photos, videos, np_, nv = [], [], 0, 0
    seen = set()
    for f in files:
        ext = os.path.splitext(f)[1].lower()
        if ext in PH or ext in VD:
            k = fp(f)
            if k in seen: continue
            seen.add(k)
        if ext in PH:
            np_ += 1
            r = make_photo(f, os.path.join(pdir, "p%03d" % np_))
            if r: photos.append({"src": "img/auto/" + os.path.basename(r)})
        elif ext in VD:
            nv += 1
            dst = make_video(f, os.path.join(vdir, "v%03d" % nv))
            videos.append({"type": "file", "src": "video/auto/" + os.path.basename(dst)})

    def old(folder, exts, kind):
        d = os.path.join(SITE, folder)
        if not os.path.isdir(d): return []
        names = sorted(n for n in os.listdir(d) if n.lower().endswith(exts) and not n.startswith("."))
        res = []
        for n in names:
            k = fp(os.path.join(d, n))
            if k in seen: continue
            seen.add(k)
            rel = folder + "/" + n
            if kind == "p":
                res.append(social_meta.get(rel, {"src": rel}))
            else:
                res.append({"type": "file", "src": rel})
        return res

    photos += old("img/gallery", (".jpg", ".jpeg", ".png", ".webp"), "p") + old("img/social", (".jpg", ".jpeg", ".png", ".webp"), "p")
    videos += [x for x in old("video", (".mp4", ".webm", ".mov"), "v") if not os.path.basename(x["src"]).lower().startswith("intro")] + old("video/social", (".mp4", ".webm", ".mov"), "v")

    def sub(*names):
        r = []
        for n in names: r += [x["src"] for x in old("intro/" + n, (".mp4", ".webm", ".mov"), "v")]
        return r

    intro = [x["src"] for x in old("intro", (".mp4", ".webm", ".mov"), "v")] + [x["src"] for x in old("video", (".mp4", ".webm", ".mov"), "v") if os.path.basename(x["src"]).lower().startswith("intro")]
    intro_day, intro_night = sub("день", "day"), sub("ночь", "night")
    out = "/* Создан скриптом add_local_media.py. Не редактируйте вручную */\nwindow.MEDIA = " + json.dumps({"photos": photos, "videos": videos, "intro": intro, "introDay": intro_day, "introNight": intro_night, "matthew": matthew_video(), "peakLogos": peak_logos()}, ensure_ascii=False, indent=1) + ";\n"
    open(os.path.join(SITE, "js", "media.js"), "w", encoding="utf-8").write(out)
    print("Готово. Фото: %d, видео: %d." % (len(photos), len(videos)))


if __name__ == "__main__":
    main()
