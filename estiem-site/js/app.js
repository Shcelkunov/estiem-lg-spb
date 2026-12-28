(function () {
"use strict";

var S = window.SITE, T = window.I18N;
var lang = "ru";
try { var saved = localStorage.getItem("lg-lang"); if (saved === "en" || saved === "ru") lang = saved; } catch (e) {}

function $(s, r) { return (r || document).querySelector(s); }
function tr(k) { return (T[lang] && T[lang][k] !== undefined) ? T[lang][k] : k; }
function L(o) { return (o && typeof o === "object" && !Array.isArray(o)) ? (o[lang] || o.ru || "") : (o || ""); }
function LA(o) { return (o && o[lang]) || (o && o.ru) || []; }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function nf(n) { return Math.round(n).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB"); }
function rub(n) { return nf(Math.round(n / 100) * 100) + " ₽"; }
function eur(n) { return nf(n) + " €"; }

/* ---------- мелкие помощники ---------- */
function ph(src, label, cls, tint, attrs) {
  var ref = String(src || "").indexOf("https://") === 0 ? ' referrerpolicy="no-referrer"' : "";
  return '<div class="ph ' + (cls || "") + '"' + (tint ? ' style="--tint:' + tint + '"' : "") + (attrs || "") + '>' +
    '<span class="ph-label">' + esc(label || "") + '</span>' +
    '<img src="' + esc(src) + '" alt="' + esc(label || "") + '" loading="lazy"' + ref + ' ' +
    'onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()"></div>';
}
var NC_FLAG = '<svg class="flag" width="24" height="18" viewBox="0 0 24 18" aria-hidden="true"><rect width="24" height="18" fill="#fff"/><rect y="2.1" width="24" height="1.6" fill="#d6001c"/><rect y="14.3" width="24" height="1.6" fill="#d6001c"/><circle cx="11.2" cy="9" r="3.9" fill="#d6001c"/><circle cx="12.4" cy="9" r="3.2" fill="#fff"/><path d="M15.70 7.10L16.16 8.37L17.51 8.41L16.44 9.24L16.82 10.54L15.70 9.78L14.58 10.54L14.96 9.24L13.89 8.41L15.24 8.37Z" fill="#d6001c"/></svg>';
function flag(code) {
  if (!code) return "";
  var c = String(code).toLowerCase();
  if (c === "nc") return NC_FLAG;
  if (S !== baseSite && c === "gr") return '<svg class="flag" role="img" aria-label="GR" viewBox="0 0 27 18" width="27" height="18"><path fill="#0d5eaf" d="M0 0h27v18H0z"/><path stroke="white" stroke-width="2" d="M10 3h17M10 7h17M0 11h27M0 15h27M5 0v10M0 5h10"/></svg>';
  return '<img class="flag" src="https://flagcdn.com/w40/' + c + '.png" srcset="https://flagcdn.com/w80/' + c + '.png 2x" width="24" height="18" alt="" ' +
    'onerror="this.outerHTML=\'<span class=&quot;flag-t&quot;>' + c.toUpperCase() + '</span>\'">';
}
var ICONS = {
  telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
  vk: '<img class="vk-i" src="img/brand/vk-glyph.png" alt="">'
};
function socials() {
  var names = { telegram: "Telegram", instagram: "Instagram", tiktok: "TikTok", vk: "ВКонтакте" };
  return ["telegram", "instagram", "tiktok", "vk"].map(function (k) {
    var url = S.socials[k];
    return url
      ? '<a class="soc ' + k + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + ICONS[k] + '<span>' + names[k] + '</span></a>'
      : '<span class="soc ' + k + ' off" title="' + esc(tr("soon")) + '">' + ICONS[k] + '<span>' + names[k] + '</span></span>';
  }).join("");
}

/* ---------- даты ---------- */
function addDays(iso, n) {
  var p = iso.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return d.toISOString().slice(0, 10);
}
function ddmm(iso) { var p = iso.split("-"); return p[2] + p[1]; }
function fmtRange(a, b) {
  var loc = lang === "ru" ? "ru-RU" : "en-GB";
  if (S !== baseSite && Intl.DateTimeFormat.prototype.formatRange) {
    return new Intl.DateTimeFormat(loc,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).formatRange(new Date(a),new Date(b));
  }
  var f = function (iso) { return new Date(iso + "T00:00:00Z").toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); };
  return f(a) + " – " + f(b);
}

/* ---------- страницы ---------- */
var galPick = null;
var FALLBACK_GALLERY = [
  { src: "img/gallery/flags-istanbul.jpg", cap: { ru: "Встреча с флагами ESTIEM", en: "Gathering with ESTIEM flags" } },
  { src: "img/team-flag.jpg", cap: { ru: "Команда LG Saint Petersburg", en: "LG Saint Petersburg team" } },
  { src: "img/guide/group1.jpg", cap: { ru: "Встреча группы в СПбГЭУ", en: "Local group meeting at SPbSUE" } },
  { src: "img/guide/group2.jpg", cap: { ru: "Флаг петербургской группы", en: "Flag of LG Saint Petersburg" } },
  { src: "img/spb/gull.jpg", cap: { ru: "Санкт-Петербург", en: "Saint Petersburg" } },
  { src: "img/spb/isaac.jpg", cap: { ru: "Исаакиевский собор", en: "Saint Isaac’s Cathedral" } }
];
function allPhotos() {
  var capBySrc = {};
  FALLBACK_GALLERY.forEach(function (g) { capBySrc[g.src] = g.cap; });
  var list = ((window.MEDIA && window.MEDIA.photos) || []).concat(S.gallery || []).map(function (g) {
    return g && !g.cap && capBySrc[g.src] ? Object.assign({}, g, { cap: capBySrc[g.src] }) : g;
  });
  if (list.length >= 3) return list;
  var seen = {};
  return list.concat(FALLBACK_GALLERY).filter(function (g) {
    if (!g || !g.src || seen[g.src]) return false;
    seen[g.src] = 1;
    return true;
  });
}
function pickPhotos(force) {
  if (galPick && !force) return galPick;
  var pool = allPhotos().slice(), i, j, t;
  for (i = pool.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
  galPick = pool.slice(0, 6);
  return galPick;
}
function photoCap(g) {
  if (g.cap) return L(g.cap);
  return g.from === "telegram" ? tr("gal_tg") : g.from === "instagram" ? tr("gal_ig") : "";
}
function allVideos() {
  var seen = {};
  return ((window.MEDIA && window.MEDIA.videos) || []).concat(S.videos || []).filter(function (v) {
    var k = v.id || v.src || ""; if (!k || seen[k]) return false; seen[k] = 1; return true;
  });
}
function vidVol() { var v = 0.6; try { var s = parseFloat(localStorage.getItem("lg-vol")); if (s >= 0 && s <= 1) v = s; } catch (e) {} return v; }
function videoHtml(v) {
  var title = v.title ? esc(L(v.title)) : "", el = "";
  if (v.type === "youtube") {
    el = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(v.id) + '?autoplay=1&mute=1&loop=1&playlist=' + esc(v.id) + '&playsinline=1" title="' + title + '" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>';
  } else if (v.type === "vk" || v.type === "embed") {
    var src = v.src + (v.src.indexOf("autoplay") < 0 ? (v.src.indexOf("?") < 0 ? "?" : "&") + "autoplay=1" : "");
    el = '<iframe src="' + esc(src) + '" title="' + title + '" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>';
  } else if (v.type === "file") {
    el = '<video class="auto" autoplay muted loop playsinline preload="metadata"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : "") + ' src="' + esc(v.src) + '"></video>' +
      '<div class="vctl"><button class="vsound" type="button" data-sound aria-label="' + esc(tr("v_sound")) + '">🔇</button>' +
      '<input class="vvol" type="range" min="0" max="1" step="0.05" value="' + vidVol() + '" aria-label="' + esc(tr("v_vol")) + '"></div>';
  }
  return '<div><div class="vbox">' + el + '</div>' + (title ? '<div class="vtitle">' + title + '</div>' : "") + '</div>';
}
function initVideos() {
  var vs = document.querySelectorAll("video.auto");
  if (!vs.length) return;
  var play = function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  if (!("IntersectionObserver" in window)) { [].forEach.call(vs, play); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
  }, { threshold: 0.35 });
  [].forEach.call(vs, function (v) { io.observe(v); });
}


/* ---------- линии (как в постах группы) ---------- */
function hxContour(o) {
  var out = "", n = o.n || 26, k, t, a, pts, R, P = o.ph || [0, 1, 2, 3];
  for (k = 0; k < n; k++) {
    pts = [];
    var base = o.r0 + k * o.step, w = 1 - k / (n * 1.6);
    for (t = 0; t <= 120; t++) {
      a = t / 120 * Math.PI * 2;
      R = base * (1 + w * (o.a1 * Math.sin(2 * a + P[0]) + o.a2 * Math.sin(3 * a + P[1]) + o.a3 * Math.sin(5 * a + P[2])));
      pts.push((o.cx + R * Math.cos(a)).toFixed(1) + " " + (o.cy + R * Math.sin(a) * (o.sy || 1)).toFixed(1));
    }
    out += '<path d="M' + pts.join(" L") + 'Z"/>';
  }
  return '<svg class="hx-lines ' + (o.cls || "") + '" viewBox="0 0 ' + o.w + " " + o.h + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' + (o.sw || 1.3) + '">' + out + '</svg>';
}
function hxSwirl(o) {
  var out = "", n = o.n || 16, i, t, pts, d, x, y, dx, dy, len, nx, ny, spread;
  for (i = 0; i < n; i++) {
    pts = [];
    for (t = 0; t <= 100; t++) {
      var u = t / 100, ph = u * Math.PI * 2 * (o.turns || 1.2);
      x = o.x0 + u * o.dx + Math.sin(ph) * o.amp;
      y = o.y0 + u * o.dy + Math.cos(ph * 1.15) * o.amp * 0.8;
      dx = o.dx / 100 + Math.cos(ph) * o.amp * 0.0628 * (o.turns || 1.2);
      dy = o.dy / 100 - Math.sin(ph * 1.15) * o.amp * 0.8 * 0.0628 * (o.turns || 1.2) * 1.15;
      len = Math.sqrt(dx * dx + dy * dy) || 1; nx = -dy / len; ny = dx / len;
      spread = (i - n / 2) * (o.gap || 9) * (1 + 0.8 * Math.sin(u * Math.PI));
      pts.push((x + nx * spread).toFixed(1) + " " + (y + ny * spread).toFixed(1));
    }
    out += '<path d="M' + pts.join(" L") + '" stroke-width="' + (1 + 1.4 * Math.abs(Math.sin(i * 0.9))).toFixed(2) + '"/>';
  }
  return '<svg class="hx-lines ' + (o.cls || "") + '" viewBox="0 0 ' + o.w + " " + o.h + '" aria-hidden="true" fill="none" stroke="currentColor">' + out + '</svg>';
}
var HX_ICONS = {
  schedule: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  travel: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  committees: '<circle cx="9" cy="9" r="3"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5"/><circle cx="17" cy="10" r="2.4"/><path d="M16 14.3c3 0 5 1.4 5 4.2"/>',
  guide: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  merch: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  wrapped: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  partners: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};
function heroBarcodeSvg() {
  var bars = [2,1,3,1,1,2,3,1,2,1,1,3,1,2,1,2,3,1,1,2,1,3,2,1,2,1,1,2];
  var x = 0, rects = "";
  bars.forEach(function (w, i) {
    if (i % 2 === 0) rects += '<rect x="' + x + '" y="0" width="' + w + '" height="22" rx=".4"/>';
    x += w + 1;
  });
  return '<svg class="tk-bar" viewBox="0 0 ' + x + ' 22" preserveAspectRatio="none" aria-hidden="true">' + rects + '</svg>';
}
function spbPalaceBridgeSvg() {
  return '<div class="spb-scene" aria-hidden="true">' +
    '<div class="spb-pano">' +
      '<img class="spb-layer spb-day" src="img/brand/bridge-day.webp" width="1344" height="428" alt="" decoding="async">' +
      '<img class="spb-layer spb-night" src="img/brand/bridge-night.webp" width="1344" height="428" alt="" decoding="async">' +
      '<img class="spb-layer spb-wing spb-wing-l" src="img/brand/bridge-wing-l.webp" width="1344" height="428" alt="" decoding="async">' +
      '<img class="spb-layer spb-wing spb-wing-r" src="img/brand/bridge-wing-r.webp" width="1344" height="428" alt="" decoding="async">' +
    '</div>' +
  '</div>';
}
function getUpcomingTrips() {
  var today = todayISO();
  return S.events.filter(function (e) {
    return e.city && S.cities[e.city] && S.cityRoutes[e.city] && e.type !== "LGX" && e.dates && e.dates.start && (e.dates.end || e.dates.start) >= today;
  }).sort(function (a, b) {
    return a.dates.start < b.dates.start ? -1 : 1;
  });
}
function hxHero() {
  var trips = getUpcomingTrips();
  var tv = trips[0], tc = tv && S.cities[tv.city];
  var ph = window.MEDIA && window.MEDIA.photos && window.MEDIA.photos[0];
  var cities = citySpread().map(function (k) { var c = S.cities[k]; return '<span>' + flag(c.flag) + esc(L(c.name)) + '</span>'; }).join("");
  var words = function (t, c) { return t.split(" ").map(function (w, k) { return '<span class="wd ' + (c || "") + '"><i style="--i:' + k + '">' + esc(w) + '</i></span>'; }).join(" "); };

  var iata = (tc && tc.iata) || "EU";
  var flightMap = { IST: "TK 402", SAW: "TK 402", ESB: "TK 402", ADB: "TK 402", BEG: "JU 671", INI: "JU 671", BCN: "IB 314", MAD: "IB 314", SVQ: "IB 314", RMU: "IB 314", MUC: "LH 143", BER: "LH 143", HAM: "LH 143", FRA: "LH 143" };
  var flightCode = flightMap[iata] || "ES 402";
  var isoStart = tv && tv.dates && tv.dates.start ? String(tv.dates.start) : "";
  var shortDate = /^\d{4}-\d{2}-\d{2}/.test(isoStart) ? (isoStart.slice(8, 10) + "." + isoStart.slice(5, 7) + "." + isoStart.slice(0, 4)) : "26.12.2026";
  var qrSvg = '<svg class="tk-qr" viewBox="0 0 29 29" aria-hidden="true">' +
    '<rect width="29" height="29" fill="#ffffff" rx="1"/>' +
    '<path fill="currentColor" d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zM21 1h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 21h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z"/>' +
    '<path fill="currentColor" d="M10 1h2v1h-2zm3 0h1v2h-1zm2 0h2v1h-2zm3 0h1v3h-1zM9 3h2v1H9zm3 0h2v2h-2zm4 1h2v1h-2zM10 5h1v2h-1zm3 1h3v1h-3zm4-1h2v2h-2zM9 8h2v2H9zm3 0h1v1h-1zm2 1h2v1h-2zm3-1h2v2h-2zm3 1h2v1h-2zm3 0h2v2h-2zM1 10h2v2H1zm3 0h1v1H4zm2 1h2v1H6zm3-1h2v2H9zm3 1h3v1h-3zm4-1h2v1h-2zm3 1h1v2h-1zm2-1h2v2h-2zm3 0h2v1h-2zM2 13h2v1H2zm3 1h2v2H5zm3-1h2v1H8zm3 1h1v2h-1zm2-1h2v2h-2zm4 0h1v1h-1zm2 1h2v2h-2zm4-1h2v1h-2zm2 2h1v2h-1zM1 16h2v2H1zm3 0h1v1H4zm2 1h2v2H6zm3-1h2v1H9zm3 1h2v2h-2zm3 0h2v1h-2zm3-1h1v2h-1zm2 1h2v1h-2zm3 0h2v2h-2zM1 19h1v1H1zm2 0h2v1H3zm3 0h1v1H6zm3 0h2v2H9zm3 0h2v1h-2zm3 0h1v2h-1zm2 1h2v1h-2zm3-1h2v2h-2zm3 0h2v1h-2zM10 22h1v2h-1zm2-1h2v1h-2zm3 1h2v2h-2zm3-1h1v2h-1zm2 1h2v1h-2zm3 0h2v2h-2zM9 25h2v2H9zm3-1h2v2h-2zm4 1h2v1h-2zm3-1h1v2h-1zm2 1h2v2h-2zm3 0h2v1h-2zM10 27h3v1h-3zm4 0h1v1h-1zm3 0h2v1h-2zm4 0h2v1h-2z"/>' +
    '</svg>';
  var barSvg = '<svg class="tk-bar" viewBox="0 0 60 12" preserveAspectRatio="none" aria-hidden="true">' +
    '<path fill="currentColor" d="M0 0h2v12H0zm3 0h1v12H3zm3 0h2v12H6zm4 0h1v12h-1zm2 0h3v12h-3zm4 0h1v12h-1zm2 0h1v12h-1zm3 0h2v12h-2zm4 0h1v12h-1zm2 0h3v12h-3zm5 0h1v12h-1zm2 0h2v12h-2zm3 0h1v12h-1zm3 0h3v12h-3zm4 0h1v12h-1zm2 0h1v12h-1zm3 0h2v12h-2zm4 0h1v12h-1zm2 0h3v12h-3zm4 0h1v12h-1z"/>' +
    '</svg>';
  var planeSvg = '<svg class="tk-plane-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2 1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
  var stubIc = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="5" width="16" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 5v10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>';

  var ticket = tv ? '<button type="button" class="tv-tk" data-calc="' + esc(tv.id) + '" data-ticket-tilt aria-label="' + esc(bi("Рассчитать ближайшую поездку", "Calculate upcoming trip")) + '">' +
    '<span class="tk-sheen" aria-hidden="true"></span>' +
    '<div class="tk-l">' +
      '<div class="tk-head"><span>' + esc(bi("ПОСАДОЧНЫЙ ТАЛОН · BOARDING PASS", "BOARDING PASS · ESTIEM AIR")) + '</span>' + planeSvg + '</div>' +
      '<div class="tk-mid">' +
        '<div class="tk-info">' +
          '<div class="tk-r"><b>LED</b><span class="tk-dash">' + planeSvg + '</span><b>' + esc(iata) + '</b></div>' +
          '<div class="tk-n">' + esc(L(tv.title)) + '</div>' +
        '</div>' +
        '<div class="tk-codes">' + qrSvg + barSvg + '</div>' +
      '</div>' +
      '<div class="tk-meta">' +
        '<div><small>' + esc(bi("РЕЙС:", "FLIGHT:")) + '</small><b>' + esc(flightCode) + '</b></div>' +
        '<div><small>' + esc(bi("ДАТА:", "DATE:")) + '</small><b>' + esc(shortDate) + '</b></div>' +
        '<div><small>' + esc(bi("ВЫЛЕТ:", "DEP:")) + '</small><b>12:00</b></div>' +
        '<div><small>' + esc(bi("МЕСТО:", "SEAT:")) + '</small><b>14A</b></div>' +
      '</div>' +
    '</div>' +
    '<div class="tk-s">' +
      '<em>' + esc(tc ? L(tc.name) : "") + '</em>' +
      '<span>' + esc(evDatesText(tv)) + '</span>' +
      '<div class="tk-stub-badge">' + stubIc + '<span>' + esc(bi("Посадочный талон", "Boarding pass")) + '</span></div>' +
    '</div>' +
  '</button>' : "";

  var heroVis = '<div class="bb-vis bb-collage">' +
    '<div class="bb-arch"><img src="img/spb/gull.jpg" alt="' + esc(bi("Чайка на канале в Петербурге", "Seagull over a Saint Petersburg canal")) + '"></div>' +
    '<div class="bb-snap">' + (ph ? '<img src="' + esc(ph.src) + '" alt="' + esc(bi("Команда ESTIEM LG Saint Petersburg", "ESTIEM LG Saint Petersburg team")) + '">' : '') + '</div>' +
    ticket +
  '</div>';

  return '<div class="hx-home"><section class="bb bb-spb">' +
    '<i class="bb-bl a"></i><i class="bb-bl b"></i><i class="bb-bl c"></i>' +
    hxContour({ cls: "l1", w: 900, h: 900, cx: 450, cy: 450, r0: 14, step: 15, n: 30, a1: .13, a2: .09, a3: .05, ph: [0.4, 1.3, 2.2], sw: 1.4 }) +
    '<div class="wrap bb-in bb-grid-hero"><div class="bb-txt">' +
      '<div class="bb-k"><img src="img/logo.png" alt="" onerror="this.remove()"><span>ESTIEM LG Saint Petersburg<br><em>Est. 1990 · Four Seas</em></span></div>' +
      '<h1>' + words("Building bridges") + '<br>' + words("beyond", "") + ' ' + words("borders", "hl") + '</h1>' +
      '<p class="bb-ru">' + esc(L({ ru: "Строим мосты за пределами границ", en: "Student network of Saint Petersburg in Europe" })) + '</p>' +
      '<p>' + esc(tr("h_sub")) + '</p>' +
      '<div class="tv-btns"><a class="tv-b g" href="#/travel">' + esc(tr("h_cta1")) + ' →</a><a class="tv-b o" href="#/committees">' + esc(tr("h_cta2")) + '</a></div>' +
    '</div>' + heroVis + '</div>' +
    spbPalaceBridgeSvg() +
    '<div class="tv-mq"><div>' + cities + cities + '</div></div></section>';
}

function suitcaseBlock() {
  var trips = getUpcomingTrips();
  var tv = trips[0], tc = tv && S.cities[tv.city];
  var est = tv ? estimate(tv) : null;

  var suitcase = '<div class="sc3d-stage" id="hero-suitcase">' +
    '<div class="sc3d-viewport" id="sc3d-viewport">' +
      '<canvas id="sc3d-canvas" class="sc3d-canvas" aria-label="' + esc(bi("Интерактивный 3D-чемодан ESTIEM со стикерами и билетом", "Interactive ESTIEM 3D suitcase with stickers and boarding pass")) + '"></canvas>' +
      '<div class="sc3d-hint" id="sc3d-hint">' + esc(bi("Кто-то внутри! Кликни по чемодану", "Someone’s inside! Click the suitcase")) + '</div>' +
      '<div class="sc3d-tooltip" id="sc3d-tooltip" role="tooltip" hidden></div>' +
      '<div class="sc3d-hatch" id="sc3d-hatch" hidden></div>' +
      '<div class="sc3d-ticket-pop" id="sc3d-ticket-pop" role="dialog" aria-label="' + esc(bi("Посадочный талон на ближайшее событие", "Boarding pass for upcoming event")) + '" hidden></div>' +
      '<div class="sc3d-fallback" id="sc3d-fallback" hidden>' +
        '<div class="sc3d-fb-card">' +
          '<div class="sc3d-fb-top"><span>ESTIEM · LG SPB</span><small>LED 59°N</small></div>' +
          '<img src="img/logo.png" alt="ESTIEM LG SPb" class="sc3d-fb-logo">' +
          (tv ? '<button type="button" class="sc3d-fb-tkt" data-calc="' + esc(tv.id) + '">' +
            '<b>LED ✈ ' + esc((tc && tc.iata) || "EU") + '</b>' +
            '<span>' + esc(L(tc.name)) + ' — ' + esc(L(tv.title)) + '</span>' +
            '<small>' + esc(evDatesText(tv)) + (est ? ' · ≈ ' + esc(rub(est.total)) : '') + '</small>' +
          '</button>' : '') +
          '<div class="sc3d-fb-links">' +
            '<a href="#/travel">' + esc(bi("Маршруты", "Routes")) + '</a>' +
            '<a href="#/guide">' + esc(bi("Визы и гид", "Visa & guide")) + '</a>' +
            '<a href="#/merch">' + esc(bi("Мерч", "Merch")) + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';

  return '<section class="blk sc-sec" id="suitcase-sec"><div class="wrap sc-grid">' +
    '<div class="sc-copy">' +
      '<h2>' + esc(bi("Загляни в чемодан ESTIEM", "Open the ESTIEM Suitcase")) + '</h2>' +
      '<p>' + esc(bi(
        "На корпусе — 15 настоящих стикеров локальных групп Европы. А что внутри? Кликни по чемодану и узнаешь сам.",
        "Covered in 15 real European LG stickers. What’s inside? Click the suitcase to find out."
      )) + '</p>' +
    '</div>' +
    '<div class="sc-vis">' + suitcase + '</div>' +
  '</div></section>';
}
function initHeroTicket() {
  var el = document.querySelector("[data-ticket-tilt]");
  if (!el || REDUCED || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var raf = 0, mx = 0, my = 0;
  function apply() {
    raf = 0;
    var rx = (-my * 12).toFixed(2), ry = (mx * 14).toFixed(2);
    var shx = (-mx * 20).toFixed(1), shy = (22 - my * 14).toFixed(1);
    el.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) rotateZ(0.8deg) translateY(-5px) scale(1.015)";
    el.style.setProperty("--sx", ((mx + 0.5) * 100).toFixed(1) + "%");
    el.style.setProperty("--sy", ((my + 0.5) * 100).toFixed(1) + "%");
    el.style.setProperty("--shx", shx + "px");
    el.style.setProperty("--shy", shy + "px");
  }
  el.addEventListener("pointerenter", function () {
    el.classList.add("is-tilting");
  });
  el.addEventListener("pointermove", function (e) {
    var r = el.getBoundingClientRect();
    mx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    my = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    if (!raf) raf = requestAnimationFrame(apply);
  });
  el.addEventListener("pointerleave", function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    el.classList.remove("is-tilting");
    el.style.transform = "";
    el.style.removeProperty("--shx");
    el.style.removeProperty("--shy");
  });
}
function citySpread() {
  var ks = Object.keys(S.cities), n = ks.length, by = {};
  ks.forEach(function (k) { var f = S.cities[k].flag || k; (by[f] = by[f] || []).push(k); });
  function run(d) {
    var out = [], left = JSON.parse(JSON.stringify(by)), steps = 0;
    function ok(f, pos) { for (var i = Math.max(0, pos - d + 1); i < pos; i++) if ((S.cities[out[i]].flag || out[i]) === f) return false; return true; }
    function dfs(pos) {
      if (++steps > 40000) return false;
      if (pos === n) { for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) { var gap = Math.min(b - a, n - (b - a)); if (gap < d && (S.cities[out[a]].flag || out[a]) === (S.cities[out[b]].flag || out[b])) return false; } return true; }
      var fl = Object.keys(left).filter(function (f) { return left[f].length && ok(f, pos); }).sort(function (x, y) { return left[y].length - left[x].length; });
      for (var i = 0; i < fl.length; i++) { var f = fl[i], k = left[f].shift(); out.push(k); if (dfs(pos + 1)) return true; out.pop(); left[f].unshift(k); }
      return false;
    }
    return dfs(0) ? out : null;
  }
  for (var d = 4; d >= 2; d--) { var r = run(d); if (r) return r; }
  return ks;
}
function bbPartners() {
  var P = [["aegee", "AEGEE-Europe", "https://aegee.org"], ["best", "BEST", "https://best.eu.org"], ["eestec", "EESTEC", "https://eestec.net"]];
  return '<section class="blk bb-par"><div class="wrap"><div class="bb-pt"><h2>' + esc(L({ ru: "Партнёры ESTIEM", en: "ESTIEM partners" })) + '</h2>' +
    '<p>' + esc(L({ ru: "ESTIEM дружит с другими студенческими сетями Европы: вместе мы делаем больше мероприятий, стажировок и поездок.", en: "ESTIEM works alongside other European student networks: together we run more events, internships and trips." })) + '</p></div>' +
    '<div class="bb-pl">' + P.map(function (q, i) { return '<a class="bb-pc" href="' + q[2] + '" target="_blank" rel="noopener" style="--i:' + i + '"><img src="img/partners/' + q[0] + '.webp" alt="' + q[1] + '" decoding="async"><small>' + esc(L({ ru: "Партнёр сети", en: "Network partner" })) + '</small></a>'; }).join('<i class="bb-pb" aria-hidden="true"></i>') + '</div></div></section>';
}
function bbJoin() {
  var soc = socials();
  return '<section class="blk bb-join"><div class="wrap"><div class="bj"><div class="bj-pp"><div class="bj-pb"><img src="img/guide/fx/cover.webp" alt="ESTIEM passport"></div>' + '</div><div class="bj-h"><small>' + esc(L({ ru: "Хочешь с нами?", en: "Want to join?" })) + '</small><h2>' + esc(L({ ru: "Как присоединиться", en: "How to join" })) + '</h2></div>' +
    '<div class="bj-s"><div class="bj-c"><b>01</b><p>' + esc(L({ ru: "Быть студентом СПбГЭУ", en: "Be a student of SPbGEU" })) + '</p></div>' +
    '<div class="bj-c"><b>02</b><p>' + esc(L({ ru: "Следить за открытием набора в наших соцсетях в сентябре", en: "Watch for the recruitment announcement in our social networks in September" })) + '</p></div></div>' +
    '<div class="bj-soc"><span>' + esc(L({ ru: "Наши соцсети", en: "Our socials" })) + '</span><div class="soc-row">' + soc + '</div></div></div></div></section>';
}
function homeTripsBlock() {
  var today = todayISO();
  var trips = S.events.filter(function (e) {
    return e.city && S.cities[e.city] && S.cityRoutes[e.city] && e.dates && e.dates.start && (e.dates.end || e.dates.start) >= today;
  }).sort(function (a, b) {
    if (stillOpen(a) !== stillOpen(b)) return stillOpen(a) ? -1 : 1;
    return a.dates.start < b.dates.start ? -1 : 1;
  });
  if (!trips.length) return "";
  return '<section class="blk pf-sec"><div class="wrap">' +
    '<div class="pf-board" id="pulkovo-board">' +
      '<div class="pf-head">' +
        '<div class="pf-brand"><span class="pf-led" aria-hidden="true"></span><div><small>SAINT PETERSBURG · TERMINAL 1</small><h2>✈ PULKOVO · LED — ' + esc(bi("ВЫЛЕТЫ ESTIEM", "ESTIEM DEPARTURES")) + '</h2></div></div>' +
        '<div class="pf-ctrl">' +
          '<span class="pf-clock" id="pf-clock">LED --:-- MSK</span>' +
          '<button type="button" class="pf-btn" id="pf-flip">↻ ' + esc(bi("Следующие рейсы", "Flip flights")) + '</button>' +
          '<button type="button" class="pf-btn pf-sfx" id="pf-sfx" aria-pressed="false" title="' + esc(bi("Звук перекидного табло", "Board sound")) + '">🔇</button>' +
          '<a class="pf-all" href="#/travel">' + esc(bi("Все поездки", "All trips")) + ' →</a>' +
        '</div>' +
      '</div>' +
      '<div class="pf-cols" aria-hidden="true"><span>' + esc(bi("РЕЙС", "FLIGHT")) + '</span><span>' + esc(bi("МАРШРУТ", "ROUTE")) + '</span><span>' + esc(bi("НАПРАВЛЕНИЕ И СОБЫТИЕ", "DESTINATION & EVENT")) + '</span><span>' + esc(bi("ДАТЫ", "DATES")) + '</span><span>' + esc(bi("БЮДЖЕТ", "BUDGET")) + '</span><span>' + esc(bi("СТАТУС", "STATUS")) + '</span></div>' +
      '<div class="pf-rows" id="pf-rows"></div>' +
      '<div class="pf-foot"><span>' + esc(bi("Клик по любому рейсу открывает расчёт билетов и визы", "Click any flight to calculate tickets & visa")) + '</span><span id="pf-pager">1 / 1</span></div>' +
    '</div></div></section>';
}
function homeMediaBento() {
  var pics = pickPhotos(false);
  var rots = [-2.8, 2.2, -1.6, 2.7, -2.1, 1.8];
  var tapes = ["t-mint", "t-lime", "t-warm", "t-coral", "t-lime", "t-mint"];
  var gal = pics.map(function (g, i) {
    var cap = photoCap(g);
    return '<figure class="pol-card" data-pol="' + i + '" style="--rot:' + rots[i % rots.length] + 'deg">' +
      '<i class="pol-tape ' + tapes[i % tapes.length] + '" aria-hidden="true"></i>' +
      '<div class="ph" data-src="' + esc(g.src) + '" data-cap="' + esc(cap) + '" style="--tint:#2b6150">' +
        '<img src="' + esc(g.src) + '" alt="' + esc(cap) + '" decoding="async" draggable="false" onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()">' +
      '</div>' +
      '<figcaption>' + (cap ? esc(cap) : "&nbsp;") + '</figcaption>' +
    '</figure>';
  }).join("");
  var more = allPhotos().length > 6 ? '<p style="margin-top:20px"><button class="btn line" type="button" data-more>' + esc(tr("gal_more")) + '</button></p>' : "";
  var vl = allVideos();
  var vids = vl.length ? '<div class="videos mb-vids pol-vids">' + vl.map(videoHtml).join("") + '</div>' : "";
  return '<section class="blk alt pol-sec"><div class="wrap">' +
    '<div class="sec-hd">' +
      '<div><small class="kicker-mono">SCRAPBOOK · SPB</small><h2>' + esc(bi("Живые моменты на столе", "Live moments scrapbook")) + '</h2><p class="lead">' + esc(bi("Полароиды можно перетаскивать мышкой, а клик откроет фото крупно.", "Drag the Polaroids around the desk, or click any photo to zoom.")) + '</p></div>' +
      '<div class="pol-tools">' +
        '<button type="button" class="btn line pol-btn" id="pol-shuffle">🎲 ' + esc(bi("Перемешать", "Shuffle")) + '</button>' +
        '<button type="button" class="btn line pol-btn" id="pol-tidy">⊞ ' + esc(bi("Разложить ровно", "Tidy up")) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="gallery pol-desk" id="gallery">' + gal + '</div>' + more + vids +
    '</div></section>';
}

function pageHome() {
  var WR = S.wrapped || {};
  var wrBlk = '<section class="blk wr-home"><div class="wrap"><a class="wh" href="#/wrapped"><div class="wh-l"><small>ESTIEM LG SPb</small><b>' + esc(WR.year || "") + '<em>Wrapped</em></b>' +
    '<p>' + esc(L({ ru: "Наш год в цифрах: поездки, люди, события. Листайте как сторис.", en: "Our year in numbers: trips, people, events. Flip through like stories." })) + '</p>' +
    '<span class="wh-b">' + esc(L({ ru: "Смотреть итоги года", en: "Watch the year recap" })) + ' →</span></div>' +
    '<div class="wh-r" aria-hidden="true"><img src="img/spb/isaac.jpg" alt=""><i class="a"></i></div></a></div></section>';

  var statsBlk = '<section class="blk alt hx-dark">' + hxContour({ cls: "d1", w: 600, h: 600, cx: 40, cy: 520, r0: 30, step: 12, n: 26, a1: .18, a2: .1, a3: .06, ph: [1.1, .2, 2.7] }) + '<div class="wrap"><div class="net-h"><img class="est-badge" src="img/brand/estiem-logo.jpg" alt="ESTIEM"><h2>' + esc(tr("net_h")) + '</h2></div><div class="stats">' +
    '<div class="stat"><b class="num" data-to="1990" data-plain="1" data-suffix="">1990</b><span>' + esc(tr("st_year")) + '</span></div>' +
    '<div class="stat"><b class="num" data-to="' + netCities() + '" data-plain="0" data-suffix="">' + esc(String(netCities())) + '</b><span>' + esc(tr("st_lgs")) + '</span></div>' +
    '<div class="stat"><b class="num" data-to="' + (S.network || []).length + '" data-plain="0" data-suffix="">' + esc(String((S.network || []).length)) + '</b><span>' + esc(tr("st_countries")) + '</span></div>' +
    '<div class="stat"><b class="num" data-to="10000" data-plain="0" data-suffix="+">' + esc(nf(10000) + "+") + '</b><span>' + esc(tr("st_students")) + '</span></div>' +
  '</div></div></section>';

  var partnerCta = '<section class="blk"><div class="wrap"><div class="cta cta-art"><div><h2>' + esc(tr("partner_h")) + '</h2><p>' + esc(tr("partner_p")) + '</p><a class="btn pri" style="margin-top:18px" href="#/partners">' + esc(tr("partner_btn")) + '</a></div>' +
    '<img class="cta-svg" src="img/brand/spb-bridges.svg" alt=""></div></div></section>';

  return hxHero() +
    suitcaseBlock() +
    homeTripsBlock() +
    upcomingBlock() +
    statsBlk +
    networkBlock() +
    bbJoin() +
    wrBlk +
    homeMediaBento() +
    bbPartners() +
    partnerCta +
    '</div>';
}

/* ---------- карта сети ESTIEM ---------- */
var netMap = null;
var WORLD_REGION = [-32, 20, 100, 78];
var NET_BOUNDS = [-11, 33.5, 53, 70.5];
var ISO = { ch: 756, at: 40, az: 31, be: 56, ba: 70, bg: 100, hr: 191, ee: 233, fi: 246, fr: 250, de: 276, gr: 300, hu: 348, it: 380, mk: 807, nl: 528, no: 578, pl: 616, pt: 620, ro: 642, ru: 643, rs: 688, es: 724, se: 752, tr: 792 };
function featCode(f) { return f.name === "N. Cyprus" ? "cy" : codeById(f.id); }
function netPad() {
  var w = netMap.box.clientWidth;
  if (!netMap.sel) return 0.02;
  var cn = netCountry(netMap.sel), wide = false;
  if (wide) return w > 700 ? { l: 0.47, r: 0.17, t: 0.08, b: 0.08 } : { l: 0.24, r: 0.24, t: 0.4, b: 0.06 };
  return w > 700 ? { l: netMap.sel && netCountry(netMap.sel).cities.length > 8 ? 0.38 : 0.28, r: 0.05, t: 0.08, b: 0.08 } : { l: 0.05, r: 0.05, t: 0.42, b: 0.05 };
}
function codeById(id) { for (var c in ISO) if (ISO[c] === id) return c; return ""; }
function netCountry(code) { return (S.network || []).filter(function (c) { return c.c === code; })[0]; }
function networkBlock() {
  if (!(S.network && S.network.length)) return "";
  var cards = S.network.slice().sort(function (x, y) { return L(x).localeCompare(L(y), lang); }).map(function (c) {
    var stickers = c.cities.map(function (x) { return clubAvatars[c.c + "-" + x[1]]; }).filter(Boolean).slice(0, 3);
    var stack = stickers.length ? '<span class="ctry-st" aria-hidden="true">' + stickers.map(function (s) {
      return '<img src="' + esc(s.image) + '" alt="" width="24" height="24" decoding="async">';
    }).join("") + '</span>' : "";
    return '<button type="button" class="ctry" data-ctry="' + esc(c.c) + '">' + flag(c.flag || c.c) + '<span><b>' + esc(L(c)) + '</b><em>' + c.cities.map(function (x) { return esc(L({ ru: x[0], en: x[1] })); }).join(", ") + '</em></span>' + stack + '</button>';
  }).join("");
  return '<section class="blk net-sec"><div class="wrap"><h2>' + esc(tr("nm_h")) + '</h2><p class="lead">' + esc(tr("nm_p")) + '</p>' +
    '<div id="net-map" class="netmap"></div><div class="ctries">' + cards + '</div></div></section>';
}

const lgDirectory=[{"id": 1, "name": "Aachen", "regionName": "Delta Region", "universityName": "RWTH Aachen", "membershipStart": "2009-04-26T00:00:00"}, {"id": 3, "name": "Ankara-Bilkent", "regionName": "Alterra Region", "universityName": "Bilkent Üniversitesi", "membershipStart": "1999-11-01T00:00:00"}, {"id": 4, "name": "Ankara-METU", "regionName": "Four Seas Region", "universityName": "Middle East Technical University", "membershipStart": "1996-04-22T00:00:00"}, {"id": 5, "name": "Aveiro", "regionName": "Solaris Region", "universityName": "Universidade de Aveiro", "membershipStart": "1997-11-01T00:00:00"}, {"id": 6, "name": "Belgrade", "regionName": "Alterra Region", "universityName": "University of Belgrade", "membershipStart": "2006-04-01T00:00:00"}, {"id": 7, "name": "Berlin", "regionName": "Hanseatic Region", "universityName": "Technische Universität Berlin", "membershipStart": "1990-11-23T00:00:00"}, {"id": 8, "name": "Braunschweig", "regionName": "Hanseatic Region", "universityName": "Technische Universität Braunschweig", "membershipStart": "1993-04-01T00:00:00"}, {"id": 9, "name": "Bremen", "regionName": "Hanseatic Region", "universityName": "University of Bremen & City University of Applied Science Bremen", "membershipStart": "2004-04-23T00:00:00"}, {"id": 11, "name": "Brussels", "regionName": "Delta Region", "universityName": "Solvay Brussels School of Economics and Management, ULB", "membershipStart": "2003-11-08T00:00:00"}, {"id": 12, "name": "Bucharest", "regionName": "Four Seas Region", "universityName": "Politehnica University Bucharest", "membershipStart": "2008-04-13T00:00:00"}, {"id": 13, "name": "Budapest", "regionName": "Danubian Region", "universityName": "Budapest University of Technology and Economics", "membershipStart": "1993-11-01T00:00:00"}, {"id": 14, "name": "Calabria", "regionName": "Solaris Region", "universityName": "University of Calabria", "membershipStart": "2014-04-27T00:00:00"}, {"id": 18, "name": "Darmstadt", "regionName": "Delta Region", "universityName": "Darmstadt University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 19, "name": "Dortmund", "regionName": "Delta Region", "universityName": "Technische Universität Dortmund (Technical University Dortmund)", "membershipStart": "2006-11-06T00:00:00"}, {"id": 20, "name": "Dresden", "regionName": "Danubian Region", "universityName": "TUD Dresden University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 21, "name": "Eindhoven", "regionName": "Delta Region", "universityName": "Eindhoven University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 23, "name": "Famagusta", "regionName": "Four Seas Region", "universityName": "Eastern Mediterranean University", "membershipStart": "2002-04-01T00:00:00"}, {"id": 28, "name": "Gothenburg", "regionName": "Hanseatic Region", "universityName": "Chalmers University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 29, "name": "Graz", "regionName": "Danubian Region", "universityName": "Graz University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 30, "name": "Grenoble", "regionName": "Horizon Region", "universityName": "Institut National Polytechnique de Grenoble - Génie Industriel", "membershipStart": "1994-01-01T00:00:00"}, {"id": 31, "name": "Groningen", "regionName": "Delta Region", "universityName": "University of Groningen", "membershipStart": "2006-11-06T00:00:00"}, {"id": 32, "name": "Hamburg", "regionName": "Hanseatic Region", "universityName": "Universität Hamburg", "membershipStart": "1990-11-23T00:00:00"}, {"id": 33, "name": "Helsinki", "regionName": "Hanseatic Region", "universityName": "Aalto University", "membershipStart": "1990-11-23T00:00:00"}, {"id": 34, "name": "Ilmenau", "regionName": "Danubian Region", "universityName": "Technische Universität Ilmenau", "membershipStart": "1997-04-01T00:00:00"}, {"id": 35, "name": "Istanbul-Bogazici", "regionName": "Alterra Region", "universityName": "Bogazici University", "membershipStart": "1998-04-01T00:00:00"}, {"id": 36, "name": "Istanbul-ITU", "regionName": "Four Seas Region", "universityName": "Istanbul Technical University", "membershipStart": "2002-11-10T00:00:00"}, {"id": 37, "name": "Istanbul-Yildiz", "regionName": "Four Seas Region", "universityName": "Yildiz Technical University", "membershipStart": "2001-11-08T00:00:00"}, {"id": 39, "name": "Kaiserslautern", "regionName": "Horizon Region", "universityName": "Rheinland-Pfälzische Technische Universität Kaiserslautern-Landau", "membershipStart": "1990-11-23T00:00:00"}, {"id": 40, "name": "Karlsruhe", "regionName": "Horizon Region", "universityName": "Karlsruhe Institute of Technology (KIT)", "membershipStart": "1991-10-27T00:00:00"}, {"id": 42, "name": "Lappeenranta", "regionName": "Artic Region", "universityName": "Lappeenranta University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 43, "name": "Linkoping", "regionName": "Artic Region", "universityName": "Linköpings Universitet", "membershipStart": "1990-11-23T00:00:00"}, {"id": 44, "name": "Lisbon", "regionName": "Solaris Region", "universityName": "Universidade de Lisboa", "membershipStart": "1992-11-01T00:00:00"}, {"id": 45, "name": "Lulea", "regionName": "Artic Region", "universityName": "Luleå University of Technology", "membershipStart": "1990-11-23T00:00:00"}, {"id": 46, "name": "Lund", "regionName": "Hanseatic Region", "universityName": "Lund University / Lund Faculty of Engineering", "membershipStart": "2004-11-04T00:00:00"}, {"id": 47, "name": "Lyon", "regionName": "Horizon Region", "universityName": "Institut National des Sciences Appliquées de Lyon (INSA Lyon)", "membershipStart": "2002-03-30T00:00:00"}, {"id": 49, "name": "Munich", "regionName": "Danubian Region", "universityName": "Hochschule für angewandte Wissenschaften München (Munich University of Applied Sciences)", "membershipStart": "1991-11-01T00:00:00"}, {"id": 53, "name": "Oulu", "regionName": "Artic Region", "universityName": "Oulun yliopisto - University of Oulu", "membershipStart": "1992-04-01T00:00:00"}, {"id": 54, "name": "Paderborn", "regionName": "Delta Region", "universityName": "Universität Paderborn - Die Universität der Informationsgesellschaft", "membershipStart": "1991-11-01T00:00:00"}, {"id": 55, "name": "Porto", "regionName": "Horizon Region", "universityName": "FEUP - Faculdade de Engenharia da Universidade do Porto", "membershipStart": "1993-04-01T00:00:00"}, {"id": 59, "name": "Siegen", "regionName": "Delta Region", "universityName": "Universität Siegen", "membershipStart": "1992-04-01T00:00:00"}, {"id": 60, "name": "Skopje", "regionName": "Alterra Region", "universityName": "Ss. Cyril and Methodius University", "membershipStart": "2002-04-18T00:00:00"}, {"id": 61, "name": "Sofia", "regionName": "Four Seas Region", "universityName": "Technical University of Sofia", "membershipStart": "2002-11-01T00:00:00"}, {"id": 62, "name": "Saint Petersburg", "regionName": "Four Seas Region", "universityName": "Saint Petersburg State University of Economics", "membershipStart": "1993-11-11T00:00:00"}, {"id": 63, "name": "Stockholm", "regionName": "Artic Region", "universityName": "KTH Royal Institute of Technology", "membershipStart": "1992-04-01T00:00:00"}, {"id": 64, "name": "Tallinn", "regionName": "Hanseatic Region", "universityName": "Tallinn University of Technology", "membershipStart": "2016-04-15T00:00:00"}, {"id": 65, "name": "Tampere", "regionName": "Hanseatic Region", "universityName": "Tampere University", "membershipStart": "1992-04-01T00:00:00"}, {"id": 67, "name": "Trondheim", "regionName": "Artic Region", "universityName": "NTNU - Norges teknisk-naturvitenskapelige universitet", "membershipStart": "1990-11-23T00:00:00"}, {"id": 68, "name": "Vaasa", "regionName": "Artic Region", "universityName": "University of Vaasa", "membershipStart": "1996-11-01T00:00:00"}, {"id": 69, "name": "Vienna", "regionName": "Danubian Region", "universityName": "Vienna University of Technology", "membershipStart": "2002-11-01T00:00:00"}, {"id": 70, "name": "Warsaw", "regionName": "Danubian Region", "universityName": "Politechnika Warszawska (Warsaw University of Technology)", "membershipStart": "1992-11-01T00:00:00"}, {"id": 72, "name": "Barcelona", "regionName": "Horizon Region", "universityName": "Universitat Politécnica de Catalunya - ESEIAAT", "membershipStart": "2013-05-04T00:00:00"}, {"id": 74, "name": "Izmir-Economy", "regionName": "Four Seas Region", "universityName": "Izmir University of Economics", "membershipStart": "2010-11-14T00:00:00"}, {"id": 76, "name": "Novi Sad", "regionName": "Danubian Region", "universityName": "University of Novi Sad", "membershipStart": "2006-11-06T00:00:00"}, {"id": 79, "name": "Zagreb", "regionName": "Solaris Region", "universityName": "Faculty of Mechanical Engineering and Naval Architecture", "membershipStart": "2010-11-14T00:00:00"}, {"id": 83, "name": "Coimbra", "regionName": "Solaris Region", "universityName": "University of Coimbra", "membershipStart": "2013-11-09T00:00:00"}, {"id": 85, "name": "Izmir-DEU", "regionName": "Alterra Region", "universityName": "Dokuz Eylül University", "membershipStart": "2006-11-06T00:00:00"}, {"id": 86, "name": "Madrid", "regionName": "Horizon Region", "universityName": "Escuela Técnica Superior de Ingenieros Industriales (ETSII)\r\nUniversidad Politécnica de Madrid (UPM)", "membershipStart": "2011-11-12T00:00:00"}, {"id": 88, "name": "Moscow", "regionName": "Four Seas Region", "universityName": "Bauman Moscow State Technical University", "membershipStart": "2012-11-17T00:00:00"}, {"id": 90, "name": "Seville", "regionName": "Solaris Region", "universityName": "Universidad de Sevilla, Escuela Superior de Ingenieros", "membershipStart": "2002-11-01T00:00:00"}, {"id": 91, "name": "Baku", "regionName": "Four Seas Region", "universityName": "Azerbaijan Technical University", "membershipStart": "2016-04-15T00:00:00"}, {"id": 97, "name": "Krakow", "regionName": "Danubian Region", "universityName": "AGH University of Science and Technology", "membershipStart": "2015-04-19T00:00:00"}, {"id": 99, "name": "Karlstad", "regionName": "Artic Region", "universityName": "Karlstad University", "membershipStart": "2015-04-19T00:00:00"}, {"id": 100, "name": "Xanthi", "regionName": "Alterra Region", "universityName": "Democritus University of Thrace", "membershipStart": "2014-04-27T00:00:00"}, {"id": 109, "name": "Sarajevo", "regionName": "Alterra Region", "universityName": null, "membershipStart": null}, {"id": 110, "name": "Targu Mures", "regionName": "Alterra Region", "universityName": "UMFST \"George Emil Palade\"", "membershipStart": "2017-10-02T00:00:00"}, {"id": 111, "name": "Nis", "regionName": "Alterra Region", "universityName": "University of Niš", "membershipStart": null}, {"id": 112, "name": "Minho", "regionName": "Horizon Region", "universityName": "Universidade do Minho", "membershipStart": null}, {"id": 115, "name": "Liege", "regionName": "Delta Region", "universityName": "HEC Management School (Ulg)", "membershipStart": null}, {"id": 117, "name": "Delft", "regionName": "Alterra Region", "universityName": "Delft University of Technology", "membershipStart": null}, {"id": 120, "name": "Auvergne", "regionName": "Horizon Region", "universityName": "SIGMA Clermont", "membershipStart": null}, {"id": 124, "name": "Piraeus", "regionName": "Alterra Region", "universityName": "University of Piraeus", "membershipStart": "2019-09-15T00:00:00"}, {"id": 127, "name": "Cartagena", "regionName": "Solaris Region", "universityName": "Universidad Politécnica de Cartagena", "membershipStart": "2023-11-06T00:00:00"}, {"id": 130, "name": "Sibiu", "regionName": "Four Seas Region", "universityName": "Faculty of engineering ULBS", "membershipStart": null}, {"id": 131, "name": "Cassino", "regionName": "Solaris Region", "universityName": "University of Cassino and Southern Lazio", "membershipStart": "2025-02-24T00:00:00"}, {"id": 132, "name": "Bergen", "regionName": "Artic Region", "universityName": "", "membershipStart": "2025-11-19T00:00:00"}, {"id": 135, "name": "Zurich", "regionName": "Horizon Region", "universityName": "ETH Zurich ", "membershipStart": "2026-03-29T00:00:00"}, {"id": 137, "name": "Messina", "regionName": "Solaris Region", "universityName": "University of Messina", "membershipStart": "2026-09-08T00:00:00"}];
const lgKey=name=>name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ı/g,"i");
function lgFlag(code){
 if(!code||code==="nc")return flag(code);
 return '<span class="miniFlag">'+Array.from(code.toUpperCase(),c=>String.fromCodePoint(127397+c.charCodeAt(0))).join("")+'</span>';
}
const walks={"Graz": ["Часовая башня на Шлосберге", "Schlossberg Clock Tower"], "Vienna": ["Собор Святого Стефана", "St Stephen’s Cathedral"], "Baku": ["Старый город Ичери-шехер", "Icherisheher"], "Brussels": ["Площадь Гран-Плас", "Grand Place"], "Liège": ["Лестница Монтань-де-Бюрен", "Montagne de Bueren"], "Sarajevo": ["Старый рынок Башчаршия", "Baščaršija"], "Sofia": ["Собор Александра Невского", "Alexander Nevsky Cathedral"], "Zagreb": ["Верхний город", "Gornji Grad"], "Famagusta": ["Венецианские стены старого города", "Venetian city walls"], "Tallinn": ["Ратушная площадь", "Town Hall Square"], "Helsinki": ["Сенатская площадь", "Senate Square"], "Lappeenranta": ["Крепость Лаппеэнранты", "Lappeenranta Fortress"], "Oulu": ["Рыночная площадь", "Market Square"], "Tampere": ["Пороги Таммеркоски", "Tammerkoski"], "Vaasa": ["Городская набережная", "Vaasa waterfront"], "Auvergne": ["Площадь Жод в Клермон-Ферране", "Place de Jaude, Clermont-Ferrand"], "Grenoble": ["Крепость Бастилия", "La Bastille"], "Lyon": ["Старый Лион", "Vieux Lyon"], "Aachen": ["Ахенский собор", "Aachen Cathedral"], "Berlin": ["Музейный остров", "Museum Island"], "Braunschweig": ["Замковая площадь", "Burgplatz"], "Bremen": ["Квартал Шнор", "Schnoor"], "Darmstadt": ["Колония художников Матильденхёэ", "Mathildenhöhe"], "Dortmund": ["Вестфаленпарк", "Westfalenpark"], "Dresden": ["Дворцовый комплекс Цвингер", "Zwinger"], "Hamburg": ["Складской квартал Шпайхерштадт", "Speicherstadt"], "Ilmenau": ["Рыночная площадь", "Marktplatz"], "Kaiserslautern": ["Японский сад", "Japanischer Garten"], "Karlsruhe": ["Дворец Карлсруэ", "Karlsruhe Palace"], "Munich": ["Мариенплац", "Marienplatz"], "Paderborn": ["Истоки реки Падер", "Paderquellgebiet"], "Siegen": ["Верхний замок", "Oberes Schloss"], "Piraeus": ["Гавань Микролимано", "Mikrolimano"], "Xanthi": ["Старый город Ксанти", "Old Town"], "Budapest": ["Рыбацкий бастион", "Fisherman’s Bastion"], "Calabria": ["Исторический центр Ренде", "Centro storico, Rende"], "Cassino": ["Аббатство Монтекассино", "Monte Cassino Abbey"], "Messina": ["Соборная площадь", "Piazza del Duomo"], "Skopje": ["Каменный мост", "Stone Bridge"], "Delft": ["Рыночная площадь", "Markt"], "Eindhoven": ["Бывший промышленный район Strijp-S", "Strijp-S"], "Groningen": ["Башня Мартини", "Martinitoren"], "Trondheim": ["Квартал Баккландет", "Bakklandet"], "Bergen": ["Набережная Брюгген", "Bryggen"], "Kraków": ["Главная рыночная площадь", "Rynek Główny"], "Warsaw": ["Замковая площадь", "Plac Zamkowy"], "Aveiro": ["Центральный канал", "Canal Central"], "Coimbra": ["Старый университетский двор", "Paço das Escolas"], "Lisbon": ["Квартал Алфама", "Alfama"], "Minho": ["Собор Браги", "Braga Cathedral"], "Porto": ["Набережная Рибейра", "Cais da Ribeira"], "Bucharest": ["Парк Чишмиджиу", "Cișmigiu Gardens"], "Sibiu": ["Большая площадь", "Piața Mare"], "Târgu Mureș": ["Дворец культуры", "Palace of Culture"], "Moscow": ["Красная площадь", "Red Square"], "Saint Petersburg": ["Стрелка Васильевского острова", "Spit of Vasilyevsky Island"], "Belgrade": ["Парк Калемегдан", "Kalemegdan"], "Novi Sad": ["Петроварадинская крепость", "Petrovaradin Fortress"], "Niš": ["Нишская крепость", "Niš Fortress"], "Barcelona": ["Готический квартал", "Gothic Quarter"], "Cartagena": ["Римский театр", "Roman Theatre"], "Madrid": ["Парк Ретиро", "El Retiro Park"], "Seville": ["Площадь Испании", "Plaza de España"], "Zurich": ["Холм Линденхоф", "Lindenhof"], "Gothenburg": ["Квартал Хага", "Haga"], "Linköping": ["Старый Линчёпинг", "Gamla Linköping"], "Luleå": ["Церковный городок Гаммельстад", "Gammelstad Church Town"], "Lund": ["Кафедральный собор Лунда", "Lund Cathedral"], "Stockholm": ["Старый город Гамла-Стан", "Gamla Stan"], "Karlstad": ["Старый каменный мост", "Östra bron"], "Ankara": ["Анкарская крепость", "Ankara Castle"], "Istanbul": ["Галатская башня", "Galata Tower"], "İzmir": ["Часовая башня на площади Конак", "İzmir Clock Tower"]};

const dataCache=new Map();
async function getPublic(url){
 if(dataCache.get(url)?.expires>Date.now())return dataCache.get(url).promise;
 const promise=fetch(url,{signal:AbortSignal.timeout(10000)}).then(r=>{
   if(!r.ok)throw Error("offline");
   return r.json()
 });
 dataCache.set(url,{promise,expires:Date.now()+900000});
 try{return await promise}catch(e){dataCache.delete(url);throw e}
}
async function wikiArt(container,slug,isCover=false){
 const url="https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(slug.replaceAll(" ","_"));
 try{
   const data=await getPublic(url);
   const safe=u=>u&&u.startsWith("https://")&&["upload.wikimedia.org","thumb.wikimedia.org"].includes(new URL(u).hostname);
   const urls=[data.thumbnail?.source,data.originalimage?.source].filter(safe);
   if(!urls.length)return;
   const source=new URL(urls[0]),name=source.pathname.split("/").at(source.pathname.includes("/thumb/")?-2:-1);
   const decoded=decodeURIComponent(name);
   if(isCover&&!/passport|pasaport|paszport|passi|paspoort|pasoš|pasos|pass|паспорт/i.test(decoded))return;
   if(!isCover&&/\.svg$|flag|lippu|dimos_|coat|crest|arms|wappen|seal|map|locator|logo|montage|collage/i.test(decoded))return;
   const img=new Image();img.alt=slug;img.className=isCover?"pc-ph":"lgScape";
   const preview=source.origin+source.pathname.replace(/\/\d+px-/,"/960px-");
   let loaded=false;
   for(const u of [...new Set(isCover?[urls.at(-1),preview,urls[0]]:[preview,urls[0],urls.at(-1)])]){
     img.src=u;
     try{await img.decode();if(img.naturalWidth>0){loaded=true;break}}catch{}
   }
   if(!loaded)return;
   if(!container.isConnected)return;
   const prior=container.querySelector("img");if(prior&&img.naturalHeight<900)return;
   container.replaceChildren(img);
   if(!isCover){
     const credit=document.createElement("a");credit.target="_blank";credit.rel="noopener";
     credit.href="https://commons.wikimedia.org/wiki/File:"+name;
     credit.textContent=bi("Фото и лицензия ↗","Photo and licence ↗");
     container.append(credit);
   }
 }catch{}
}
function groupExtras(q){
 const key=q.en.split("-")[0];
 const slug=({Auvergne:"Clermont-Ferrand",Calabria:"Rende",Minho:"Braga",Aveiro:"Aveiro, Portugal",Groningen:"Groningen (city)",İzmir:"Izmir",Cartagena:"Cartagena, Spain",Zurich:"Zürich",Tampere:"Tammerkoski",Vaasa:"Replot Bridge",Piraeus:"Port of Piraeus",Oulu:"Oulu Cathedral"})[key]||key;
 const scene=$(".lgScene",dlg);
 const cityPhotos={
   Aveiro:["img/groups/aveiro.webp","Canal_Central_de_Aveiro_em_Setembro_2025_-_Foto_07.jpg",bi("Центральный канал","Canal Central"),"Threeohsix / CC BY-SA 4.0"],
   Porto:["img/groups/porto.webp","Porto.Ribeira01.jpg",bi("Набережная Рибейра","Ribeira waterfront"),"Georges Jansoone / CC BY-SA 3.0"],
   Tallinn:["img/groups/tallinn.webp","Tallinn,_Toompea_Castle_-_panoramio.jpg",bi("Замок Тоомпеа","Toompea Castle"),"Carlo Pelagalli / CC BY-SA 3.0"],
   Famagusta:["img/lg/famagusta.jpg","Lala_Mustafa_Pasha_Mosque_Famagusta.jpg",bi("Старый город Фамагусты","Famagusta Old Town"),"ESTIEM LG SPb"]
 };
 const photo=cityPhotos[key];
 if(photo){
   const name=esc(photo[2]), source="https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(photo[1]);
   scene.innerHTML='<img class="lgScape" src="'+photo[0]+'" alt="'+name+'"><a href="'+source+'" target="_blank" rel="noopener">'+name+' · '+esc(photo[3])+' ↗</a>';
 }else wikiArt(scene,slug);
 weather($(".outlook",dlg),q);
}
function coverArt(){
 const names={es:"Spanish",be:"Belgian",hr:"Croatian",bg:"Bulgarian",cy:"Northern Cypriot",ee:"Estonian",gr:"Greek",hu:"Hungarian",mk:"Macedonian",nl:"Dutch",pl:"Polish",ro:"Romanian"};
 const nodes=document.querySelectorAll('.pc[data-cover]');
 if(!nodes.length)return;
 const io=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
     io.unobserve(target);wikiArt(target,names[target.dataset.c]+" passport",true);
   }
 },{rootMargin:"200px"});
 nodes.forEach(n=>io.observe(n));
}
function sky(code){
 if(!Number.isFinite(code))return "";
 if(code===0)return bi("☀️ Ясно","☀️ Clear");
 if(code<3)return bi("🌤️ Переменная облачность","🌤️ Partly cloudy");
 if(code===3)return bi("☁️ Пасмурно","☁️ Overcast");
 if(code===45||code===48)return bi("🌫️ Туман","🌫️ Fog");
 if([56,57,66,67].includes(code))return bi("🌧️ Ледяной дождь","🌧️ Freezing rain");
 if(code<60)return bi("🌦️ Морось","🌦️ Drizzle");
 if(code<70)return bi("🌧️ Дождь","🌧️ Rain");
 if(code<80||[85,86].includes(code))return bi("❄️ Снег","❄️ Snow");
 if(code<85)return bi("🌧️ Ливень","🌧️ Showers");
 return bi("⛈️ Гроза","⛈️ Thunderstorm");
}
async function weather(el,c,dates){
 if(!el||!Number.isFinite(c?.lat+c?.lng))return;
 const coord="latitude="+c.lat+"&longitude="+c.lng+"&timezone=auto";
 const live="https://api.open-meteo.com/v1/forecast?"+coord;
 const archive="https://archive-api.open-meteo.com/v1/archive?"+coord;
 const daily="&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,weather_code";
 el.textContent=bi("Загружаем погоду…","Loading weather…");
 try{
   let label="";
   if(!dates){
     const j=(await getPublic(live+"&current=temperature_2m,wind_speed_10m,weather_code")).current;
     if(!Number.isFinite(j.temperature_2m))throw Error();
     label=sky(j.weather_code)+" · "+bi("Сейчас","Now")+" · "+Math.round(j.temperature_2m)+" °C · "+bi("ветер ","wind ")+Math.round(j.wind_speed_10m)+bi(" км/ч"," km/h");
   }else{
     const first=dates.start,last=dates.end||first,now=todayISO();
     const sample=async(url,start,end)=>{
       const d=(await getPublic(url+daily+"&start_date="+start+"&end_date="+end)).daily;
       return d.time.map((_,i)=>[d.temperature_2m_min[i],d.temperature_2m_max[i],d.precipitation_sum[i],d.weather_code?.[i]]).filter(r=>r.slice(0,3).every(Number.isFinite));
     };
     let rows=[];
     if(last<addDays(now,-6)){
       rows=await sample(archive,first,last);label=bi("Архив за дни события","Historical weather");
     }else if(first>=addDays(now,-6)&&last<=addDays(now,15)){
       rows=await sample(live,first,last);label=bi("Прогноз на дни события","Forecast for event dates");
     }else{
       const year=+now.slice(0,4)-1,days=Math.round((Date.parse(last)-Date.parse(first))/86400000);
       for(const y of [year,year-1,year-2]){
         const a=addDays(y+first.slice(4),0);
         rows.push(...await sample(archive,a,addDays(a,days)));
       }
       label=bi("Те же даты, среднее за ","Same dates, average for ")+(year-2)+"–"+year;
     }
     if(!rows.length)throw Error();
     const counts=new Map();
     for(const r of rows){const kind=sky(r[3]);if(kind)counts.set(kind,(counts.get(kind)||0)+1)}
     const most=[...counts].sort((a,b)=>b[1]-a[1])[0];
     if(most)label+=" · "+(rows.length>1?bi("Чаще всего ","Most often "):"")+most[0];
     const mean=i=>Math.round(rows.reduce((s,r)=>s+r[i],0)/rows.length);
     label+=" · "+bi("средний минимум и максимум ","average low and high ")+mean(0)+" / "+mean(1)+" °C · "+bi("дней с осадками ","wet days ")+Math.round(100*rows.filter(r=>r[2]>=1).length/rows.length)+"%";
   }
   el.innerHTML=esc(label)+' <a target="_blank" rel="noopener" href="https://open-meteo.com/">Open-Meteo ↗</a>';
 }catch{el.textContent=bi("Погода временно недоступна","Weather unavailable")}
}

const clubAvatars = {"ru-Saint Petersburg":{"image":"img/stickers/0.webp","profile":"https://www.instagram.com/estiem.lg.spb/"},"tr-Istanbul-Yıldız":{"image":"img/stickers/2.webp","profile":"https://www.instagram.com/estiemistanbulyildiz/"},"tr-Istanbul-ITU":{"image":"img/stickers/3.webp","profile":"https://www.instagram.com/estiemlgistanbulitu/"},"tr-Istanbul-Boğaziçi":{"image":"img/stickers/1.webp","profile":"https://linktr.ee/lgistanbulbogazici"},"rs-Belgrade":{"image":"img/stickers/4.webp","profile":"https://www.instagram.com/estiemlgbelgrade/"},"de-Aachen":{"image":"img/stickers/ig-aachen.webp","profile":"https://www.instagram.com/vwi.estiem.aachen/"},"pt-Aveiro":{"image":"img/stickers/ig-aveiro.webp","profile":"https://www.instagram.com/estiem_lgaveiro/"},"it-Calabria":{"image":"img/stickers/ig-calabria.webp","profile":"https://www.instagram.com/igea.estiemlgcalabria/"},"de-Darmstadt":{"image":"img/stickers/ig-darmstadt.webp","profile":"https://www.instagram.com/vwi_estiem.darmstadt/"},"cy-Famagusta":{"image":"img/stickers/ig-famagusta.webp","profile":"https://www.instagram.com/estiemlgfamagusta/"},"tr-İzmir-Economy":{"image":"img/stickers/ig-izmireconomy.webp","profile":"https://www.instagram.com/lgizmireconomyofficial/"},"de-Kaiserslautern":{"image":"img/stickers/ig-kaiserslautern.webp","profile":"https://www.instagram.com/vwi.estiem_kaiserslautern/"},"pl-Kraków":{"image":"img/stickers/ig-krakow.webp","profile":"https://www.instagram.com/estiemkrakow/"},"pt-Lisbon":{"image":"img/stickers/ig-lisbon.webp","profile":"https://www.instagram.com/estiem_lglisbon/"},"rs-Novi Sad":{"image":"img/stickers/ig-novisad.webp","profile":"https://www.instagram.com/estiem.lgnovisad/"},"gr-Piraeus":{"image":"img/stickers/ig-piraeus.webp","profile":"https://www.instagram.com/estiem_lgpiraeus/"},"es-Seville":{"image":"img/stickers/ig-seville.webp","profile":"https://www.instagram.com/estiemlgseville/"},"de-Siegen":{"image":"img/stickers/ig-siegen.webp","profile":"https://www.instagram.com/vwi_estiem_siegen/"},"ro-Târgu Mureș":{"image":"img/stickers/ig-targumures.webp","profile":"https://www.instagram.com/estiem.lgtargumures/"},"ch-Zurich":{"image":"img/stickers/ig-zurich.webp","profile":"https://www.instagram.com/pomunity_estiem_zurich/"},"tr-Ankara-METU":{"image":"img/stickers/ig-ankarametu.webp","profile":"https://www.instagram.com/estiemankarametu/"},"es-Barcelona":{"image":"img/stickers/ig-barcelona.webp","profile":"https://www.instagram.com/estiembarcelona/"},"fr-Grenoble":{"image":"img/stickers/ig-grenoble.webp","profile":"https://www.instagram.com/estiemgrenoble/"},"tr-İzmir-DEU":{"image":"img/stickers/ig-izmirdeu.webp","profile":"https://www.instagram.com/estiemlgizmirdeu/"},"pt-Minho":{"image":"img/stickers/ig-minho.webp","profile":"https://www.instagram.com/estiemlgminho/"},"ru-Moscow":{"image":"img/stickers/ig-moscow.webp","profile":"https://www.instagram.com/estiem_moscow/"},"rs-Niš":{"image":"img/stickers/ig-nis.webp","profile":"https://www.instagram.com/estiemlgnis/"},"pt-Porto":{"image":"img/stickers/ig-porto.webp","profile":"https://www.instagram.com/estiemlgporto/"},"mk-Skopje":{"image":"img/stickers/ig-skopje.webp","profile":"https://www.instagram.com/estiemlgskopje/"},"bg-Sofia":{"image":"img/stickers/ig-sofia.webp","profile":"https://www.instagram.com/estiemlgsofia/"},"ee-Tallinn":{"image":"img/stickers/ig-tallinn.webp","profile":"https://www.instagram.com/estiemlgtallinn/"},"fi-Tampere":{"image":"img/stickers/ig-tampere.webp","profile":"https://www.instagram.com/estiemlgtampere/"},"ba-Sarajevo":{"image":"img/stickers/ig-sarajevo.webp","profile":"https://www.instagram.com/estiemsarajevo/"},"be-Brussels":{"image":"img/stickers/ig-brussels.webp","profile":"https://www.instagram.com/estiemlgbrussels/"},"se-Luleå":{"image":"img/stickers/ig-lulea.webp","profile":"https://www.instagram.com/estiemlglulea/"},"de-Munich":{"image":"img/stickers/ig-munich.webp","profile":"https://www.instagram.com/estiem.munich/"},"fi-Oulu":{"image":"img/stickers/ig-oulu.webp","profile":"https://www.instagram.com/estiemlgoulu/"},"fi-Vaasa":{"image":"img/stickers/ig-vaasa.webp","profile":"https://www.instagram.com/estiemlgvaasa/"},"pl-Warsaw":{"image":"img/stickers/ig-warsaw.webp","profile":"https://www.instagram.com/estiemlgwarsaw/"},"hr-Zagreb":{"image":"img/stickers/ig-zagreb.webp","profile":"https://www.instagram.com/estiem.zagreb/"}};
const attendanceSnapshot = {"year": 2026, "full": true, "rows": 62, "duplicates": 0, "missing": 0, "stats": {"online": {"people": 14, "visits": 22, "events": 16}, "offline": {"people": 27, "visits": 40, "events": 16}, "unknown": {"people": 0, "visits": 0, "events": 0}}, "start": "2026-01-20", "end": "2026-11-25"};
function renderSticker(city) {
  const avatar = clubAvatars[city.id];
  const label = "LG " + city.name;
  const face = avatar
    ? '<img class="miniSticker" width="72" height="72" loading="lazy" src="' + esc(avatar.image) + '" alt="">'
    : lgFlag(city.country);
  return '<button type="button" class="lgSticker" data-unstamp="' + esc(city.id) + '" title="' +
    esc(bi("Удалить стикер", "Remove sticker") + " · " + label) + '">' + face +
    '<span class="stickerClose" aria-hidden="true">×</span><strong>' + esc(label) + '</strong></button>';
}
function stickerSources(visits) {
  const sourced = visits.filter(city => clubAvatars[city.id]);
  if (!sourced.length) return "";
  return '<details class="stickerSources"><summary>' + bi("Источники аватарок", "Avatar sources") +
    '</summary>' + sourced.map(city => '<a href="' + esc(clubAvatars[city.id].profile) +
      '" target="_blank" rel="noopener">' + esc(city.name) + ' ↗</a>').join(" · ") + '</details>';
}
function pageAttendance() {
  const a = attendanceSnapshot;
  const title = bi("Участие в ESTIEM", "ESTIEM participation");
  const exact = bi("Уникальные участники", "Unique participants");
  const range = a.start ? fmtRange(a.start,a.end) : "";
  const card = (mode, caption) => {
    const item = a.stats[mode];
    return '<article><h2>' + caption + '</h2><strong>' + (Number.isInteger(item.people) ? nf(item.people) : "—") +
      '</strong><small>' + exact + '</small><p>' +
      (a.rows ? nf(item.visits) + " " + bi("участий", "attendances") + " · " + nf(item.events) + " " + bi("событий", "events") : "") +
      '</p></article>';
  };
  const coverage = a.full
    ? bi("Участие членов LG Saint Petersburg в событиях сети ESTIEM по данным LG Travels за ", "Participation by LG Saint Petersburg members according to LG Travels in ") + a.year + "."
    : bi("Доступна первая страница LG Travels. Цифры охватывают только видимые строки.", "The first page of LG Travels was available. These figures cover visible rows only.");
  return '<section class="attendPage"><p class="attendKicker">LG TRAVELS · ' + a.year + '</p><h1>' + title + '</h1><p>' + coverage + '</p>' +
    (range ? '<p>' + esc(range) + '</p>' : "") + '<div class="attendCards">' +
    card("online",bi("Онлайн", "Online")) + card("offline",bi("Офлайн", "In person")) + '</div>' +
    '<p>' + bi("Один участник считается один раз внутри каждого формата, даже если был на нескольких событиях. Один человек может учитываться в обеих группах. Повторные записи по участнику, событию и дате проверены.",
      "Duplicate participant, event and date records are removed. People count once per format and may appear in both groups.") + '</p>' +
    '<a class="attendSource" href="https://my.estiem.org/localgroup/62" target="_blank" rel="noopener">LG Travels ↗</a> · <a class="attendSource" href="#/guide">' +
    bi("К гиду", "Back to the guide") + '</a></section>';
}
function travelSpecs(events) {
  function range(values, unit) {
    if (!values.length) return "—";
    const low = Math.floor(Math.min(...values));
    const high = Math.ceil(Math.max(...values));
    return (low === high ? nf(low) : nf(low) + "–" + nf(high)) + " " + unit;
  }
  const facts = events.map(event => {
    const city = S.cities[event.city];
    const routes = rankRoutes(city, initialTrip(event, city)).list;
    const hours = routes.map(route => route.hOut).filter(Number.isFinite);
    const distance = routes.map(route => route.out.reduce((total, leg) => total + leg.km, 0)).filter(Number.isFinite);
    return [
      lgFlag(city.flag) + " " + esc(L(city.country)), esc(L(city.name)), tagChip(event) || esc(event.type),
      range(hours, bi("ч", "h")), range(distance, bi("км", "km")), city.visaFree ? bi("Безвизовый вариант по данным калькулятора", "Visa-free in the calculator") : city.visa?.stars ? "<strong>" + city.visa.stars + "/5</strong> · " + bi("выше — сложнее", "higher = harder") : bi("Нет оценки", "No estimate")
    ];
  });
  const labels = [bi("Страна","Country"),bi("Город","City"),bi("Тип","Type"),bi("В пути туда, ≈","Outbound, approx."),
    bi("Расстояние туда, ≈", "Outbound distance, approx."), bi("Сложность визы", "Visa difficulty")];
  return labels.map((text, index) => '<tr><th>' + text + '</th>' + facts.map(values => '<td>' + values[index] + '</td>').join("") + '</tr>').join("");
}


function showLG(q){
 const walk=walks[q.en.split("-")[0]];
 const group=lgDirectory.find(g=>lgKey(g.name)===lgKey(q.en));
 if(!group)return;
 const country=baseSite.network.find(c=>c.c===q.c);
 const zone=({az:"Asia/Baku",cy:"Asia/Famagusta",fi:"Europe/Helsinki",ee:"Europe/Tallinn",bg:"Europe/Sofia",gr:"Europe/Athens",ro:"Europe/Bucharest",ru:"Europe/Moscow",tr:"Europe/Istanbul",pt:"Europe/Lisbon"})[q.c]||"Europe/Berlin";
 const place=L(q).replace(/\s*\(.*$/,"").replace(/-(Bilkent|METU|Boğaziçi|ITU|Yıldız|DEU|Economy)$/,"");
 const time=new Date().toLocaleTimeString(locale(),{timeZone:zone,hour:"2-digit",minute:"2-digit"});
 const row=(label,value)=>value?'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>':"";
 const distance=Math.round(kmBetween(hub,q));
 const url="https://my.estiem.org/localgroup/"+group.id;
 const map="https://www.openstreetmap.org/#map=12/"+q.lat+"/"+q.lng;
 infoId=null;st=null;
 dlg.setAttribute("aria-labelledby","lgName");
 dlg.innerHTML='<div class="dlg-head"><h3 id="lgName">LG '+esc(q.en)+'</h3><button class="dlg-x" data-close aria-label="'+esc(tr("d_close"))+'">×</button></div><div class="dlg-body lgFacts"><figure class="lgScene"></figure><div class="outlook"></div><h4>'+lgFlag(country.flag||q.c)+' '+esc(place)+', '+esc(L(country))+'</h4><dl>'+
 row(bi("Местное время","Local time"),time)+row(bi("От Петербурга по прямой","From St Petersburg"),nf(distance)+bi(" км"," km"))+
 (walk?row(bi("Что посмотреть","Worth visiting"),walk[lang==="ru"?0:1]):"")+row(bi("Университет","University"),group.universityName)+row(bi("Регион ESTIEM","ESTIEM region"),group.regionName)+row(bi("В сети с","Member since"),group.membershipStart&&fmtDay(group.membershipStart.slice(0,10),true))+
 '</dl><div class="links"><a class="btn pri" target="_blank" rel="noopener" href="'+url+'">'+bi("Профиль ESTIEM","ESTIEM profile")+' ↗</a><a class="btn line" target="_blank" rel="noopener" href="'+map+'">'+bi("На карте","City map")+' ↗</a></div></div>';
 dlg.addEventListener("close",()=>dlg.removeAttribute("aria-labelledby"),{once:true});dlg.showModal();groupExtras(q);
}

function netPoints(code) {
  var pts = [];
  S.network.forEach(function (c) { if (!code || c.c === code) c.cities.forEach(function (x, i) { pts.push({ ru: x[0], en: x[1], lat: x[2], lng: x[3], spb: x[1] === "Saint Petersburg", c: c.c, n: i + 1 }); }); });
  return pts;
}
function countryBox(code) {
  if (code === "ru") return [22, 51, 48, 63]; /* европейская часть вокруг Москвы и Петербурга */
  var fb = netMap && netMap.fb && netMap.fb[code];
  if (!fb) return cityBounds(code);
  var p = netPoints(code), b = fb.slice();
  p.forEach(function (q) { b[0] = Math.min(b[0], q.lng); b[1] = Math.min(b[1], q.lat); b[2] = Math.max(b[2], q.lng); b[3] = Math.max(b[3], q.lat); });
  var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = Math.max(b[2] - b[0], 6), h = Math.max(b[3] - b[1], 4);
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
function cityBounds(code) {
  var p = netPoints(code), b = [1e9, 1e9, -1e9, -1e9];
  p.forEach(function (q) { b[0] = Math.min(b[0], q.lng); b[1] = Math.min(b[1], q.lat); b[2] = Math.max(b[2], q.lng); b[3] = Math.max(b[3], q.lat); });
  var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = Math.max(b[2] - b[0], 9), h = Math.max(b[3] - b[1], 5);
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
function destroyNet() {
  if (!netMap) return;
  try { netMap.m.destroy(); } catch (e) {}
  window.removeEventListener("resize", netMap.rs);
  netMap = null;
}
function netNum(code) {
  var c = code && netCountry(code), nm = netMap;
  if (!c || !nm || nm.cl !== null || c.cities.length < 5 || code === "fi") return false;
  return nm.clusters.filter(function (q) { return q.c === code; }).every(function (q) { return q.items.length === 1; });
}
function lgAvatar(code, en) { return (code && en && clubAvatars[code + "-" + en]) || null; }
function netPanel() {
  var nm = netMap, c = nm.sel && netCountry(nm.sel);
  if (!c) return '<div class="gp-hint">' + esc(tr("nm_hint")) + '</div>';
  var cl = nm.cl !== null && nm.clusters && nm.clusters[nm.cl];
  if (cl && cl.items.length > 1) {
    return '<div class="gp-h">' + flag(c.flag || c.c) + '<b>' + esc(clName(cl, lang)) + '</b><button type="button" class="gp-x" data-gm="country" aria-label="' + esc(L(c)) + '">×</button></div>' +
      '<div class="gp-n">' + esc(tr("nm_unis")) + ': <b>' + cl.items.length + '</b></div>' +
      '<ul class="gp-l">' + cl.items.map(function (q) {
        var av = lgAvatar(q.c, q.en);
        var ico = av ? '<img class="gp-logo" src="' + esc(av.image) + '" alt="" width="20" height="20" decoding="async">' : '';
        return '<li><button type="button" class="lgPick" data-lg="' + esc(q.en) + '">' + ico + '<span>' + esc(memName(q, lang)) + ' ↗</span></button></li>';
      }).join("") + '</ul>' +
      '<button type="button" class="gp-all" data-gm="country">← ' + esc(L(c)) + '</button> <button type="button" class="gp-all" data-gm="reset">' + esc(tr("nm_all")) + '</button>';
  }
  return '<div class="gp-h">' + flag(c.flag || c.c) + '<b>' + esc(L(c)) + '</b><button type="button" class="gp-x" data-gm="reset" aria-label="' + esc(tr("nm_all")) + '">×</button></div>' +
    '<div class="gp-n">' + esc(tr("nm_lgs")) + ': <b>' + c.cities.length + '</b></div>' +
    '<ul class="gp-l' + (c.cities.length > 8 ? ' cols' : '') + '">' + c.cities.map(function (x, xi) {
      var av = lgAvatar(c.c, x[1]);
      var ico = av
        ? '<img class="gp-logo" src="' + esc(av.image) + '" alt="" width="22" height="22" decoding="async">'
        : '<i>' + (netNum(nm.sel) ? xi + 1 : "") + '</i>';
      return '<li class="gp-li" role="button" tabindex="0" data-lg="' + esc(x[1]) + '" data-pt="' + x[2] + ',' + x[3] + '">' + ico + esc(L({ ru: x[0], en: x[1] })) + '</li>';
    }).join("") + '</ul>' +
    '<button type="button" class="gp-all" data-gm="reset">' + esc(tr("nm_all")) + '</button>';
}
function netClusters() {
  var out = [];
  netPoints().forEach(function (q) {
    var hit = null;
    out.forEach(function (c) { if (!hit && c.c === q.c && Math.abs(c.lat - q.lat) < 0.2 && Math.abs(c.lng - q.lng) < 0.2) hit = c; });
    if (hit) { hit.items.push(q); hit.lat = hit.items.reduce(function (s, x) { return s + x.lat; }, 0) / hit.items.length; hit.lng = hit.items.reduce(function (s, x) { return s + x.lng; }, 0) / hit.items.length; }
    else out.push({ c: q.c, lat: q.lat, lng: q.lng, items: [q], spb: false });
  });
  out.forEach(function (c) { c.spb = c.items.some(function (x) { return x.spb; }); });
  return out;
}
function clName(c, lang) { var n = lang === "ru" ? c.items[0].ru.replace(/\s*\(.*$/, "") : c.items[0].en.replace(/-.*$/, ""); return n; }
function memName(q, lang) { var m = lang === "ru" ? q.ru.match(/\((.*)\)/) : q.en.match(/-(.*)$/); return m ? m[1] : (lang === "ru" ? q.ru : q.en); }
function clusterBounds(c) {
  var b = [1e9, 1e9, -1e9, -1e9];
  c.items.forEach(function (q) { b[0] = Math.min(b[0], q.lng); b[1] = Math.min(b[1], q.lat); b[2] = Math.max(b[2], q.lng); b[3] = Math.max(b[3], q.lat); });
  var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = Math.max(b[2] - b[0], 0.34), h = Math.max(b[3] - b[1], 0.18);
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
function scrollToNet(cb, early) {
  var el = $("#net-map"); if (!el) { if (cb) cb(); return; }
  function pos() { var hh = ($(".top") || { offsetHeight: 60 }).offsetHeight + 8, r = el.getBoundingClientRect(), room = window.innerHeight - hh, off = r.height < room ? (room - r.height) / 2 : 0; return Math.max(0, r.top + window.scrollY - hh - off); }
  /* свой плавный скролл: цель пересчитывается каждый кадр, поэтому перестройка страницы его не обрывает */
  var y0 = window.scrollY, t0 = performance.now(), DUR = REDUCED ? 0 : 650, fired = false;
  function done() { if (!fired) { fired = true; if (cb) cb(); } }
  if (Math.abs(pos() - y0) < 6) { done(); return; }
  (function step(t) {
    var p = DUR ? Math.min(1, (t - t0) / DUR) : 1; if (early && p >= early) done();
    var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    window.scrollTo({ top: y0 + (pos() - y0) * e, behavior: "instant" });
    if (p < 1) requestAnimationFrame(step);
    else { done(); } if (p >= 1) [120, 500].forEach(function (ms) { setTimeout(function () { window.scrollTo({ top: pos(), behavior: "instant" }); }, ms); });
  })(t0);
}
function netSelect(code, cl) {
  var nm = netMap; if (!nm) return;
  nm.sel = code || null; nm.cl = (cl === undefined || cl === null || cl === "") ? null : +cl;
  var m = nm.m;
  [].forEach.call(m.svg.querySelectorAll(".gc.on"), function (p) { p.classList.toggle("sel", p.getAttribute("data-c") === nm.sel); });
  [].forEach.call(m.svg.querySelectorAll(".gd"), function (g) { g.classList.toggle("sel", g.getAttribute("data-c") === nm.sel); });
  m.svg.classList.toggle("has-sel", !!nm.sel);
  $(".gm-panel", nm.box).innerHTML = netPanel();
  nm.bounds = nm.cl !== null ? clusterBounds(nm.clusters[nm.cl]) : nm.sel ? countryBox(nm.sel) : NET_BOUNDS;
  m.fit(nm.bounds, nm.cl !== null ? 0.12 : netPad(), true);
}
function netLand(w) {
  var nm = netMap, m = nm.m, on = [], off = [];
  nm.fb = nm.fb || {};
  if (w) {
    w.forEach(function (f) {
      var c = featCode(f);
      if (c && f.b) { var o = nm.fb[c]; nm.fb[c] = o ? [Math.min(o[0], f.b[0]), Math.min(o[1], f.b[1]), Math.max(o[2], f.b[2]), Math.max(o[3], f.b[3])] : f.b.slice(); }
      if (c) on.push('<path class="gc on" data-c="' + c + '" d="' + f.d + '"/>'); else off.push('<path class="gc" d="' + f.d + '"/>');
    });
  } else {
    /* запасной вариант без интернета: «пузыри» стран */
    S.network.forEach(function (c) {
      var p = netPoints(c.c), la = 0, lo = 0; p.forEach(function (q) { la += q.lat; lo += q.lng; }); la /= p.length; lo /= p.length;
      on.push('<circle class="gc on" data-c="' + c.c + '" cx="' + m.X(lo).toFixed(2) + '" cy="' + m.Y(la).toFixed(2) + '" r="' + (5 + 2.2 * Math.sqrt(p.length)).toFixed(1) + '"/>');
    });
  }
  m.land.innerHTML = off.join("") + on.join("");
  var ld = $(".gm-load", nm.box); if (ld) ld.hidden = true;
  if (pendingMapCountry) {
    var _pmc = pendingMapCountry;
    pendingMapCountry = null;
    setTimeout(function () { if (netMap === nm) netSelect(_pmc); }, 40);
  }
}
function initNetMap() {
  destroyNet();
  var box = $("#net-map");
  if (!box || !window.GeoMap) return;
  box.innerHTML = '<div class="gm-host"></div><div class="gm-tip" hidden></div><div class="gm-panel"></div><div class="gm-load">' + esc(tr("nm_load")) + '</div>';
  var m = GeoMap.mount($(".gm-host", box), { label: tr("nm_h"), reduced: REDUCED });
  var nm = netMap = { m: m, box: box, sel: null, cl: null, bounds: NET_BOUNDS, clusters: netClusters() };
  nm.rs = function () { m.fit(nm.bounds, nm.cl !== null ? 0.12 : netPad(), false); };
  window.addEventListener("resize", nm.rs);
  m.fit(NET_BOUNDS, 0.02, false);
  var patIds = {}, patHtml = "", patSeq = 0;
  function getPatId(imgUrl) {
    if (!patIds[imgUrl]) {
      var pid = "lg-pat-" + (patSeq++);
      patIds[imgUrl] = pid;
      patHtml += '<pattern id="' + pid + '" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width="1" height="1">' +
        '<rect width="1" height="1" fill="#ffffff"/>' +
        '<image href="' + esc(imgUrl) + '" x="0" y="0" width="1" height="1" preserveAspectRatio="xMidYMid slice"/>' +
      '</pattern>';
    }
    return patIds[imgUrl];
  }
  var h = "";
  nm.clusters.forEach(function (c, i) {
    var x = m.X(c.lng).toFixed(2), y = m.Y(c.lat).toFixed(2), multi = c.items.length > 1, a = ' data-c="' + c.c + '" data-k="' + i + '"';
    if (multi) {
      var clAv = null;
      c.items.forEach(function (it) { if (!clAv) clAv = lgAvatar(c.c, it.en); });
      var clPid = clAv ? getPatId(clAv.image) : "";
      h += '<g class="gd cl' + (c.spb ? " spb" : "") + '"' + a + ' data-i="' + i + '"' + (clPid ? ' data-logo="' + clPid + '"' : '') + '>' +
        '<circle class="gring" cx="' + x + '" cy="' + y + '"/>' +
        '<circle class="gdot" cx="' + x + '" cy="' + y + '"/>' +
        (clPid ? '<circle class="glogo-bg" cx="' + x + '" cy="' + y + '" style="display:none"/><circle class="glogo" cx="' + x + '" cy="' + y + '" fill="url(#' + clPid + ')" style="display:none"><title>' + esc(clName(c, lang)) + '</title></circle>' : '') +
        '</g>' +
        '<text class="gl" data-lc="cl" data-i="' + i + '"' + a + ' x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(clName(c, lang)) + '</text>';
    }
    c.items.forEach(function (q, j) {
      var qx = m.X(q.lng).toFixed(2), qy = m.Y(q.lat).toFixed(2);
      var qAv = lgAvatar(q.c, q.en);
      var qPid = qAv ? getPatId(qAv.image) : "";
      h += '<g class="gd' + (q.spb ? " spb" : "") + (multi ? " mem" : "") + '"' + a + ' data-i="' + i + '" data-j="' + j + '"' + (qPid ? ' data-logo="' + qPid + '"' : '') + '>' +
        (q.spb ? '<circle class="pulse" cx="' + qx + '" cy="' + qy + '"/>' : "") +
        '<circle class="gdot" cx="' + qx + '" cy="' + qy + '"><title>' + esc(L(q)) + '</title></circle>' +
        (qPid ? '<circle class="glogo-bg" cx="' + qx + '" cy="' + qy + '" style="display:none"/><circle class="glogo" cx="' + qx + '" cy="' + qy + '" fill="url(#' + qPid + ')" style="display:none"><title>' + esc(L(q)) + '</title></circle>' : '') +
        '<text class="gn" x="' + qx + '" y="' + qy + '" text-anchor="middle">' + q.n + '</text></g>' +
        '<text class="gl' + (q.spb ? " spb" : "") + '" data-lc="' + (multi ? "mem" : "one") + '" data-j="' + j + '" data-i="' + i + '"' + a + ' x="' + qx + '" y="' + qy + '" text-anchor="middle">' + esc(multi ? memName(q, lang) : L(q)) + '</text>';
    });
  });
  if (patHtml) {
    var defsEl = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defsEl.innerHTML = patHtml;
    m.svg.insertBefore(defsEl, m.svg.firstChild);
  }
  m.over.innerHTML = h;
  nm.leadG = document.createElementNS("http://www.w3.org/2000/svg", "g"); nm.leadG.setAttribute("class", "gm-lead"); m.svg.insertBefore(nm.leadG, m.over);
  /* настоящая карта города: тайлы Esri / OpenStreetMap в той же проекции Меркатора */
  var tileG = document.createElementNS("http://www.w3.org/2000/svg", "g"); tileG.setAttribute("class", "gm-tiles"); m.svg.insertBefore(tileG, m.over);
  var attr = document.createElement("div"); attr.className = "gm-attr"; attr.hidden = true; attr.innerHTML = 'Tiles © Esri — Source: Esri, HERE, Garmin, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'; box.appendChild(attr);
  var ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  var TILE_STYLES = { sat: ["World_Imagery", "Reference/World_Boundaries_and_Places"], map: ["World_Street_Map"], topo: ["World_Topo_Map"] };
  try { nm.style = localStorage.getItem("lg-mapstyle") || "sat"; } catch (e) { nm.style = "sat"; }
  if (!TILE_STYLES[nm.style]) nm.style = "sat";
  var sw = document.createElement("div"); sw.className = "gm-sw"; sw.hidden = true;
  sw.innerHTML = [["sat", lang === "ru" ? "Спутник" : "Satellite"], ["map", lang === "ru" ? "Карта" : "Map"], ["topo", lang === "ru" ? "Рельеф" : "Terrain"]].map(function (s) { return '<button type="button" data-s="' + s[0] + '"' + (s[0] === nm.style ? ' class="on"' : "") + '>' + s[1] + '</button>'; }).join("");
  sw.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    nm.style = b.dataset.s; try { localStorage.setItem("lg-mapstyle", nm.style); } catch (er) {}
    [].forEach.call(sw.querySelectorAll("button"), function (x) { x.classList.toggle("on", x === b); });
    tilesUpdate();
  });
  box.appendChild(sw);
  var tiles = { z: -1, els: {}, timer: 0 };
  function tilesUpdate() {
    var vb = m.vb, on = nm.cl !== null && vb.w < 14;
    attr.hidden = !on; sw.hidden = !on;
    if (!on) { tileG.innerHTML = ""; tiles.els = {}; tiles.z = -1; return; }
    var k = m.k, z = Math.max(8, Math.min(18, Math.floor(Math.log(1000 / (k * 256)) / Math.LN2) + 1)), n = Math.pow(2, z), ts = 1000 / n;
    var x0 = Math.floor(vb.x / ts), x1 = Math.floor((vb.x + vb.w) / ts), y0 = Math.floor(vb.y / ts), y1 = Math.floor((vb.y + vb.h) / ts);
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 60) return;
    var want = {}, old = tiles.els, fresh = {}, ST = TILE_STYLES[nm.style] || TILE_STYLES.sat;
    if (tiles.style !== nm.style) { tileG.innerHTML = ""; old = {}; tiles.style = nm.style; }
    ST.forEach(function (layer, li) {
      for (var X = x0; X <= x1; X++) for (var Y = y0; Y <= y1; Y++) {
        if (Y < 0 || Y >= n) continue;
        var key = li + ":" + z + "/" + X + "/" + Y; want[key] = 1;
        if (old[key]) { fresh[key] = old[key]; continue; }
        var im = document.createElementNS("http://www.w3.org/2000/svg", "image");
        im.setAttribute("x", (X * ts).toFixed(4)); im.setAttribute("y", (Y * ts).toFixed(4));
        im.setAttribute("width", (ts * 1.004).toFixed(4)); im.setAttribute("height", (ts * 1.004).toFixed(4)); im.setAttribute("preserveAspectRatio", "none");
        im.setAttribute("class", "tile");
        var tx = ((X % n) + n) % n, tail = z + "/" + Y + "/" + tx;
        im.setAttribute("href", ESRI + layer + "/MapServer/tile/" + tail);
        im.setAttribute("data-tail", tail); im.setAttribute("data-li", li);
        im.addEventListener("error", function () {
          var f = +this.getAttribute("data-fb") || 0, t = this.getAttribute("data-tail"); this.setAttribute("data-fb", f + 1);
          if (this.getAttribute("data-li") !== "0") { this.remove(); return; }
          if (f === 0) this.setAttribute("href", ESRI + "World_Street_Map/MapServer/tile/" + t);
          else if (f === 1) { var p = t.split("/"); this.setAttribute("href", "https://tile.openstreetmap.org/" + p[0] + "/" + p[2] + "/" + p[1] + ".png"); }
        });
        im.addEventListener("load", function () { this.classList.add("ok"); });
        tileG.appendChild(im); fresh[key] = im;
      }
    });
    /* старые тайлы другого масштаба убираем чуть позже, чтобы не было мигания */
    Object.keys(old).forEach(function (kk) { if (!want[kk]) { var e = old[kk]; setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 500); } });
    tiles.els = fresh; tiles.z = z;
  }
  nm.tilesSoon = function () { clearTimeout(tiles.timer); tiles.timer = setTimeout(tilesUpdate, 140); };
  var G = [].slice.call(m.over.querySelectorAll(".gd")), T = [].slice.call(m.over.querySelectorAll(".gl"));
  /* минимальное расстояние между участниками города (в единицах карты) */
  var minD = nm.clusters.map(function (c) {
    var d = 1e9; c.items.forEach(function (a, i) { c.items.forEach(function (b, j) { if (j > i) d = Math.min(d, Math.hypot(m.X(a.lng) - m.X(b.lng), m.Y(a.lat) - m.Y(b.lat))); }); }); return d;
  });
  nm.exp = [];
  nm.layout = function (k) {
    var vb = m.vb;
    var numbered = netNum(nm.sel), cityOn = nm.cl !== null && vb.w < 14;
    m.svg.classList.toggle("city-on", cityOn); m.svg.classList.toggle("num-on", numbered);
    nm.exp = nm.clusters.map(function (c, i) { return c.items.length > 1 && minD[i] / k >= 22; });
    G.forEach(function (g) {
      var i = +g.getAttribute("data-i"), cl = g.classList.contains("cl"), mem = g.classList.contains("mem");
      g.style.display = (cl && nm.exp[i]) || (mem && !nm.exp[i]) ? "none" : "";
      var d = g.querySelector(".gdot"), spb = g.classList.contains("spb");
      var isNum = numbered && g.getAttribute("data-c") === nm.sel, gn = g.querySelector(".gn");
      var isSelCountry = !!(nm.sel && g.getAttribute("data-c") === nm.sel);
      var hasLogo = isSelCountry && !!g.getAttribute("data-logo");
      g.classList.toggle("show-logo", hasLogo);
      var lbg = g.querySelector(".glogo-bg"), limg = g.querySelector(".glogo");
      var dotR = cl ? 6 : isNum ? 10.5 : cityOn && mem ? 9 : spb ? 7 : 5.5;
      var logoR = cityOn && mem ? 18 : isNum ? 13 : 16;
      d.setAttribute("r", (dotR * k).toFixed(3));
      d.style.strokeWidth = ((cityOn && mem ? 3 : 1.8) * k).toFixed(3);
      d.style.display = hasLogo ? "none" : "";
      if (lbg && limg) {
        lbg.style.display = hasLogo ? "" : "none";
        limg.style.display = hasLogo ? "" : "none";
        if (hasLogo) {
          lbg.setAttribute("r", ((logoR + 1.8) * k).toFixed(3));
          lbg.style.strokeWidth = (2.2 * k).toFixed(3);
          limg.setAttribute("r", (logoR * k).toFixed(3));
        }
      }
      if (gn) { gn.style.display = isNum && !hasLogo ? "block" : "none"; if (isNum && !hasLogo) { gn.style.fontSize = (11.5 * k).toFixed(3) + "px"; gn.setAttribute("dy", (4 * k).toFixed(3)); } }
      var rg = g.querySelector(".gring"); if (rg) { rg.setAttribute("r", ((hasLogo ? logoR + 5.5 : 11) * k).toFixed(3)); rg.style.strokeWidth = (2.4 * k).toFixed(3); }
      var p = g.querySelector(".pulse"); if (p) p.setAttribute("r", ((hasLogo ? logoR + 3 : 7) * k).toFixed(3));
      g._sr = hasLogo ? (logoR + 2) : dotR;
    });
  };
  /* подписи расставляются один раз, когда карта остановилась, и дальше стоят на месте */
  nm.hideLabels = function () { T.forEach(function (t) { t.style.display = "none"; }); nm.leadG.innerHTML = ""; };
  nm.place = function () {
    var k = m.k, vb = m.vb, W = m.svg.clientWidth, H = m.svg.clientHeight;
    nm.layout(k);
    function sxy(x, y) { return [(x - vb.x) / k, (y - vb.y) / k]; }
    function uxy(x, y) { return [vb.x + x * k, vb.y + y * k]; }
    var placed = [], arrows = [];
    var pn = $(".gm-panel", box);
    if (pn) { var pr = pn.getBoundingClientRect(), br = box.getBoundingClientRect(); placed.push([pr.left - br.left - 4, pr.top - br.top - 4, pr.right - br.left + 4, pr.bottom - br.top + 4]); }
    var pos = {};
    G.forEach(function (g) {
      if (g.style.display === "none") return;
      var d = g.querySelector(".gdot"), q = sxy(+d.getAttribute("cx"), +d.getAttribute("cy")), r = (g._sr || (+d.getAttribute("r") / k)) + 4;
      placed.push([q[0] - r, q[1] - r, q[0] + r, q[1] + r]);
    });
    T.forEach(function (t) { t.style.display = "none"; });
    var cand = T.filter(function (t) {
      var i = +t.getAttribute("data-i"), kind = t.getAttribute("data-lc"), c = t.getAttribute("data-c");
      var ok = kind === "cl" ? !nm.exp[i] : kind === "mem" ? nm.exp[i] : nm.clusters[i].items.length === 1;
      var want = nm.sel ? c === nm.sel : t.classList.contains("spb") || (kind === "cl" && nm.clusters[i].spb);
      return ok && want;
    });
    /* центр группы точек: подписи стараются уйти от него наружу */
    var cx = 0, cy = 0; cand.forEach(function (t) { var q = sxy(+t.getAttribute("x"), +t.getAttribute("y")); cx += q[0]; cy += q[1]; });
    cx /= Math.max(cand.length, 1); cy /= Math.max(cand.length, 1);
    cand.forEach(function (t) { var q = sxy(+t.getAttribute("x"), +t.getAttribute("y")); t._d = Math.hypot(q[0] - cx, q[1] - cy) + (t.classList.contains("spb") ? 1e6 : 0); });
    cand.sort(function (a, b) { return b._d - a._d; });
    if (netNum(nm.sel)) { nm.leadG.innerHTML = ""; return; }
    var crowded = false;
    cand.forEach(function (t) {
      t.style.display = "block"; t.style.fontSize = (12.5 * k).toFixed(3) + "px"; t.style.strokeWidth = (3.6 * k).toFixed(3) + "px";
      var w = 10 + t.getBBox().width / k, hh = 17, q = sxy(+t.getAttribute("x"), +t.getAttribute("y")), done = false;
      function free(box2) {
        if (box2[0] < 3 || box2[2] > W - 3 || box2[1] < 3 || box2[3] > H - 3) return false;
        return !placed.some(function (p) { return !(box2[2] < p[0] || box2[0] > p[2] || box2[3] < p[1] || box2[1] > p[3]); });
      }
      if (!crowded) {
        var ti = t.getAttribute("data-i"), tj = t.getAttribute("data-j"), tk = t.getAttribute("data-lc");
        var mg = G.filter(function (g) { return g.getAttribute("data-i") === ti && (tk === "cl" ? g.classList.contains("cl") : g.getAttribute("data-j") === tj); })[0];
        var off = Math.max(11, (mg && mg._sr ? mg._sr : 8) + 6);
        [["middle", 0, -off], ["middle", 0, off + hh], ["start", off, 0], ["end", -off, 0]].forEach(function (o) {
          if (done) return;
          var x0 = o[0] === "middle" ? q[0] - w / 2 : o[0] === "start" ? q[0] + o[1] : q[0] + o[1] - w;
          var yb = o[0] === "middle" ? q[1] + o[2] : q[1] + hh / 2 - 3;
          var bx = [x0, yb - hh, x0 + w, yb + 3];
          if (!free(bx)) return;
          placed.push(bx); done = true;
          t.setAttribute("text-anchor", o[0]); t.setAttribute("dx", ((o[0] === "middle" ? 0 : o[1]) * k).toFixed(3)); t.setAttribute("dy", ((o[0] === "middle" ? o[2] - 3 : 4) * k).toFixed(3));
        });
      }
      /* густо или не нашлось места рядом: подпись отодвигается наружу, к точке тянется стрелка */
      if (!done) {
        var base = Math.atan2(q[1] - cy, q[0] - cx);
        [34, 54, 78, 106, 140].forEach(function (R) {
          for (var s = 0; s < 24 && !done; s++) {
            var ang = base + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * (Math.PI / 12);
            var lx = q[0] + Math.cos(ang) * R * 1.35, ly = q[1] + Math.sin(ang) * R * 0.85;
            var bx = [lx - w / 2, ly - hh / 2, lx + w / 2, ly + hh / 2];
            if (!free(bx)) continue;
            placed.push(bx); done = true;
            t.setAttribute("text-anchor", "middle"); t.setAttribute("dx", ((lx - q[0]) * k).toFixed(3)); t.setAttribute("dy", ((ly - q[1] + 4.5) * k).toFixed(3));
            /* стрелка от подписи к точке */
            var vx = q[0] - lx, vy = q[1] - ly, L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L;
            var ex = Math.abs(ux) > 1e-6 ? (w / 2) / Math.abs(ux) : 1e9, ey = Math.abs(uy) > 1e-6 ? (hh / 2) / Math.abs(uy) : 1e9, cut = Math.min(ex, ey) + 2;
            var sx = lx + ux * cut, sy = ly + uy * cut, tx = q[0] - ux * 8, ty = q[1] - uy * 8;
            var p1 = uxy(sx, sy), p2 = uxy(tx, ty), hx = -uy, hy = ux;
            var a1 = uxy(tx - ux * 6 + hx * 3.5, ty - uy * 6 + hy * 3.5), a2 = uxy(tx - ux * 6 - hx * 3.5, ty - uy * 6 - hy * 3.5);
            arrows.push('<path d="M' + p1[0].toFixed(3) + " " + p1[1].toFixed(3) + "L" + p2[0].toFixed(3) + " " + p2[1].toFixed(3) + '"/><path class="ah" d="M' + p2[0].toFixed(3) + " " + p2[1].toFixed(3) + "L" + a1[0].toFixed(3) + " " + a1[1].toFixed(3) + "L" + a2[0].toFixed(3) + " " + a2[1].toFixed(3) + 'Z"/>');
            /* линия занимает место, чтобы другие подписи на неё не легли */
            placed.push([Math.min(sx, tx) - 2, Math.min(sy, ty) - 2, Math.max(sx, tx) + 2, Math.max(sy, ty) + 2]);
          }
        });
      }
      if (!done) t.style.display = "none";
    });
    nm.leadG.innerHTML = arrows.join("");
  };
  m.onview(function (k, vb) { nm.layout(k); nm.tilesSoon(); });
  m.onstart(nm.hideLabels);
  m.onsettle(function () { nm.place(); });
  m.fit(NET_BOUNDS, 0.02, false);
  $(".gm-panel", box).innerHTML = netPanel();
  var tip = $(".gm-tip", box);
  box.addEventListener("keydown",function(e){if(e.target.matches(".gp-li")&&["Enter"," "].includes(e.key)){e.preventDefault();e.target.click()}});
  box.addEventListener("click", function (e) {
    const target=e.target.closest("[data-lg]");
    if(target){const q=netPoints().find(q=>q.en===target.dataset.lg);if(q&&q.c===nm.sel)showLG(q);return}
    if (e.target.closest("[data-gm=reset]")) { netSelect(null); return; }
    if (e.target.closest("[data-gm=country]")) { netSelect(nm.sel); return; }
    var li = e.target.closest("[data-pt]");
    if (li) { var pp = li.getAttribute("data-pt").split(","), la = +pp[0], lo = +pp[1]; nm.cl = null; nm.bounds = [lo - 0.9, la - 0.5, lo + 0.9, la + 0.5]; m.fit(nm.bounds, netPad(), true); return; }
    var c = e.target.closest("[data-c]");
    if (c) {
      var k = c.getAttribute("data-k"), cc = c.getAttribute("data-c");
      if(cc!==nm.sel)netSelect(cc);
      else if(k!==null && c.hasAttribute("data-j"))showLG(nm.clusters[+k].items[+c.dataset.j]);
      else if(k!==null)netSelect(cc,k);
      else netSelect(cc);
      return;
    }
    if (e.target.closest("svg") && nm.sel) netSelect(null);
  });
  box.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest("[data-c]");
    if (!c || e.target.closest(".gm-panel")) { tip.hidden = true; return; }
    var cc = netCountry(c.getAttribute("data-c")); if (!cc) { tip.hidden = true; return; }
    var k = c.getAttribute("data-k"), txt = '<b>' + esc(L(cc)) + '</b> · ' + cc.cities.length;
    if (k !== null && c.classList.contains("gd")) { var cl = nm.clusters[+k]; txt = cl.items.length > 1 ? '<b>' + esc(clName(cl, lang)) + '</b> · ' + cl.items.length : '<b>' + esc(L(cl.items[0])) + '</b>'; }
    var r = box.getBoundingClientRect();
    tip.innerHTML = txt; tip.hidden = false;
    tip.style.left = Math.min(e.clientX - r.left + 14, r.width - 170) + "px"; tip.style.top = (e.clientY - r.top + 14) + "px";
  });
  box.addEventListener("mouseleave", function () { tip.hidden = true; });
  GeoMap.load(WORLD_REGION).then(function (w) { if (netMap === nm) { netLand(w); if (nm.sel) netSelect(nm.sel, nm.cl); } }, function () { if (netMap === nm) netLand(null); });
}

var TAGS_ORDER = ["academic", "personal", "cultural", "exchange", "alumni", "central", "regional", "other"];
/* The original home keeps the original data and markup. */
var baseSite = S, portalFeed = window.EVENT_FEED, portalSite, feedPending, feedChecked = 0;
var localSite = Object.create(baseSite);
localSite.schedule = window.GroupArchive.merge(baseSite.schedule).map(event=>{
 if(event.desc)return event;
 const title=event.title?.en||event.title?.ru||"";
 if(/^(Winter |Summer )?College$/i.test(title))return {...event,desc:{ru:"Выезд группы за город на несколько дней. В программе знакомство с участниками, тренинги по работе в команде и написанию мотивационных писем.",en:"A group retreat with team activities and training on teamwork and motivation letters."}};
 if(title==="General Assembly")return {...event,desc:{ru:"Общее собрание петербургской группы. Участники обсуждают работу правления, задают вопросы и голосуют.",en:"The local group’s general meeting, with a discussion of the board’s work, questions and voting."}};
 return event;
});
function usePortal() {
  if (!portalSite) {
    portalSite = Object.create(baseSite);
    Object.assign(portalSite, window.Portal.build(baseSite, portalFeed, todayISO()));
  }
  S = portalSite;
}
function portalPage(page) { return ["home","travel","peak","profile"].indexOf(page) !== -1; }
function updatePortal() {
  if (!/^https?:$/.test(location.protocol) || !window.AbortSignal || !AbortSignal.timeout || feedPending || Date.now()-feedChecked < 900000) return;
  feedChecked = Date.now();
  feedPending = fetch("/.netlify/functions/events",{signal:AbortSignal.timeout(8500)})
    .then(function(r){ if (!r.ok) throw Error(); return r.json(); })
    .then(function(feed) {
      if (!feed || !Array.isArray(feed.events) || !feed.events.length || !(Date.parse(feed.updated)>=Date.parse(portalFeed.updated))) return;
      var same = JSON.stringify(feed.events) === JSON.stringify(portalFeed.events);
      if (!same) window.Portal.build(baseSite,feed,todayISO());
      portalFeed = feed;
      portalSite = null;
      if (!portalPage(route().page)) return;
      if (!same && !$(".ask[open]") && !$("#dlg").open && !$("#vsd").open) render(false);
      else {
        var dateNode=$("#portal-date");
        if(dateNode) dateNode.textContent=feedDate();
      }
    }).catch(function(){ feedChecked=Date.now()-840000; })
    .finally(function(){ feedPending=null; });
}
function feedDate() { return new Date(portalFeed.updated).toLocaleDateString(locale(),{day:"numeric",month:"long",year:"numeric"}); }
function stillOpen(e) {
  var day=todayISO();
  return !!e.deadline && day<=e.deadline && (!e.opens||e.opens<=day);
}
function application(e) {
  if(!e.deadline) return "";
  if(e.opens && e.opens>todayISO()) return L({ru:"С "+fmtDay(e.opens,true),en:"From "+fmtDay(e.opens,true)});
  if(e.deadline<todayISO()) return L({ru:"Приём завершён",en:"Closed"});
  return L({ru:"До "+fmtDay(e.deadline,true),en:"Until "+fmtDay(e.deadline,true)});
}
function byPeriod(e) {
  if(!e.dates || !e.dates.start) return "plans";
  if((e.dates.end || e.dates.start)<todayISO())return "past";
  return "all";
}

var evTag = "all";
var nerpaFilter = null;
var activeModalEvId = null, activeModalKind = null, pendingMapCountry = null;
function emitContext() {
  window.dispatchEvent(new CustomEvent("estiem:context"));
}
function matchNerpaFilter(e, nf) {
  if (!nf) return true;
  var c = e.city ? S.cities[e.city] : null;
  if (nf.visaFree) {
    var v = c && S.visa && S.visa.countries && S.visa.countries[c.country.en];
    if (!v || v.type !== "free") return false;
  }
  if (nf.maxRub > 0) {
    var est = estimate(e);
    if (!est || !Number.isFinite(est.total) || est.total > nf.maxRub) return false;
  }
  if (nf.season) {
    var s = evStart(e);
    if (!s || s.length < 7) return false;
    var mm = s.slice(5, 7);
    var seasons = { winter: ["12", "01", "02"], spring: ["03", "04", "05"], summer: ["06", "07", "08"], autumn: ["09", "10", "11"] };
    if (seasons[nf.season]) {
      if (seasons[nf.season].indexOf(mm) < 0) return false;
    } else if (/^\d{2}$/.test(nf.season) && mm !== nf.season) {
      return false;
    }
  }
  if (nf.query) {
    var q = nf.query.toLowerCase();
    var hay = [
      L(e.title), e.title && e.title.ru, e.title && e.title.en,
      L(e.desc), e.tag || "", e.org || "",
      c ? (L(c.name) + " " + c.name.en + " " + L(c.country) + " " + c.country.en) : ""
    ].join(" ").toLowerCase();
    var stem = q.length >= 5 ? q.slice(0, 5) : q;
    if (hay.indexOf(q) < 0 && hay.indexOf(stem) < 0) return false;
  }
  return true;
}
function evStart(e) { return (e.dates && e.dates.start) || ""; }
function sortedEvents() {
  return S.events.filter(function(e){ return byPeriod(e) === (evTag === "past" || evTag === "plans" ? evTag : "all"); }).sort(function (a, b) {
    if(byPeriod(a)==="all"&&stillOpen(a)!==stillOpen(b))return stillOpen(a)?-1:1;
    var x = evStart(a), y = evStart(b);
    if (x && y) return x < y ? -1 : x > y ? 1 : 0;
    return x ? -1 : y ? 1 : 0;
  });
}
function evDatesText(ev) {
  if (ev.dates && ev.dates.start) return (ev.dates.end && ev.dates.end !== ev.dates.start) ? fmtRange(ev.dates.start, ev.dates.end) : fmtDay(ev.dates.start, true);
  return L(ev.datesText) || tr("i_when");
}
function tagChip(ev) {
  return ev.tag ? '<span class="tag t-' + esc(ev.tag) + '">' + esc(tr("tag_" + ev.tag)) + '</span>' : "";
}
function visaRow(city) {
  if (!city) return "";
  if (city.visaFree) return '<div class="visa-row"><span><b>' + esc(tr("visa_h")) + '.</b> ' + esc(tr("visa_free")) + '</span></div>';
  if (!city.visa) return "";
  var n = city.visa.stars || 0;
  return '<div class="visa-row"><span><b>' + esc(tr("visa_h")) + '.</b> <span class="stars" title="' + n + ' / 5" aria-label="' + n + ' ' + esc(tr("visa_of")) + '">' +
    "★★★★★".slice(0, n) + '<i>' + "★★★★★".slice(0, 5 - n) + '</i></span> ' + n + '/5. ' + esc(L(city.visa)) + '</span></div>';
}
function findLgSticker(ev, city) {
  if (!city) return null;
  var cc = city.flag || "";
  var org = (ev && ev.org ? ev.org.replace(/^LG\s+/i, "").trim() : "");
  if (org && clubAvatars[cc + "-" + org]) return clubAvatars[cc + "-" + org];
  var cn = city.name && city.name.en ? city.name.en : "";
  if (cn && clubAvatars[cc + "-" + cn]) return clubAvatars[cc + "-" + cn];
  var target = lgKey(org || cn);
  if (!target) return null;
  var ks = Object.keys(clubAvatars);
  for (var i = 0; i < ks.length; i++) {
    if (ks[i].indexOf(cc + "-") === 0 && lgKey(ks[i].slice(cc.length + 1)).indexOf(target) === 0) return clubAvatars[ks[i]];
  }
  return null;
}
function visaBadge(city) {
  if (!city) return "";
  if (city.visaFree) return '<span class="vb vb-free">' + esc(bi("Без визы", "Visa-free")) + '</span>';
  var stars = city.visa && city.visa.stars ? city.visa.stars : 0;
  if (!stars) return "";
  var cls = stars <= 2 ? "vb-mid" : "vb-hard";
  return '<span class="vb ' + cls + '" title="' + esc(bi("Сложность визы", "Visa difficulty")) + ' ' + stars + '/5">' + esc(bi("Виза", "Visa")) + ' ' + "★".repeat(Math.min(stars, 5)) + '</span>';
}
function eventCard(ev) {
  var city = ev.city ? S.cities[ev.city] : null, online = !!ev.online, hasRoute = !!(city && S.cityRoutes[city.key]);
  var hasVisa = !!(city && S.visa && S.visa.countries[city.country.en]);
  var place = city
    ? flag(city.flag) + '<span>' + esc(L(city.name)) + ', ' + esc(L(city.country)) + '</span>'
    : ev.placeText ? '<span>🌍 ' + esc(L(ev.placeText)) + '</span>' : online ? '<span>🌐 ' + esc(tr("t_online")) + '</span>' : '<span>' + esc(tr("t_city_tbd")) + '</span>';
  var savedPhoto = window.EVENT_DETAILS[ev.portalId]?.photos?.[0];
  var coverSrc = savedPhoto || ev.cover || (city && city.photo) || ev.logo;
  var alterra = ev.portalId === 7100;
  var tint = (city && city.tint) || "#1b4234";
  var cover = coverSrc && typeof coverSrc === "string"
    ? ph(alterra ? (ev.logo || coverSrc) : coverSrc, L(ev.title), "", alterra ? "#105399" : tint, (!savedPhoto && !ev.cover && city ? ' data-wiki="' + esc(city.wiki || "") + '"' : ""))
    : '<div class="ph" style="--tint:' + tint + '"><span class="ph-label">' + esc(city ? L(city.name) : L(ev.title)) + '</span></div>';
  var past = byPeriod(ev) === "past";
  var chipKey = ev.status === "ok" ? "st_ok" : ev.status === "candidate" ? "st_candidate" : "st_tbd";
  var badge = esc(past ? tr("tag_past") : tr(chipKey));
  var dotCls = past ? "is-past" : ev.status === "ok" ? "is-ok" : ev.status === "candidate" ? "is-candidate" : "is-tbd";
  var fav = !!entry(ev).fav;
  var routeTxt = hasRoute && city
    ? '<span class="ev-route"><b>LED</b><i aria-hidden="true">→</i><b>' + esc(city.iata || "EU") + '</b></span>'
    : online
      ? '<span class="ev-route is-online"><b>ONLINE</b></span>'
      : '<span class="ev-route"><b>' + esc(ev.type || "ESTIEM") + '</b></span>';
  var visaPill = hasRoute && city ? visaBadge(city) : (online ? '<span class="vb vb-free">' + esc(bi("Из любой точки", "Anywhere")) + '</span>' : "");
  var radarPill = (window.ESTIEM_PROFILE && window.ESTIEM_PROFILE.visaBadgeForEvent) ? window.ESTIEM_PROFILE.visaBadgeForEvent(ev) : "";
  var applyTxt = ev.deadline ? application(ev) : (past ? bi("Закрыты", "Closed") : bi("Уточняется", "TBC"));
  var feeTxt = online ? bi("Бесплатно", "Free") : L(ev.feeText);
  var icCal = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  var icClock = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>';
  var icFee = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>';
  var icHeart = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  return '<article class="ev" data-event-card="' + esc(ev.id) + '">' +
    '<div class="ev-cover' + (alterra ? ' alterra-preview' : '') + '">' + cover +
      '<div class="ev-place">' + place + '</div>' +
    '</div>' +
    '<div class="ev-body">' +
      '<div class="ev-toprow">' + routeTxt +
        '<div class="ev-pills">' + visaPill + radarPill + tagChip(ev) + (online && ev.tag !== "online" ? '<span class="tag t-online">' + esc(tr("tag_online")) + '</span>' : "") + '</div>' +
      '</div>' +
      '<h3>' + esc(L(ev.title)) + '</h3>' +
      '<div class="ev-grid">' +
        '<div class="ev-cell"><span class="ev-clab">' + icCal + ' ' + esc(tr("t_dates")) + '</span><b class="ev-cval">' + esc(evDatesText(ev)) + '</b></div>' +
        '<div class="ev-cell"><span class="ev-clab">' + icClock + ' ' + esc(bi("Заявки", "Apply")) + '</span><b class="ev-cval' + (stillOpen(ev) ? ' is-open' : '') + '">' + esc(applyTxt) + '</b></div>' +
        '<div class="ev-cell"><span class="ev-clab">' + icFee + ' ' + esc(tr("t_fee")) + '</span><b class="ev-cval">' + esc(feeTxt) + '</b></div>' +
        '<div class="ev-cell"><span class="ev-clab"><i class="ev-sdot ' + dotCls + '" aria-hidden="true"></i> ' + esc(bi("Статус", "Status")) + '</span><b class="ev-cval">' + badge + '</b></div>' +
      '</div>' +
      '<div class="vprice">' +
        '<div class="ev-total"><small>' + esc(bi("ВСЯ ПОЕЗДКА", "TRIP TOTAL")) + '</small><strong>' + fareLabel(ev) + '</strong></div>' +
        '<button type="button" class="ev-fav" data-fav="' + esc(ev.id) + '" aria-pressed="' + fav + '" aria-label="' + esc(bi("В избранное", "Favourite")) + '">' + icHeart + '</button>' +
      '</div>' +
      '<div class="ev-actions">' +
        '<button class="btn line" type="button" data-info="' + esc(ev.id) + '">' + esc(tr("t_info")) + '</button>' +
        (hasVisa ? '<button class="btn line" type="button" data-visa="' + esc(ev.id) + '">' + esc(tr("vz_btn")) + '</button>' : "") +
        (hasRoute
          ? '<button class="btn pri" type="button" data-calc="' + esc(ev.id) + '">' + esc(tr("t_calc")) + ' <span aria-hidden="true">→</span></button>'
          : ev.portalId ? '<a class="btn pri" target="_blank" rel="noopener" href="' + esc(ev.link) + '">ESTIEM ↗</a>' : online ? '<span class="btn dis">' + esc(tr("t_online")) + '</span>' : '<span class="btn pri dis">' + esc(tr("t_calc_off")) + '</span>') +
      '</div>' +
    '</div></article>';
}


function bi(ru,en){return lang==="ru"?ru:en}

async function assess(v,id){
 const e=eventBy(id),amount=estimate(e);
 const featured=L(e.desc),extra=L(window.EVENT_DETAILS[e.portalId]?.note);
 const text=featured+" "+extra;
 const match=text.split(/(?<=[.!?])\s+/).filter(x=>relevance(v.interest,x)>0).sort((a,b)=>relevance(v.interest,b)-relevance(v.interest,a))[0];
 const ai=await askModel("fit",{interest:v.interest,title:L(e.title),programme:text.slice(0,3000)});
 const generated=typeof ai.analysis==="string"&&ai.analysis.trim();
 const local=match||bi("В описании нет явного совпадения с твоими интересами. Уточни программу у организаторов.","No clear match in the description. Check with the organisers.");
 const facts=[application(e),e.online?bi("Онлайн · бесплатно","Online · free"):amount?bi("Примерно ","About ")+rub(amount.total):bi("Нужно уточнить бюджет","Budget to be confirmed")];
 if(!e.online&&e.dates?.end&&e.dates.start)facts.push(bi("С дорогой: ","Including travel: ")+fmtRange(addDays(e.dates.start,-1),addDays(e.dates.end,1)));
 return '<small>'+(generated?bi("Разбор ИИ","AI analysis"):bi("По описанию, без ИИ","From the programme, without AI"))+'</small><p>'+esc(generated||local)+'</p><strong>'+esc(facts.filter(Boolean).join(" · "))+'</strong>';
}


function assistPanel(task,e){
 const trip=task==="travel", guide=task==="guide";
 const title=task==="fit"?bi("Подойдёт ли мне?","Is this for me?"):trip?bi("Подбери мне поездку","Find my trip"):guide?bi("Спроси у ESTIEM SPb","Ask ESTIEM SPb"):bi("Помоги с мотивацией","Help with my motivation");
 function field(name,label,placeholder,type){
   const attrs=type==='date'?' min="'+todayISO()+'"':type==='number'?' min="1" step="1"':'';
   return '<label>'+label+(type?'<input required name="'+name+'" type="'+type+'"'+attrs+' placeholder="'+placeholder+'">':'<textarea required maxlength="600" rows="2" name="'+name+'" placeholder="'+placeholder+'"></textarea>')+'</label>';
 }
 const fields=task==="fit"?field("interest",bi("Что хочешь получить от поездки?","Your goals"),bi("Попрактиковаться в переговорах","Practise negotiation")):trip?'<div class="ask-dates">'+field("budget",bi("Бюджет, ₽","Budget, ₽"),"60 000","number")+field("from",bi("Выезд с","Leave from"),"","date")+field("until",bi("Вернуться до","Back by"),"","date")+'</div>'+field("interest",bi("Что тебе интересно?","Your interests"),bi("Хочу в горы, люблю спорт и хочу познакомиться с ребятами из других стран","Hiking, sports and meeting new people")):
 guide?field("question",bi("Твой вопрос","Your question"),bi("Как подать заявку на мероприятие?","How do I apply for an event?")):
 field("goal",bi("Чему хочешь научиться?","What do you want to learn?"),"I want to learn …")+field("experience",bi("Какой у тебя опыт?","Any relevant experience?"),"I have …")+field("give",bi("Что можешь дать команде?","What can you contribute?"),"I can …");
 return '<details class="ask"><summary>'+title+'</summary><form data-assist="'+task+'" data-ev="'+esc(e?e.id:"")+'">'+fields+
 '<small>'+bi("При подключённом ИИ текст отправляется модели. Не вводи личные данные.","With AI enabled, your text goes to the model. Avoid personal details.")+'</small><button class="btn pri">'+(task==="fit"?bi("Разобрать","Analyse"):trip?bi("Подобрать","Find trips"):guide?bi("Спросить","Ask"):bi("Составить черновик","Draft motivation"))+'</button><div class="ask-out" aria-live="polite"></div></form></details>';
}
async function askModel(task,data){
 if(location.protocol==="file:")return {};
 try{
   const r=await fetch('/.netlify/functions/assistant' ,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,lang,data}),signal:AbortSignal.timeout(61000)});
   if(r.ok)return await r.json()||{};
 }catch{}
 return {};
}
function relevance(query,text){
 const terms=query.toLowerCase().match(/[а-яёa-z0-9]{3,}/g)||[];
 const body=text.toLowerCase();
 let score=0;
 for(const w of new Set(terms)){
   if(/^(как|где|что|хочу|мне|для|или|the|how|can|and|what|гид)$/.test(w))continue;
   if(body.includes(w.slice(0,5)))score+=2;
   for(const group of ["спорт sport ski лыж snowboard hike горы mountain hiking","business бизнес предприним startup","лидер leadership management менедж","культур cultur exchange обмен","learn training обуч тренинг workshop","заяв apply application мотива motivation","поезд travel trip путеше","комитет committee","виза visa","вступ join нович first"]){
     const words=group.split(" ");
     if(words.some(x=>w.startsWith(x.slice(0,4)))&&words.some(x=>body.includes(x)))score++;
   }
 }
 return score;
}
async function findTrips(v){
 if(v.until<v.from)return bi("Проверь порядок дат.","Check the dates.");
 await Fares.refreshTrend(()=>{});
 const items=[];
 for(const e of S.events){
   const city=S.cities[e.city];
   if(e.online||!city||!S.cityRoutes[city.key]||!stillOpen(e)||!e.dates?.end||!e.dates.start||e.fee==null)continue;
   const state=initialTrip(e,city);
   if(state.dep<v.from||state.ret>v.until)continue;
   const info=routeInfo(state.route,city,state);
   const price=tripTotals(state,info).total;
   if(price>+v.budget)continue;
   const title=L(e.title),description=L(e.desc).slice(0,420);
   const score=relevance(v.interest,[title,description,L(city.name),L(city.country),e.tag].join(" "));
   items.push({state,info,title,description,price,score});
 }
 items.sort((a,b)=>b.score-a.score||a.price-b.price);
 const empty=bi("Нет поездок с открытой заявкой и известным взносом в этих пределах. Попробуй расширить даты или увеличить бюджет.","No open trips with known fees fit. Try wider dates or a larger budget.");
 if(!items.length)return empty;
 const ai=await askModel("travel",{interests:v.interest,trips:items.slice(0,36).map(({title,description,state},id)=>({id,title,description,city:L(state.city.name)}))});
 const reasons=new Map();
 if(Array.isArray(ai.choices))for(const c of ai.choices){
   if(Number.isInteger(c?.id)&&items[c.id]&&typeof c.reason==="string")reasons.set(items[c.id],c.reason);
 }
 const primary=items[0].score?items.filter(x=>x.score):items;
 const pool=Array.from(new Set([...reasons.keys(),...primary])).slice(0,6);
 const cards=[];
 for(let i=0;i<pool.length&&cards.length<3;i+=3){
   await Promise.all(pool.slice(i,i+3).map(async x=>{
     const q=Fares.search(x.info,x.state);
     if(q&&location.protocol!=="file:")try{x.state.price=await Fares.lookup(q);captureFare(q,x.state.price)}catch{}
     x.price=tripTotals(x.state,x.info).total;
   }));
   for(const x of pool.slice(i,i+3)){
     if(x.price>+v.budget||cards.length===3)continue;
     const s=x.state,e=s.ev;
     cards.push('<article data-event-card="'+esc(e.id)+'"><small>'+esc(fmtRange(s.dep,s.ret))+'</small><strong>'+esc(x.title)+'</strong><b>≈ '+rub(x.price)+'</b><span>'+esc(reasons.get(x)||x.description.slice(0,145)+(x.description.length>145?"…":""))+'</span><small>'+bi("Заявки","Applications")+' · '+esc(application(e))+'</small><button type="button" class="btn line" data-calc="'+esc(e.id)+'">'+bi("Открыть расчёт","View estimate")+'</button><button type="button" data-info="'+esc(e.id)+'">'+bi("Подробнее","Details")+'</button></article>');
   }
 }
 if(!cards.length)return empty;
 return '<small>'+(reasons.size?bi("Подбор ИИ","AI picks"):bi("Поиск по каталогу без ИИ","Catalogue search without AI"))+bi(" · Даты включают дорогу. Оценка по базовым настройкам калькулятора."," · Travel days included. Estimated with default settings.")+'</small><div class="ask-grid">'+cards.join("")+'</div>';
}


async function askGuide(question){
 const parts=[];
 document.querySelectorAll(".guideStory,.guideDefinition").forEach(ch=>{
   const title=ch.querySelector("h2,summary span,summary")?.textContent.trim()||ch.id;
   ch.querySelectorAll("p,.gl-i,.group-year>div,li").forEach(el=>{
     const text=(el.matches(".gl-i")?Array.from(el.children,c=>c.textContent).join(" — "):el.textContent).trim().replace(/\s+/g," ").slice(0,720);
     if(text.length>18)parts.push({title,text,chapter:ch.id,score:relevance(question,text)*3+relevance(question,title)});
   });
 });
 const excerpts=parts.sort((a,b)=>b.score-a.score).slice(0,24).map(({text,title},id)=>({text,title,id}));
 const ai=await askModel("guide",{question,excerpts});
 let refs=Array.isArray(ai.sources)?ai.sources.filter(i=>Number.isInteger(i)&&excerpts[i]).map(i=>parts[i]):[];
 const generated=refs.length&&typeof ai.answer==="string"&&ai.answer.trim();
 if(!generated&&!Array.isArray(ai.sources))refs=parts.filter(p=>p.score>=Math.max(3,parts[0].score*0.6)).slice(0,2);
 if(!refs.length)return bi("В гиде не нашлось ответа. Попробуй уточнить вопрос.","No answer found in the guide. Try another question.");
 const links=new Map(refs.map(p=>[p.chapter,p.title]));
 return '<small>'+(generated?bi("Ответ ИИ по гиду","AI answer from the guide"):bi("Фрагменты гида без ИИ","Guide excerpts without AI"))+'</small><p>'+esc(generated||refs.map(p=>p.text).join("\n\n"))+'</p>'+Array.from(links,([id,title])=>'<button type="button" data-scroll="'+esc(id)+'">'+esc(title)+' ↗</button>').join("");
}
async function motivate(v,id){
 const e=S.events.find(e=>e.id===id),title=L(e.title);
 const ai=await askModel("motivation",{title,programme:L(e.desc),...v});
 const draft=typeof ai.draft==="string"&&ai.draft.trim();
 const sentence=s=>s+(/[.?!]$/.test(s)?"":".");
 const ru=/[а-яё]/i.test(Object.values(v).join(""));
 const text=draft||[(ru?"Хочу принять участие в ":"I would love to take part in ")+title+".",sentence(v.goal),sentence(v.experience),sentence(v.give),ru?"Спасибо за рассмотрение моей заявки!":"Thank you for considering my application!"].join("\n\n");
 return '<small>'+(draft?bi("Черновик ИИ · Проверь факты перед отправкой","AI draft · Check facts before applying"):bi("Шаблон без ИИ · Ответы сохранены на исходном языке","Template without AI · Answers kept in their original language"))+'</small><textarea rows="9" aria-label="Draft">'+esc(text)+'</textarea><button type="button" data-copy-draft>'+bi("Скопировать","Copy")+'</button>';
}
document.addEventListener("click",async event=>{
 const btn=event.target.closest("[data-copy-draft]");
 if(!btn)return;
 const field=btn.previousElementSibling;
 field.select();
 try{await navigator.clipboard.writeText(field.value);btn.textContent=bi("Скопировано","Copied")}catch{btn.textContent=bi("Нажми ⌘C или Ctrl+C","Press ⌘C or Ctrl+C")}
});
document.addEventListener("submit",async event=>{
 const form=event.target;
 if(!form.matches("[data-assist]"))return;
 event.preventDefault();
 const v=Object.fromEntries(new FormData(form)),out=$(".ask-out",form),btn=$(".pri",form);
 for(const name in v)if(!(v[name]=v[name].trim())){form.elements[name].focus();return}
 if(btn.disabled)return;
 btn.disabled=true;
 out.textContent=bi("Проверяю данные…","Checking…");
 try{
   const task=form.dataset.assist;
   out.innerHTML=await (task==="travel"?findTrips(v):task==="guide"?askGuide(v.question):task==="fit"?assess(v,form.dataset.ev):motivate(v,form.dataset.ev));
 }catch(err){console.error(err);out.textContent=bi("Не удалось получить результат. Попробуй ещё раз.","Please try again.")}
 finally{btn.disabled=false}
});



// Private on-device travel journal
const journalKey='estiem-spb-trips-v1';
let book={events:{},stamps:[],history:{},compare:[]},storageFailed=false;
try{Object.assign(book,JSON.parse(localStorage.getItem(journalKey)||'{}'))}catch{storageFailed=true}
function persist(){
 try{localStorage.setItem(journalKey,JSON.stringify(book))}
 catch{if(!storageFailed)alert(bi("Хранилище недоступно. Изменения останутся только в этой вкладке.","Storage unavailable. Changes apply to this tab only."));storageFailed=true}
}
const entry=e=>book.events[e.id]||{};
function remember(e,values){
 const city=S.cities[e.city];
 book.events[e.id]={...entry(e),title:L(e.title),date:evStart(e),org:L(e.org),place:city?L(city.name):"",...values};
 persist();
}
const eventBy=id=>S.events.find(e=>e.id===id);
function canCompare(e){
 const city=e&&S.cities[e.city];
 return !!(city&&!e.online&&S.cityRoutes[city.key]);
}
function compareEstimate(e){
 if(!canCompare(e))return null;
 const city=S.cities[e.city],s=initialTrip(e,city);
 return tripTotals(s,routeInfo(s.route,city,s));
}
function estimate(e){
 const city=S.cities[e.city];
 if(!city||e.online||e.fee==null||!S.cityRoutes[city.key])return null;
 const s=initialTrip(e,city);
 return tripTotals(s,routeInfo(s.route,city,s));
}
function fareLabel(e){
 const t=estimate(e);
 return e.online?bi("Бесплатно","Free"):t?"≈ "+rub(t.total):bi("Цена уточняется","TBC");
}
function choice(e){
 const active=book.compare.includes(e.id);
 return `<div class="vchoice"><button type="button" data-fav="${esc(e.id)}" aria-pressed="${!!entry(e).fav}" aria-label="${bi("В избранное","Favourite")}">${entry(e).fav?"♥":"♡"}</button>${canCompare(e)?`<button type="button" data-compare="${esc(e.id)}" aria-pressed="${active}">${active?"✓ ":"＋ "}${bi("Сравнить","Compare")}</button>`:""}</div>`;
}
function tripOptions(e){
 return `<div class="vopts">${choice(e)}<label>${bi("Мой статус","My status")} <select data-stage="${esc(e.id)}">${[bi("Не указан","None"),bi("Хочу поехать","Interested"),bi("Заявка отправлена","Applied"),bi("Принят(а)","Accepted"),bi("Участвовал(а)","Attended")].map((s,i)=>`<option value="${i}" ${entry(e).stage===i?"selected":""}>${s}</option>`).join("")}</select></label><small>${bi("Видно только тебе. Заявку подай отдельно на портале.","Private. Apply separately via the portal.")}</small></div>`;
}
const modes=()=>({list:bi("Карточки","Cards"),map:bi("Карта","Map"),dates:bi("Календарь","Calendar"),mine:bi("Мой ESTIEM","My ESTIEM"),compare:bi("Сравнение","Compare")});
const section=()=>Object.keys(modes()).includes(route().sub)?route().sub:"list";
function modeBar(){
 return '<nav class="vmodes">'+Object.entries(modes()).map(([k,v])=>`<a class="${section()===k?'active':''}" href="#/travel/${k}">${v}${k==="compare"?' · '+book.compare.length:""}</a>`).join("")+'</nav>';
}
function priceTable(){
 const events=book.compare.map(eventBy).filter(canCompare);
 const values=events.map(compareEstimate);
 const rows=[[bi("Дорога","Transport"),x=>rub(x.ticket*x.R)],[bi("Багаж","Baggage"),x=>rub(x.bag*x.R)],[bi("Взнос","Fee"),(x,e)=>e.fee==null?bi("Не указан","TBC"):rub(x.fee*x.R)],[bi("Питание","Meals"),x=>rub(x.food*x.R)],[bi("Виза","Visa"),x=>rub(x.visa)],[bi("Всего","Total"),(x,e)=>e.fee==null?"≈ "+rub(x.total)+"+":rub(x.total)]];
 return `<section class="vpanel"><h2>${bi("Сравнение поездок","Compare trips")}</h2><p>${bi("До четырёх поездок. Суммы по базовым настройкам калькулятора. Расстояние в одну сторону рассчитано по участкам маршрута без учёта дорожных объездов. Сложность визы — оценка для граждан РФ по шкале сайта.","Up to four trips. Costs use the default estimate. Outbound distance sums straight-line segments. Visa difficulty is the site’s estimate for Russian citizens.")}</p>${events.length?`<div class="vscroll"><table><thead><tr><th>₽</th>${events.map(e=>`<th><button data-info="${esc(e.id)}">${esc(L(e.title))}</button><br>${esc(evDatesText(e))}</th>`).join("")}</tr></thead><tbody>${travelSpecs(events)}${rows.map(([name,f])=>`<tr><th>${name}</th>${values.map((x,i)=>`<td>${f(x,events[i])}</td>`).join("")}</tr>`).join("")}</tbody><tfoot><tr><td></td>${events.map(e=>`<td><button data-calc="${esc(e.id)}">${bi("Расчёт","Calculate")}</button> <button data-compare="${esc(e.id)}">${bi("Убрать","Remove")}</button></td>`).join("")}</tr></tfoot></table></div>`:bi("Нажми «Сравнить» на карточках поездок.","Use Compare on trip cards.")}<p><a href="#/travel/list">← ${bi("К поездкам","Explore trips")}</a></p></section>`;
}
function cityList(){
 return S.network.flatMap(c=>c.cities.map(x=>({id:c.c+"-"+x[1],country:c.c,name:x[lang==="ru"?0:1],lat:x[2],lng:x[3],label:L(c)})));
}
function availableStickers(cities) {
  const verified = cities.filter(city => clubAvatars[city.id])
    .sort((a,b) => a.name.localeCompare(b.name,lang));
  return '<details class="stickerCatalog"><summary>' + bi("Аватарки локальных групп", "Local group avatars") +
    ' · ' + nf(verified.length) + '</summary><div class="stickerCatalogGrid">' + verified.map(city => {
      const avatar = clubAvatars[city.id];
      return '<a href="' + esc(avatar.profile) + '" target="_blank" rel="noopener"><img class="miniSticker" loading="lazy" width="72" height="72" src="' +
        esc(avatar.image) + '" alt=""><span>' + esc(city.name) + '</span></a>';
    }).join("") + '</div></details>';
}
let mineFilter="all";
function myTrips(){
 const cities=cityList(),visits=cities.filter(c=>book.stamps.includes(c.id));
 const km=visits.reduce((n,c)=>n+kmBetween({lat:59.94,lng:30.32},c)*2,0);
 const allSaved=S.events.filter(e=>entry(e).fav||entry(e).stage||entry(e).calc).sort((a,b)=>evStart(b).localeCompare(evStart(a)));
 const cntFav=allSaved.filter(e=>entry(e).fav).length;
 const cntSt=allSaved.filter(e=>entry(e).stage>0).length;
 const cntCalc=allSaved.filter(e=>entry(e).calc).length;
 const cntPlan=allSaved.filter(e=>entry(e).stage===1||entry(e).stage===2).length;
 const cntDone=allSaved.filter(e=>entry(e).stage>=3).length;
 const shown=allSaved.filter(e=>{
   const x=entry(e);
   if(mineFilter==="fav")return !!x.fav;
   if(mineFilter==="stage")return (x.stage||0)>0;
   if(mineFilter==="calc")return !!x.calc;
   return true;
 });
 const old=Object.entries(book.events).filter(([id,x])=>!eventBy(id)&&(x.stage||x.fav||x.calc));
 const stageLabels=[bi("Не указан","None"),bi("Хочу поехать","Interested"),bi("Заявка отправлена","Applied"),bi("Принят(а)","Accepted"),bi("Участвовал(а)","Attended")];
 const filters=[
   ["all",bi("Все","All"),allSaved.length],
   ["fav",bi("Избранное","Favourites"),cntFav],
   ["stage",bi("Со статусом","With status"),cntSt],
   ["calc",bi("С расчётом","With estimate"),cntCalc]
 ];
 const tripCard=e=>{
   const x=entry(e),city=e.city?S.cities[e.city]:null;
   const pic=(window.EVENT_DETAILS[e.portalId]&&window.EVENT_DETAILS[e.portalId].photos[0])||e.cover||e.logo||(city&&city.photo)||"";
   const stageVal=x.stage||0,isFav=!!x.fav,isCmp=book.compare.includes(e.id);
   const place=e.online?bi("Онлайн","Online"):city?flag(city.flag)+" "+esc(L(city.name)):esc(L(e.placeText)||"");
   const estHtml=x.calc
     ? `<div class="my-est"><button type="button" class="my-calc-pill" data-recall="${esc(e.id)}">${esIcon("send")}<span>${bi("Мой расчёт","Estimate")} · <b>${rub(x.calc.total)}</b></span></button><button type="button" class="my-forget" data-forget="${esc(e.id)}" title="${bi("Удалить расчёт","Remove estimate")}" aria-label="${bi("Удалить расчёт","Remove estimate")}">×</button></div>`
     : canCompare(e)
       ? `<div class="my-est"><button type="button" class="my-calc-go" data-calc="${esc(e.id)}">${esIcon("send")}<span>${bi("Рассчитать","Calculate")}</span></button></div>`
       : "";
   return `<article class="my-card">
     <button type="button" class="my-main" data-info="${esc(e.id)}">
       <span class="my-thumb">${pic?`<img src="${esc(pic)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="my-thumb-fb">${city?flag(city.flag):esIcon("globe")}</span>`}</span>
       <span class="my-info">
         <span class="my-meta">${place} · ${esc(evDatesText(e))}${e.tag?` <span class="my-tag">${esc(tr("tag_"+e.tag))}</span>`:""}</span>
         <strong>${esc(L(e.title))}</strong>
       </span>
     </button>
     <div class="my-side">
       ${estHtml}
       <div class="my-ctrl">
         <button type="button" class="es-fav" data-fav="${esc(e.id)}" aria-pressed="${isFav}" aria-label="${bi("В избранное","Favourite")}">${esIcon("heart")}</button>
         ${canCompare(e)?`<button type="button" class="es-cmp" data-compare="${esc(e.id)}" aria-pressed="${isCmp}">${isCmp?"✓ ":"＋ "}${bi("Сравнить","Compare")}</button>`:""}
         <select class="es-stage-select" data-stage="${esc(e.id)}" data-val="${stageVal}" aria-label="${bi("Мой статус","My status")}">${stageLabels.map((s,i)=>`<option value="${i}"${stageVal===i?" selected":""}>${esc(s)}</option>`).join("")}</select>
       </div>
     </div>
   </article>`;
 };
 return `<section class="vpanel my-panel">
   <div class="my-head">
     <div>
       <h2>${bi("Мои поездки","My trips")}</h2>
       <p class="my-priv">${storageFailed?bi("Память браузера недоступна","Storage unavailable"):bi("Данные хранятся только в этом браузере · Заявки подаются отдельно на портале","Saved only in this browser · Apply separately on the ESTIEM portal")}</p>
     </div>
     <div class="my-utils">
       <button type="button" class="my-util-btn" data-backup>↓ ${bi("Бэкап","Backup")}</button>
       <button type="button" class="my-util-btn" data-restore>↑ ${bi("Восстановить","Restore")}</button>
       <input type="file" id="restore-file" accept="application/json" hidden>
     </div>
   </div>
   <div class="my-kpis">
     <div class="my-kpi"><span>${bi("Сохранено","Saved")}</span><b>${allSaved.length}</b></div>
     <div class="my-kpi"><span>${bi("В планах","Planned")}</span><b>${cntPlan}</b></div>
     <div class="my-kpi"><span>${bi("Принят / Был(а)","Accepted / Attended")}</span><b>${cntDone}</b></div>
     <div class="my-kpi"><span>${bi("Штампов LG","LG stamps")}</span><b>${visits.length}</b></div>
   </div>
   ${allSaved.length?`<div class="my-filters" role="group" aria-label="${bi("Фильтр поездок","Filter trips")}">${filters.map(([k,lbl,n])=>`<button type="button" class="my-fbtn" data-mine-f="${k}" aria-pressed="${mineFilter===k}">${lbl} <em>${n}</em></button>`).join("")}</div>`:""}
   ${shown.length?`<div class="my-list">${shown.map(tripCard).join("")}</div>`:allSaved.length?`<div class="my-empty"><p>${bi("В этом фильтре пока пусто.","No trips match this filter yet.")}</p><button type="button" class="my-util-btn" data-mine-f="all">${bi("Показать все","Show all")}</button></div>`:`<div class="my-empty"><p>${bi("Пока нет сохранённых поездок. Нажми ♡ на любой карточке в разделе «Путешествия», чтобы добавить её сюда.","No saved trips yet. Tap ♡ on any Travel card to save it here.")}</p><a class="btn pri" href="#/travel/list">${bi("К карточкам поездок →","Browse trips →")}</a></div>`}
   ${old.length?`<div class="my-old"><small>${bi("Архивные записи","Archived entries")}</small>${old.map(([id,x])=>`<div class="my-old-row"><span>${esc((x.date?x.date+" · ":"")+(x.title||id))}${x.calc?` · <b>${rub(x.calc.total)}</b>`:""}</span><button type="button" class="my-forget" data-purge="${esc(id)}" aria-label="${bi("Удалить","Remove")}">×</button></div>`).join("")}</div>`:""}
 </section>
 <section class="vpanel passport my-passport">
   <div class="mp-top">
     <div>
       <small class="mp-kicker">ESTIEM LG SAINT PETERSBURG · DIGITAL PASSPORT</small>
       <h2>ESTIEM Passport</h2>
       <p class="mp-note">${bi("По прямой из Петербурга и обратно один раз для каждого штампа.","One straight-line round trip from St Petersburg per stamp.")}</p>
     </div>
     <div class="mp-stats">
       <div><span>${bi("Стран","Countries")}</span><b>${new Set(visits.map(c=>c.country)).size}</b></div>
       <div><span>LG</span><b>${visits.length}</b></div>
       <div><span>${bi("км","km")}</span><b>≈ ${nf(Math.round(km))}</b></div>
     </div>
   </div>
   <form id="vstamp" class="mp-form">
     <select required aria-label="LG"><option value="">${bi("Где ты уже был?","Where have you been?")}</option>${cities.filter(c=>!book.stamps.includes(c.id)).sort((a,b)=>a.name.localeCompare(b.name,lang)).map(c=>`<option value="${esc(c.id)}">${esc(c.name+" · "+c.label)}</option>`).join("")}</select>
     <button class="btn pri">＋ ${bi("Добавить штамп","Add stamp")}</button>
   </form>
   ${visits.length?`<div class="vstamps">${visits.map(renderSticker).join("")}</div>`:`<div class="mp-empty">${bi("Добавь первую локальную группу выше — здесь появится твоя коллекция штампов и карта поездок.","Add your first Local Group above to start your stamp collection and map.")}</div>`}
   ${stickerSources(visits)}${availableStickers(cities)}${visits.length?atlas(visits,true):""}
 </section>`;
}
function atlas(items,passport=false){
 const groups=new Map();
 for(const e of items){
   const c=passport?e:S.cities[e.city];
   if(!c||e.online||!Number.isFinite(c.lat+c.lng))continue;
   const key=c.lat+":"+c.lng;
   if(!groups.has(key))groups.set(key,{c,events:[]});
   groups.get(key).events.push(e);
 }
 const pins=Array.from(groups.values());
 if(!pins.length)return `<p class="vpanel">${bi("Нет мероприятий с координатами. Измени фильтр.","No locations. Try a different filter.")}</p>`;
 const x=GeoMap.px,y=GeoMap.py;
 const west=x(Math.min(-12,...pins.map(p=>p.c.lng-3))),north=y(Math.max(66,...pins.map(p=>p.c.lat+2)));
 const width=x(Math.max(40,...pins.map(p=>p.c.lng+4)))-west,height=y(Math.min(34,...pins.map(p=>p.c.lat-2)))-north;
 return `<div class="vatlas"><div class="vsea"><svg viewBox="${west} ${north} ${width} ${height}">${window.euShapes.map(d=>'<path d="'+d+'"/>').join("")}</svg>${pins.map(({c,events},i)=>`<button data-pin="${i}" title="${esc(L(c.name))}" style="left:${100*(x(c.lng)-west)/width}%;top:${100*(y(c.lat)-north)/height}%">${i+1}</button>`).join("")}</div><div class="vplaces">${pins.map(({c,events},i)=>`<div id="pin${i}"><strong>${i+1} · ${esc(L(c.name))}</strong>${passport?"":events.map(e=>`<button data-info="${esc(e.id)}">${esc(L(e.title))} <b>${fareLabel(e)}</b></button>`).join("")}</div>`).join("")}</div></div>${passport?"":`<small>${bi("Только события с координатами. Цены ориентировочные.","Locations only. Estimated prices.")}</small>`}`;
}

let tripMonth="",tripDay="",deadlineMode=false,travelItems=[],geoItems=[],selectedCity="",zoomLevel=1;
const hub={lat:59.94,lng:30.32};
function glyph(name){
 const d={left:"M15 5l-7 7 7 7",right:"M9 5l7 7-7 7",plus:"M5 12h14M12 5v14",minus:"M5 12h14",fit:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",pin:"M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",arrow:"M5 19 19 5M7 5h12v12",down:"M5 9l7 7 7-7"}[name];
 return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
}
function miniEvent(e){
 const city=S.cities[e.city],pic=window.EVENT_DETAILS[e.portalId]?.photos?.[0]||e.cover||e.logo||city?.photo;
 const name=e.online?bi("Онлайн","Online"):L(city?.name||e.placeText);
 return `<button type="button" class="tripMini" data-info="${esc(e.id)}">${pic?`<img src="${esc(pic)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:""}<span><small>${city&&!e.online?lgFlag(city.flag)+" "+esc(L(city.country))+" · ":""}${esc(name)}</small><strong>${esc(L(e.title))}</strong><span>${esc(evDatesText(e))}</span>${e.deadline?`<span class="applyDate">${bi("Заявки","Apply")} · ${esc(deadlineMode&&section()==="dates"?fmtDay(e.deadline,true):application(e))}</span>`:""}<b>${fareLabel(e)}</b></span>${glyph("arrow")}</button>`;
}
function mapPanel(items){
 const groups=new Map();
 for(const e of items){
   const c=S.cities[e.city];
   if(!c||e.online||!Number.isFinite(c.lat+c.lng))continue;
   if(!groups.has(e.city))groups.set(e.city,{key:e.city,c,events:[]});
   groups.get(e.city).events.push(e);
 }
 geoItems=[...groups.values()];
 if(!geoItems.length)return `<div class="vpanel">${bi("Нет событий с координатами. Измени фильтр или открой календарь.","No mapped events. Change filters or view the calendar.")} <a href="#/travel/dates">${bi("Календарь","Calendar")} →</a></div>`;
 for(const g of geoItems){
   const costs=g.events.map(e=>estimate(e)?.total).filter(Number.isFinite);
   g.price=costs.length?Math.min(...costs):0;
 }
 if(!groups.has(selectedCity)){
   selectedCity=(geoItems.find(g=>g.price&&g.events.length===1&&g.events.some(stillOpen))||geoItems.find(g=>g.price&&g.events.some(stillOpen))||geoItems[0]).key;
   zoomLevel=1;
 }
 const n=geoItems.reduce((a,g)=>a+g.events.length,0);
 return `<section class="chartMap">
   <div class="mapHead"><span>${glyph("pin")} ${bi("На карте","Mapped")} · ${n} ${bi("из","of")} ${items.length}</span>
   <label><select id="cityPick" aria-label="${bi("Выбери город","Choose city")}">${geoItems.slice().sort((a,b)=>L(a.c.name).localeCompare(L(b.c.name),lang)).map(g=>`<option value="${esc(g.key)}" ${g.key===selectedCity?"selected":""}>${esc(L(g.c.name))} · ${g.events.length}</option>`).join("")}</select>${glyph("down")}</label></div>
   <div class="mapSpread"><div class="ocean">
    <svg class="coasts" aria-hidden="true"><g>${window.euShapes.map(d=>'<path d="'+d+'"/>').join("")}</g></svg>
    <svg class="flight" aria-hidden="true"></svg>
    <div class="ports">${geoItems.map((g,i)=>`<button data-port="${i}" aria-label="${esc(L(g.c.name))}" title="${esc(L(g.c.name))}"><i>${g.events.length>1?g.events.length:""}</i></button>`).join("")}</div>
    <div class="mapTools">${["plus","minus","fit"].map((a,i)=>`<button data-scale="${a}" aria-label="${[bi("Приблизить","Zoom in"),bi("Отдалить","Zoom out"),bi("Вся карта","Reset view")][i]}">${glyph(a)}</button>`).join("")}</div>
   </div><aside class="routeSummary" aria-live="polite">${citySummary()}</aside></div>
   <div class="mapFoot">${bi("Линия показывает направление из Петербурга. Цены примерные, по расчёту всей поездки.","Line shows direction from St Petersburg. Prices estimate the whole trip.")}</div></section>`;
}
function citySummary(){
 const g=geoItems.find(g=>g.key===selectedCity);
 return `<div class="cityLead"><small>${lgFlag(g.c.flag)} ${esc(L(g.c.country))} · ${nf(Math.round(kmBetween(hub,g.c)))} ${bi("км","km")}</small><h2>${esc(L(g.c.name))}</h2></div>${g.events.map(miniEvent).join("")}`;
}
function pickPort(index){
 const g=geoItems[index];
 if(!g)return;
 selectedCity=g.key;
 $("#cityPick").value=selectedCity;
 const aside=$(".routeSummary");
 aside.innerHTML=citySummary();aside.scrollTop=0;
 paintMap();
}
function paintMap(){
 const sea=$(".chartMap .ocean");
 if(!sea)return;
 const w=sea.clientWidth,h=sea.clientHeight;
 if(!w||!h)return;
 const compact=w<530;
 const X=c=>GeoMap.px(c.lng),Y=c=>GeoMap.py(c.lat);
 const chosen=geoItems.find(g=>g.key===selectedCity).c;
 const pts=[...geoItems.map(g=>g.c),hub,{lat:64,lng:-10},{lat:36,lng:33}];
 const xx=pts.map(X),yy=pts.map(Y);
 const left=Math.min(...xx),right=Math.max(...xx),top=Math.min(...yy),bottom=Math.max(...yy);
 const k=Math.min((w-(compact?48:90))/(right-left),(h-94)/(bottom-top))*zoomLevel;
 const tx=w/2-(zoomLevel===1?(left+right)/2:X(chosen))*k;
 const ty=h/2-(zoomLevel===1?(top+bottom)/2:Y(chosen))*k;
 $(".coasts g",sea).setAttribute("transform",`translate(${tx} ${ty}) scale(${k})`);
 const pos=c=>[X(c)*k+tx,Y(c)*k+ty];
 const [ax,ay]=pos(hub),[bx,by]=pos(chosen);
 const bend=Math.min(100,Math.hypot(bx-ax,by-ay)*.27);
 const cx=(ax+bx)/2-bend*.7,cy=(ay+by)/2-bend;
 const lines=[`<path class="arc" d="M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}"/>`];
 const placed=[{x:w-29,y:72,a:28,b:72}];
 if(Math.hypot(bx-ax,by-ay)>150){
   const t=.35,u=1-t,x=u*u*ax+2*t*u*cx+t*t*bx,y=u*u*ay+2*t*u*cy+t*t*by;
   const angle=Math.atan2(u*(cy-ay)+t*(by-cy),u*(cx-ax)+t*(bx-cx))*180/Math.PI;
   lines.push(`<path class="planeMark" transform="translate(${x} ${y}) rotate(${angle})" d="M12 0Q12 -2 7 -2L3 -2 -3 -11 -6 -11 -3 -2 -8 -1 -11 -5 -12 -5 -11 0 -12 5 -11 5 -8 1 -3 2 -6 11 -3 11 3 2 7 2Q12 2 12 0Z"/>`);
   placed.push({x,y,a:12,b:12});
 }
 function free(x,y,a,b){
   return x>a+4&&x<w-a-4&&y>b+4&&y<h-b-4&&placed.every(r=>Math.abs(r.x-x)>=r.a+a+2||Math.abs(r.y-y)>=r.b+b+2);
 }
 const labels=[];
 if(ax>=0&&ax<=w&&ay>=0&&ay<=h){
   lines.push(`<circle cx="${ax}" cy="${ay}" r="6" class="origin"/>`);
   placed.push({x:ax,y:ay,a:8,b:8});
   labels.push({x:ax,y:ay,txt:bi("СПб","SPb"),start:true});
 }
 const nodes=$(".ports",sea).querySelectorAll("button");
 const order=geoItems.map((g,i)=>({g,i})).sort((a,b)=>Number(b.g.c===chosen)-Number(a.g.c===chosen));
 for(const {g,i} of order){
   const [x,y]=pos(g.c),btn=nodes[i],on=g.c===chosen;
   btn.hidden=x<0||x>w||y<0||y>h;
   btn.setAttribute("aria-pressed",String(on));
   if(btn.hidden)continue;
   const r=compact?11:13;
   let u=x,v=y;
   for(let j=1;j<650&&!free(u,v,r,r);j++){
     u=x+Math.sqrt(j)*4*Math.cos(j*2.4);
     v=y+Math.sqrt(j)*4*Math.sin(j*2.4);
   }
   if(Math.hypot(u-x,v-y)>6)lines.push(`<path class="stem" d="M${x} ${y} L${u} ${v}"/><circle cx="${x}" cy="${y}" r="2"/>`);
   placed.push({x:u,y:v,a:r,b:r});
   btn.style.left=u+"px";btn.style.top=v+"px";
   labels.push({x:u,y:v,txt:L(g.c.name),g,i,on});
 }
 const layer=$(".ports",sea);
 layer.querySelectorAll(".mapLabel").forEach(x=>x.remove());
 for(const l of labels){
   const label=document.createElement("span");
   label.className="mapLabel"+(l.on?" chosen":l.start?" start":"");
   label.textContent=l.txt;
   if(l.g?.price&&(l.on||!compact)){
     const b=document.createElement("b");
     b.textContent=(l.g.events.length>1?bi("от ","from "):"≈ ")+rub(l.g.price);
     label.append(b);
   }
   layer.append(label);
   const a=label.offsetWidth/2,b=label.offsetHeight/2;
   const dir=l.x>w/2?-1:1;
   let found=false;
   for(const [dx,dy] of [[0,-1],[0,1],[dir,0],[-dir,0],[dir,-1],[dir,1],[-dir,1],[-dir,-1]]){
     const x=l.x+dx*(a+17),y=l.y+dy*(b+16);
     if(!free(x,y,a,b))continue;
     placed.push({x,y,a,b});label.style.left=x+"px";label.style.top=y+"px";found=true;break;
   }
   if(!found)label.remove();
   else if(!l.start)label.dataset.port=l.i;
 }
 $(".flight",sea).innerHTML=lines.join("");
 $('[data-scale="plus"]',sea).disabled=zoomLevel>=3;
 $('[data-scale="minus"]',sea).disabled=zoomLevel===1;
}
window.addEventListener("resize",paintMap);
document.addEventListener("change",e=>{
 if(e.target.id==="cityPick")pickPort(geoItems.findIndex(g=>g.key===e.target.value));
});
document.addEventListener("click",e=>{
 const pin=e.target.closest("[data-port]"),tool=e.target.closest("[data-scale]");
 if(pin)pickPort(+pin.dataset.port);
 if(tool){
   zoomLevel=tool.dataset.scale==="fit"?1:Math.min(3,Math.max(1,zoomLevel+(tool.dataset.scale==="plus"?0.5:-0.5)));
   paintMap();
 }
});


function monthMove(ym,n){
 const [y,m]=ym.split("-").map(Number);
 return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7);
}
function monthName(ym){
 const name=new Date(ym+"-01T00:00Z").toLocaleDateString(locale(),{month:"long",year:"numeric",timeZone:"UTC"});
 return name[0].toUpperCase()+name.slice(1);
}
function entriesFor(items,local){
 return items.map((e,i)=>{
   const start=local?e.start:deadlineMode?e.deadline:evStart(e);
   const end=(local?e.end:deadlineMode?e.deadline:e.dates?.end)||start;
   const tone=local?i%4:deadlineMode?3:e.online?1:stillOpen(e)?0:2;
   return {e,start,end,tone};
 }).sort((a,b)=>(a.start||"").localeCompare(b.start||"")||(b.end||"").localeCompare(a.end||""));
}
function monthGrid(ym,list,local){
 const today=todayISO(),first=ym+"-01",last=addDays(monthMove(ym,1)+"-01",-1);
 const begin=addDays(first,-((new Date(first).getUTCDay()+6)%7));
 let dates="";
 for(let date=begin;date<=last;date=addDays(date,7)){
   const days=Array.from({length:7},(_,i)=>addDays(date,i));
   const spans=[],ends=[];
   for(const obj of list){
     const {start,end,e,tone}=obj;
     const indexes=days.map((d,i)=>d>=start&&d<=end&&d.startsWith(ym)?i:-1).filter(i=>i>=0);
     if(!indexes.length)continue;
     const x=indexes[0],to=indexes.at(-1);
     let lane=ends.findIndex(a=>a<x);
     if(lane<0)lane=ends.length;
     ends[lane]=to;
     spans.push({x,to,lane,obj});
   }
   const buttons=days.map((d,i)=>{
     const active=spans.filter(t=>t.x<=i&&t.to>=i);
     const inMonth=d.startsWith(ym),selected=!local&&tripDay===d;
     const attrs=local&&active.length===1?'data-pop="'+S.schedule.indexOf(active[0].obj.e)+'"':'data-date="'+d+'"';
     return `<button type="button" ${attrs} ${!active.length?"disabled":""} class="dateBox ${d===today?"now":""} ${!inMonth?"muted":""} ${selected?"selected":""}" style="grid-column:${i+1}" aria-label="${esc(fmtDay(d,true))} · ${active.length}"><span>${+d.slice(-2)}</span>${active.length?`<i>${active.slice(0,3).map(a=>'<em class="tone'+a.obj.tone+'"></em>').join("")}</i>`:""}${active.length>3?`<b>+${active.length-3}</b>`:""}</button>`;
   }).join("");
   const bands=spans.filter(s=>s.lane<3).map(({x,to,lane,obj:{e,tone,start,end}})=>{
     const title=esc(L(e.title));
     return `<button type="button" ${local?'data-pop="'+S.schedule.indexOf(e)+'"':'data-info="'+esc(e.id)+'"'} class="ribbon tone${tone} ${start<days[x]?"fromLeft":""} ${end>days[to]?"toRight":""}" title="${title}" style="grid-column:${x+1}/${to+2};grid-row:${lane+2}">${title}</button>`;
   }).join("");
   dates+=`<div class="weekRow">${buttons}${bands}</div>`;
 }
 return `<div class="monthSheet ${local?"localSheet":""}"><div class="weekLabels">${T[lang].wd.map(w=>'<span>'+esc(w)+'</span>').join("")}</div>${dates}</div>`;
}
function agenda(events){
 travelItems=events;
 const all=entriesFor(events,false),dated=all.filter(t=>t.start),unknown=all.filter(t=>!t.start);
 const today=todayISO(),now=today.slice(0,7);
 if(!tripMonth){
   const focus=dated.find(t=>t.end>=today)||dated.at(-1);
   tripMonth=focus?(focus.start<=today&&focus.end>=today?now:focus.start.slice(0,7)):now;
 }
 const first=tripMonth+"-01",last=addDays(monthMove(tripMonth,1)+"-01",-1);
 const list=dated.filter(t=>t.end>=first&&t.start<=last);
 const daily=tripDay?list.filter(t=>t.start<=tripDay&&t.end>=tripDay):list;
 const months=new Set([tripMonth,now,...dated.flatMap(t=>[t.start.slice(0,7),t.end.slice(0,7)])]);
 const mode=deadlineMode?bi("Дедлайны","Deadlines"):bi("Мероприятия","Events");
 const tabs=[bi("Мероприятия","Events"),bi("Дедлайны","Deadlines")];
 return `<section class="tripCal">
 <div class="monthTop">
 <div class="pager"><button data-shift="-1" aria-label="${esc(tr("s_prev"))}">${glyph("left")}</button>
 <label><span>${esc(monthName(tripMonth))}</span>${glyph("down")}<select id="travelYearMonth" aria-label="${bi("Месяц","Month")}">${[...months].sort().map(m=>`<option value="${m}" ${m===tripMonth?"selected":""}>${esc(monthName(m))}</option>`).join("")}</select></label>
 <button data-shift="1" aria-label="${esc(tr("s_next"))}">${glyph("right")}</button></div>
 <button data-shift="0">${esc(tr("s_today"))}</button>
 <div class="dateSwitch">${tabs.map((t,i)=>`<button aria-pressed="${!!i===deadlineMode}" data-deadline="${i}">${t}</button>`).join("")}</div>
 </div>
 <div class="travelSplit"><section>${monthGrid(tripMonth,list,false)}
 <div class="dateKey">${(deadlineMode?[[3,bi("Последний день подачи","Last day to apply")]]:[[0,bi("Приём открыт","Open")],[1,bi("Онлайн","Online")],[2,bi("Остальные","Other")]]).map(([n,t])=>`<span><i class="tone${n}"></i>${t}</span>`).join("")}</div>
 </section><div class="dayList"><header><h2>${tripDay?esc(fmtDay(tripDay,false)):mode} · ${daily.length}</h2>${tripDay?`<button data-date="">${bi("Весь месяц","Whole month")} ×</button>`:""}</header>
 <div class="tripRows">${daily.map(({e})=>miniEvent(e)).join("")}</div>
 ${!daily.length?bi("На этот месяц событий нет. Выбери другую дату.","Nothing here this month. Pick another date."):""}
 ${unknown.length?`<details><summary>${deadlineMode?bi("Без дедлайна","No deadline"):bi("Без точных дат","Dates pending")} · ${unknown.length}</summary><div class="tripRows">${unknown.map(t=>miniEvent(t.e)).join("")}</div></details>`:""}</div></div></section>`;
}
function updateMonth(focus,showList=false){
 const parent=$(".tripCal");
 if(!parent)return;
 parent.outerHTML=agenda(travelItems);
 if(focus)$(focus)?.focus({preventScroll:true});
 if(showList&&innerWidth<=850&&$(".dayList").getBoundingClientRect().top>innerHeight*.57)$(".dayList").scrollIntoView({block:"start",behavior:REDUCED?"instant":"smooth"});
}
document.addEventListener("change",e=>{
 if(e.target.id!=="travelYearMonth")return;
 tripMonth=e.target.value;tripDay="";updateMonth("#travelYearMonth");
});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");
 if(!b)return;
 const d=b.dataset;
 if(b.closest(".localSheet")&&"date" in d){
   const rows=Array.from(document.querySelectorAll(".elist [data-local-id]"));
   const matched=rows.filter(row=>{const x=S.schedule[+row.dataset.localId];return x.start<=d.date&&evEnd(x)>=d.date});
   rows.forEach(row=>row.classList.toggle("matchDate",matched.includes(row)));
   matched[0]?.scrollIntoView({block:"center"});return;
 }
 if(!b.closest(".tripCal"))return;
 if("shift" in d){
   tripMonth=+d.shift?monthMove(tripMonth,+d.shift):todayISO().slice(0,7);tripDay="";
   updateMonth('[data-shift="'+d.shift+'"]');
 }else if("deadline" in d){
   deadlineMode=!!+d.deadline;tripDay="";
   updateMonth('[data-deadline="'+d.deadline+'"]');
 }else if("date" in d){
   tripDay=tripDay===d.date?"":d.date;
   updateMonth(d.date?'[data-date="'+d.date+'"]':null,!!tripDay);
 }
});


function captureFare(q,data){
 if(!q||data?.status!=="found"||!Number.isFinite(data.rub))return;
 const key=JSON.stringify(q),today=todayISO();
 const history=book.history[key]||{};
 if(history[today]===data.rub)return;
 history[today]=data.rub;
 book.history[key]=history;
 for(const k in book.history){
   for(const d in book.history[k])if(d<addDays(today,-89))delete book.history[k][d];
   if(!Object.keys(book.history[k]).length)delete book.history[k];
 }
 persist();
}
let spanDays=30;
function fareGraph(info){
 const q=Fares.search(info,st);
 if(!q)return "";
 const records=Object.entries(book.history[JSON.stringify(q)]||{}).filter(([d])=>d>=addDays(todayISO(),1-spanDays)).sort();
 const max=Math.max(...records.map(a=>a[1]));
 return `<details class="vhist"><summary>${bi("История авиабилетов","Airfare history")} · ${spanDays} ${bi("дн.","days")}</summary><p>${bi("Последняя полная цена за день при проверке этих дат и маршрута в этом браузере.","Last complete fare seen here per day for these dates and route.")}</p>${[7,30,90].map(n=>`<button data-days="${n}" aria-pressed="${spanDays===n}">${n}</button>`).join(" ")}${records.length?records.map(([d,v])=>`<div><small>${d}</small><i style="width:${100*v/max}%"></i><b>${rub(v)}</b></div>`).join(""):`<p>${bi("Пока нет подтверждённых цен.","No live prices yet.")}</p>`}</details>`;
}
document.addEventListener("submit",ev=>{
 if(ev.target.id!=="vstamp")return;
 ev.preventDefault();
 const id=ev.target.querySelector("select").value;
 if(id&&!book.stamps.includes(id))book.stamps.push(id);
 persist();render(false);
});
document.addEventListener("change",ev=>{
 const id=ev.target.dataset.stage;
 if(!id)return;
 ev.target.dataset.val=ev.target.value;
 remember(eventBy(id),{stage:+ev.target.value});
 if(section()==="mine"||dlg.open)render(false);
});
document.addEventListener("click",ev=>{
 const b=ev.target.closest("button");
 if(!b)return;
 const d=b.dataset;
 if(d.fav){
   const e=eventBy(d.fav);
   remember(e,{fav:!entry(e).fav});
   if(section()==="mine")render(false);
   document.querySelectorAll("[data-fav]").forEach(btn=>{
     if(btn.dataset.fav===e.id){
       btn.setAttribute("aria-pressed",!!entry(e).fav);
       if(!btn.classList.contains("ev-fav")&&!btn.classList.contains("es-fav"))btn.textContent=entry(e).fav?"♥":"♡";
     }
   });
 }else if(d.compare){
   const id=d.compare;
   if(book.compare.includes(id))book.compare=book.compare.filter(x=>x!==id);
   else if(book.compare.length>=4)return alert(bi("Уже выбрано четыре поездки. Убери одну в «Сравнении».","Remove one trip in Compare first."));
   else book.compare.push(id);
   persist();
   if(section()==="compare")render(false);
   else if($(".vmodes"))$(".vmodes").outerHTML=modeBar();
   document.querySelectorAll("[data-compare]").forEach(btn=>{
     if(btn.dataset.compare===id){
       if(btn.closest(".vchoice"))btn.parentElement.outerHTML=choice(eventBy(id));
       else{
         const on=book.compare.includes(id);
         btn.setAttribute("aria-pressed",String(on));
         btn.textContent=(on?"✓ ":"＋ ")+bi("Сравнить","Compare");
       }
     }
   });
 }else if(d.pin!==undefined){
   const place=$("#pin"+d.pin);
   document.querySelectorAll(".vatlas .selected").forEach(x=>x.classList.remove("selected"));
   place.classList.add("selected");b.classList.add("selected");
   place.parentElement.scrollTop=place.offsetTop-place.parentElement.offsetTop;
 }else if(d.mineF){mineFilter=d.mineF;render(false)}
 else if(d.unstamp){book.stamps=book.stamps.filter(id=>id!==d.unstamp);persist();render(false)}
 else if(d.forget){remember(eventBy(d.forget),{calc:null});render(false)}
 else if(d.purge){delete book.events[d.purge];persist();render(false)}
 else if(d.recall)openCalc(d.recall,true);
 else if(d.days){
   spanDays=+d.days;
   const parent=b.closest("details");
   parent.outerHTML=fareGraph(routeInfo(st.route,st.city));
   $(".vhist").open=true;
 }else if("saveTrip" in d&&st){
   const {ev,route,via,last,bag,visa,fee,food,own,dep,ret}=st;
   const total=tripTotals(st,routeInfo(route,st.city)).total;
   remember(ev,{calc:{total,options:{route,via,last,bag,visa,fee,food,own,dep,ret}}});
   b.textContent=bi("Сохранено в «Мой ESTIEM»","Saved in My ESTIEM");
   if(section()==="mine")render(false);
 }else if("backup" in d){
   const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([JSON.stringify(book,null,2)],{type:"application/json"}));
   a.download="ESTIEM-"+todayISO()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }else if("nfClear" in d){nerpaFilter=null;evTag="all";render(false);emitContext();}
 else if("restore" in d){
   $("#restore-file")?.click();
 }
});
document.addEventListener("change",async ev=>{
 if(ev.target.id!=="restore-file")return;
 const file=ev.target.files?.[0];ev.target.value="";
 if(!file||file.size>2e6)return;
 try{
   const parsed=JSON.parse(await file.text());
   if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw Error();
   const next={
     events:parsed.events&&typeof parsed.events==="object"&&!Array.isArray(parsed.events)?parsed.events:{},
     stamps:Array.isArray(parsed.stamps)?parsed.stamps.filter(x=>typeof x==="string").slice(0,200):[],
     history:parsed.history&&typeof parsed.history==="object"&&!Array.isArray(parsed.history)?parsed.history:{},
     compare:Array.isArray(parsed.compare)?parsed.compare.filter(x=>typeof x==="string").slice(0,4):[]
   };
   book=next;persist();render(false);
 }catch{alert(bi("Не удалось прочитать файл копии. Нужен JSON из «Мой ESTIEM».","Could not read backup file. Please choose a JSON exported from My ESTIEM."));}
});
function voyagePage(shown,chips){
 const mode=section(),browse=!["mine","compare"].includes(mode);
 book.compare=book.compare.filter(id=>canCompare(eventBy(id)));
 const nfBar=browse&&nerpaFilter?`<div class="nf-bar" role="status"><span>🦭 <b>${esc(bi("Фильтр Нерпы","Nerpa filter"))}:</b> ${esc(nerpaFilter.label||"")} <em>(${shown.length})</em></span><button type="button" data-nf-clear>${esc(bi("Сбросить","Clear"))} ×</button></div>`:"";
 return `<div class="voy"><header class="vhero"><div class="wrap"><div><small>ESTIEM SPb &nbsp; / &nbsp; ${bi("Из Петербурга","From St Petersburg")}</small><h1>${esc(tr("t_h"))}</h1></div>${modeBar()}</div></header><section class="blk"><div class="wrap">${browse?`<details class="vfilters" ${mode==="list"&&matchMedia("(min-width:760px)").matches?"open":""}><summary>${bi("Фильтры","Filters")} · ${esc(tr("tag_"+evTag))} (‌${shown.length})</summary><div class="filters" role="group">${chips}</div></details>${nfBar}`:""}
 ${mode==="mine"?myTrips():mode==="compare"?priceTable():!shown.length?esc(tr("t_empty")):mode==="map"?mapPanel(shown):mode==="dates"?agenda(shown):'<div class="mag">'+shown.map(eventCard).join("")+'</div>'}`;
}
function placePins(){
 const sea=$(".vsea");
 if(!sea)return;
 const w=sea.clientWidth,h=sea.clientHeight,placed=[];
 for(const b of sea.querySelectorAll("button")){
   const size=b.offsetWidth+2;
   const x=parseFloat(b.style.left)*w/100,y=parseFloat(b.style.top)*h/100;
   let u=x,v=y;
   for(let n=0;n<450;n++){
     const r=Math.sqrt(n)*size/3;
     u=Math.max(size/2,Math.min(w-size/2,x+Math.cos(n*2.4)*r));
     v=Math.max(size/2,Math.min(h-size/2,y+Math.sin(n*2.4)*r));
     if(placed.every(([a,c])=>Math.hypot(a-u,c-v)>=size))break;
   }
   placed.push([u,v]);
   b.style.marginLeft=(u-x)+"px";b.style.marginTop=(v-y)+"px";
 }
}
window.addEventListener("resize",placePins);
function mobileBar(){
 var cur=route().page;
 var items=[
  ["home",bi("Главная","Home"),"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"],
  ["travel",bi("Поездки","Travel"),"M3 8h18v12H3z M9 8V4h6v4 M7 8v12 M17 8v12"],
  ["schedule",bi("Встречи","Schedule"),"M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4"],
  ["guide",bi("Гид","Guide"),"M12 6Q7 3 3 5v14q4-2 9 0 5-2 9 0V5q-4-2-9 1v13"],
  ["committees",bi("Команда","Teams"),"M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20c0-3 2.5-5 6-5s6 2 6 5 M14 20c0-2.4 1.8-4.2 4.5-4.2 1.8 0 3.5.9 3.5 4.2"]
 ];
 return `<nav class="vdock" aria-label="${bi("Навигация","Navigation")}">${items.map(([path,name,icon])=>`<a class="${(cur===path||(path==="guide"&&cur==="peak"))?"active":""}" href="#/${path==="home"?"":path}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg><span>${name}</span></a>`).join("")}</nav>`;
}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("./sw.js").catch(()=>{});


function pageTravel() {
  if(evTag==="open" && !S.events.some(function(e){return byPeriod(e)==="all" && stillOpen(e);})) evTag="all";
  var period = evTag==="past" || evTag==="plans" ? evTag : "all";
  var all = sortedEvents(), tags = [];
  var upcoming = period==="all" ? all : S.events.filter(function(e){return byPeriod(e)==="all";});
  var periods = ["all","open","plans","past"].map(function(t){
    var n = t==="all" ? upcoming.length : t==="open" ? upcoming.filter(stillOpen).length : S.events.filter(function(e){return byPeriod(e)===t;}).length;
    return n ? '<button class="fchip" data-tag="'+t+'" aria-pressed="'+(evTag===t)+'">'+esc(tr("tag_"+t))+' <em>'+n+'</em></button>' : "";
  }).join("");
  TAGS_ORDER.forEach(function (t) { if (all.some(function (e) { return e.tag === t; })) tags.push(t); });
  if (all.some(function (e) { return e.online; })) tags.push("online");
  if (tags.indexOf(evTag) < 0 && !["all","past","plans","open"].includes(evTag)) evTag = "all";
  var shown = all.filter(function (e) { return (evTag===period || (evTag==="open" ? stillOpen(e) : evTag==="online" ? e.online : e.tag===evTag)) && matchNerpaFilter(e, nerpaFilter); });
  var chips = periods + (period==="all" ? tags.map(function (t) {
    var n = t === "all" ? all.length : all.filter(function (e) { return t === "online" ? e.online : e.tag === t; }).length;
    return '<button type="button" class="fchip" data-tag="' + t + '" aria-pressed="' + (evTag === t) + '">' + esc(tr("tag_" + t)) + ' <em>' + n + '</em></button>';
  }).join("") : "");
  return voyagePage(shown,chips) +
    '<div class="card portal-note" style="margin-top:26px"><div><h3>' + esc(tr("t_note_h")) + '</h3><p>' + esc(tr("t_note")) + ' <span id="portal-date">'+esc(feedDate().replace(/\.$/, ""))+'</span>.</p>' +
    '<p style="margin-top:12px"><a class="btn line" href="https://my.estiem.org/events" target="_blank" rel="noopener">' + esc(tr("t_portal")) + '</a></p></div>' +
    '<img class="portal-stamp" src="img/brand/compass-stamp.svg" alt=""></div></div></section></div>';
}

function pageCommittees() {
  var K = S.committees, ks = Object.keys(K);
  var arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var pillMap = { cr: "CR · Corporate Relations", hr: "HR · Human Resources", media: "Media · ESTIEM" };
  var icPaths = {
    handshake: '<path d="m11 17 2 2a1 1 0 0 0 1.4 0l4.6-4.6a2 2 0 0 0 0-2.8L16 8.6a2 2 0 0 0-2.8 0L11 10.8"/><path d="m2 12 4.6-4.6a2 2 0 0 1 2.8 0l2.1 2.1"/><path d="m7 17 2 2a1 1 0 0 0 1.4 0l.6-.6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.74"/>',
    spark: '<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',
    cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'
  };
  var icGroups = {
    cr: ["handshake", "mail", "mic"],
    hr: ["users", "spark", "chat"],
    media: ["phone", "cam", "layers"]
  };
  var floatLayers = {
    cr: [
      ["cr-briefcase.webp", "cq-sway1", 60.952, 13.333, 16.905, 21.27],
      ["cr-chart.webp", "cq-float1", 63.452, 68.889, 11.429, 12.063],
      ["cr-orb1.webp", "cq-orb1", 25.0, 23.968, 5.238, 7.143],
      ["cr-orb2.webp", "cq-orb2", 56.905, 11.27, 3.452, 4.603],
      ["cr-orb3.webp", "cq-orb3", 26.071, 74.286, 5.119, 6.667]
    ],
    hr: [
      ["hr-chat.webp", "cq-float2", 12.5, 29.206, 12.143, 13.651],
      ["hr-heart.webp", "cq-pulse1", 75.595, 20.794, 11.786, 13.81],
      ["hr-sparkles.webp", "cq-spark", 42.976, 15.397, 14.524, 11.587]
    ],
    media: [
      ["media-play.webp", "cq-float3", 36.071, 11.587, 10.952, 14.603],
      ["media-cam.webp", "cq-float1", 78.81, 45.238, 11.071, 10.952],
      ["media-mic.webp", "cq-sway3", 70.595, 60.0, 12.738, 27.46],
      ["media-phone.webp", "cq-float4", 10.238, 50.794, 21.667, 38.413]
    ]
  };
  var rows = ks.map(function (k, i) {
    var c = K[k], does = LA(c.does || []).slice(0, 3), hd = c.head || {}, nm = L(hd.name || { ru: "", en: "" });
    var short = L(c.title).split(/\s[—-]\s/).pop();
    var pill = pillMap[k] || L(c.title);
    var icons = icGroups[k] || ["spark", "chat", "layers"];
    var scene = floatLayers[k]
      ? '<div class="cq-scene">' +
          '<img class="cq-base" src="img/committees/' + k + '-base.webp" alt="" loading="lazy">' +
          floatLayers[k].map(function (f) {
            return '<img class="cq-fl ' + f[1] + '" src="img/committees/' + f[0] + '" alt="" loading="lazy" style="left:' + f[2] + '%;top:' + f[3] + '%;width:' + f[4] + '%;height:' + f[5] + '%">';
          }).join("") +
        '</div>'
      : '<img src="img/committees/' + k + '-card.webp" alt="" loading="lazy">';
    return '<a class="cq cq-' + k + '" href="#/committees/' + k + '" style="--i:' + i + '">' +
      '<div class="cq-tx">' +
        '<span class="cq-pill">' + esc(pill) + '</span>' +
        '<h2>' + esc(short) + '</h2>' +
        '<h3>' + esc(L(c.tagline)) + '</h3>' +
        '<ul>' + does.map(function (x, j) {
          var ik = icons[j % icons.length];
          return '<li><svg class="cq-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icPaths[ik] + '</svg><span>' + esc(x) + '</span></li>';
        }).join("") + '</ul>' +
        '<div class="cq-ft">' + (hd.photo ? '<img src="' + esc(hd.photo) + '" alt="' + esc(nm) + '" loading="lazy">' : "") +
          '<span><small>' + esc(L({ ru: "Руководитель", en: "Head" })) + '</small><b>' + esc(nm || tr("c_head_none")) + '</b></span>' +
          '<em class="cq-go">' + esc(tr("c_open")) + ' ' + arrow + '</em>' +
        '</div>' +
      '</div>' +
      '<div class="cq-av">' + scene + '</div>' +
    '</a>';
  }).join("");
  return '<section class="cp-s"><div class="wrap"><header class="cp-top"><small>ESTIEM · LG Saint Petersburg</small><h1>' + esc(tr("c_h")) + '</h1><p>' + esc(tr("c_lead")) + '</p></header><div class="cq-l">' + rows + '</div></div></section>';
}

function cmIcon(k) {
  var P = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    join: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M19 8v6M16 11h6"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    spark: '<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2.5-2.5a5 5 0 0 0-7-7l-1.4 1.4"/><path d="M14 11a5 5 0 0 0-7.5-.5L4 13a5 5 0 0 0 7 7l1.4-1.4"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    dl: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.74"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'
  };
  return '<svg class="cm-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || "") + '</svg>';
}

function pageCommittee(key) {
  var c = S.committees[key];
  if (!c) return pageCommittees();
  var palette = {
    cr: { main: "#df7d14", soft: "#fff1e0" },
    hr: { main: "#1c6648", soft: "#e4f4ec" },
    media: { main: "#18458c", soft: "#e8f0fc" }
  };
  var pal = palette[key] || { main: c.tint || "#1c6648", soft: "#e4f4ec" };
  var h = c.head || {}, nm = L(h.name || { ru: "", en: "" });
  var abbr = c.abbr === "M" ? "Media" : c.abbr;
  var headRole = L({ ru: "Глава " + abbr, en: abbr + " Head" });
  var tabs = Object.keys(S.committees).map(function (k) {
    var ck = S.committees[k];
    var on = k === key;
    return '<a class="' + (on ? 'on' : '') + '" href="#/committees/' + esc(k) + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(L(ck.title)) + '</a>';
  }).join("");
  var doesIcons = ["target", "doc", "users", "trend"];
  var gainIcons = ["chat", "link", "spark", "check"];
  var doesList = LA(c.does).map(function (x, i) {
    return '<li><span class="cm-li-ic">' + cmIcon(doesIcons[i % doesIcons.length]) + '</span><span>' + esc(x) + '</span></li>';
  }).join("");
  var gainList = LA(c.gain).map(function (x, i) {
    return '<li><span class="cm-li-ic">' + cmIcon(gainIcons[i % gainIcons.length]) + '</span><span>' + esc(x) + '</span></li>';
  }).join("");
  var socNames = { telegram: "Telegram", vk: "ВКонтакте", instagram: "Instagram", tiktok: "TikTok" };
  var socLinks = ["telegram", "vk", "instagram", "tiktok"].filter(function (k) { return S.socials[k]; }).map(function (k) {
    return '<a class="cm-soc ' + k + '" href="' + esc(S.socials[k]) + '" target="_blank" rel="noopener">' + ICONS[k] + '<span>' + socNames[k] + '</span></a>';
  }).join("");
  var docs = (c.docs || []).map(function (d) {
    var tp = String(d.type || "FILE").toUpperCase();
    var cls = tp === "XLSX" || tp === "XLS" ? "is-xls" : tp === "PPTX" || tp === "PDF" ? "is-ppt" : "is-doc";
    return '<div class="cm-doc-card">' +
      '<div class="cm-doc-top">' +
        '<span class="cm-doc-badge ' + cls + '">' + esc(tp) + '</span>' +
        '<div class="cm-doc-txt"><b>' + esc(L(d.title)) + '</b><p>' + esc(L(d.desc)) + '</p></div>' +
      '</div>' +
      '<a class="cm-dl" href="' + esc(d.file) + '" download>' + cmIcon("dl") + '<span>' + esc(bi("Скачать ", "Download ")) + esc(tp) + '</span></a>' +
    '</div>';
  }).join("");
  var headAvatar = h.photo
    ? '<img src="' + esc(h.photo) + '" alt="' + esc(nm) + '" loading="lazy">'
    : '<span class="cm-head-fb">' + esc((nm || abbr).slice(0, 2).toUpperCase()) + '</span>';
  var tgHref = h.handle ? 'https://t.me/' + encodeURIComponent(h.handle) : (S.socials.telegram || "#");
  var ctaLabel = h.handle ? bi("Написать главе / Вступить", "Message head / Join") : bi("Вступить в комитет", "Join committee");

  return '<section class="cm-stage cm-k-' + esc(key) + '" style="--t:' + esc(pal.main) + ';--ts:' + esc(pal.soft) + '">' +
    '<div class="wrap">' +
      '<div class="cm-bar">' +
        '<div class="cm-bar-top">' +
          '<span class="cm-bar-lbl">' + esc(bi("Комитеты LG Saint Petersburg:", "LG Saint Petersburg committees:")) + '</span>' +
          '<a class="cm-back" href="#/committees">← ' + esc(bi("Все комитеты", "All committees")) + '</a>' +
        '</div>' +
        '<nav class="cm-tabs" aria-label="' + esc(bi("Выбор комитета", "Choose committee")) + '">' + tabs + '</nav>' +
      '</div>' +
      '<article class="cm-sheet">' +
        '<div class="cm-accent-top" aria-hidden="true"></div>' +
        '<header class="cm-head">' +
          '<div class="cm-av-wrap"><img class="cm-av" src="img/committees/' + esc(key) + '-card.webp" alt=""></div>' +
          '<div class="cm-head-tx">' +
            '<span class="cm-badge">' + esc(bi("КОМИТЕТ", "COMMITTEE")) + '</span>' +
            '<h1>' + esc(L(c.title)) + '</h1>' +
            '<p>' + esc(L(c.tagline)) + ' · ESTIEM LG Saint Petersburg</p>' +
          '</div>' +
        '</header>' +
        '<div class="cm-bento">' +
          '<div class="cm-col">' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("info") + '<span>' + esc(tr("c_about")) + '</span></h3>' +
              '<p class="cm-text">' + esc(L(c.about)) + '</p>' +
            '</div>' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("join") + '<span>' + esc(tr("c_join")) + '</span></h3>' +
              '<p class="cm-text">' + esc(tr("c_join_p")) + '</p>' +
              '<a class="cm-cta" href="' + esc(tgHref) + '" target="_blank" rel="noopener">' + cmIcon("chat") + '<span>' + esc(ctaLabel) + '</span></a>' +
              '<div class="cm-socs">' + socLinks + '</div>' +
            '</div>' +
            '<div class="cm-card cm-head-card">' +
              '<h3>' + esc(bi("Глава комитета", "Committee head")) + '</h3>' +
              '<div class="cm-head-row">' +
                '<div class="cm-head-ph">' + headAvatar + '</div>' +
                '<div class="cm-head-info">' +
                  '<b>' + esc(nm || tr("c_head_none")) + ' <small>— ' + esc(headRole) + '</small></b>' +
                  (h.handle ? '<a href="https://t.me/' + esc(h.handle) + '" target="_blank" rel="noopener">@' + esc(h.handle) + ' ↗</a>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="cm-col">' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("case") + '<span>' + esc(tr("c_does")) + '</span></h3>' +
              '<ul class="cm-list">' + doesList + '</ul>' +
            '</div>' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("spark") + '<span>' + esc(tr("c_gain")) + '</span></h3>' +
              '<ul class="cm-list">' + gainList + '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="cm-col">' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("folder") + '<span>' + esc(bi("Документы и шаблоны", "Documents & templates")) + '</span></h3>' +
              (docs || '<div class="cm-doc-empty">' + esc(bi("Скоро здесь появятся шаблоны и материалы комитета.", "Templates and materials for this committee are coming soon.")) + '</div>') +
            '</div>' +
            '<div class="cm-card">' +
              '<h3>' + cmIcon("link") + '<span>' + esc(tr("c_useful")) + '</span></h3>' +
              '<ul class="cm-ul">' + S.useful.map(function (u) {
                return '<li><a href="' + esc(u.url) + '" target="_blank" rel="noopener">' + esc(L(u.title)) + ' ↗</a></li>';
              }).join("") + '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>' +
    '</div>' +
  '</section>';
}
function committeeFold() {
  var sec = $("#cf"); if (!sec || route().page !== "committees") return;
  var r = sec.getBoundingClientRect(), vh = window.innerHeight, p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
  sec.style.setProperty("--p", p.toFixed(3));
  sec.classList.toggle("open", p > 0.18);
}
window.addEventListener("scroll", function () { if (route().page === "committees") requestAnimationFrame(committeeFold); }, { passive: true });
window.addEventListener("resize", committeeFold);

function pagePartners() {
  var cr = (S.committees && S.committees.cr) || {};
  var head = cr.head || {};
  var headName = L(head.name || { ru: "Комитет CR", en: "CR Committee" });
  var tgDirect = head.handle ? "https://t.me/" + esc(head.handle) : (S.socials && S.socials.telegram) || "https://t.me/estiemspb";
  var icons = [
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5"/>',
    '<path d="M4 19h16 M6 16V9 M12 16V5 M18 16v-4"/>',
    '<path d="M12 2a7 7 0 0 1 7 7c0 3.2-2.2 5.4-4 7v2H9v-2c-1.8-1.6-4-3.8-4-7a7 7 0 0 1 7-7z M9.5 21h5"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18"/>',
    '<path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0z M4 20c1.4-3.3 4.3-5 8-5s6.6 1.7 8 5"/>'
  ];
  var fmtCards = [1, 2, 3, 4, 5].map(function (i) {
    return '<article class="pr-fcard"><div class="pr-fhead"><span class="pr-num">0' + i + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[i - 1] + '</svg></div><p>' + esc(tr("p" + i)) + '</p></article>';
  }).join("");
  return '<section class="pr-hero"><div class="wrap pr-hin">' +
    '<div class="pr-hcopy">' +
      '<small class="kicker-mono">CORPORATE RELATIONS · LG SAINT PETERSBURG</small>' +
      '<h1>' + esc(tr("p_h")) + '</h1>' +
      '<p class="pr-lead">' + esc(tr("p_lead")) + '</p>' +
      '<div class="pr-hacts"><a class="btn pri" href="' + tgDirect + '" target="_blank" rel="noopener">' + esc(bi("Написать в CR", "Message CR team")) + ' ↗</a><a class="btn line" href="#/committees/cr">' + esc(bi("О комитете CR", "About CR committee")) + '</a></div>' +
    '</div>' +
    '<div class="pr-hart"><img src="img/brand/partners-hero.svg" alt=""></div>' +
  '</div></section>' +
  '<section class="blk pr-metrics"><div class="wrap"><div class="pr-mgrid">' +
    '<div class="pr-m"><b>СПбГЭУ</b><span>' + esc(bi("университетская база в Петербурге", "university base in St Petersburg")) + '</span></div>' +
    '<div class="pr-m"><b>' + netCities() + '</b><span>' + esc(bi("локальных групп в сети", "local groups in network")) + '</span></div>' +
    '<div class="pr-m"><b>' + (S.network || []).length + '</b><span>' + esc(bi("стран-участниц ESTIEM", "ESTIEM countries")) + '</span></div>' +
    '<div class="pr-m"><b>10 000+</b><span>' + esc(bi("студентов менеджмента и инженерии", "IEM students across Europe")) + '</span></div>' +
  '</div></div></section>' +
  '<section class="blk"><div class="wrap"><div class="sec-hd"><div><small class="kicker-mono">FORMATS</small><h2>' + esc(tr("p_form_h")) + '</h2></div></div>' +
    '<div class="pr-fgrid">' + fmtCards + '</div></div></section>' +
  '<section class="blk alt"><div class="wrap"><div class="sec-hd"><div><small class="kicker-mono">EXPERIENCE</small><h2>' + esc(tr("pa_h")) + '</h2><p class="lead">' + esc(tr("pa_p")) + '</p></div></div>' +
    '<div class="partners">' +
    (S.partners || []).map(function (x) {
      return '<div class="pcard"><b>' + esc(x.name) + '</b><img src="' + esc(x.logo) + '" alt="' + esc(x.name) + '" onload="this.previousSibling.style.display=\'none\'" onerror="this.remove()"></div>';
    }).join("") + '</div></div></section>' +
  '<section class="blk"><div class="wrap"><div class="pr-contact">' +
    '<div class="pr-ccopy"><small class="kicker-mono">DIRECT CONTACT</small><h2>' + esc(bi("Обсудим совместный проект?", "Let’s discuss a partnership")) + '</h2>' +
    '<p>' + esc(bi("Расскажите о задаче компании — подберём формат от кейс-чемпионата и воркшопа до бренда работодателя среди студентов СПбГЭУ.", "Tell us about your goal — from a case championship or workshop to employer branding with SPbGEU students.")) + '</p>' +
    '<div class="pr-cbtns"><a class="btn pri" href="' + tgDirect + '" target="_blank" rel="noopener">' + (head.handle ? "@" + esc(head.handle) : "Telegram") + ' ↗</a>' +
    '<a class="btn line" href="' + esc((S.socials && S.socials.telegram) || "https://t.me/estiemspb") + '" target="_blank" rel="noopener">@estiemspb ↗</a></div></div>' +
    '<div class="pr-cperson">' + (head.photo ? '<img src="' + esc(head.photo) + '" alt="' + esc(headName) + '" decoding="async">' : '') +
      '<div><small>' + esc(bi("Руководитель CR", "Head of CR")) + '</small><strong>' + esc(headName) + '</strong><span>ESTIEM LG Saint Petersburg</span></div></div>' +
  '</div></div></section>';
}


/* ---------- итоги года (как Spotify Wrapped) ---------- */
function wrSlides() {
  var W = S.wrapped, out = [];
  function nn(n, big, cls) { return '<div class="' + cls + '" data-to="' + n + '" data-fmt="1">0</div>'; }
  (W.slides || []).forEach(function (s) {
    var k = s.kicker ? '<div class="wr-k">' + esc(L(s.kicker)) + '</div>' : "", h = "";
    if (s.type === "intro") h = '<div class="wr-k">ESTIEM LG SPb</div><div class="wr-huge">' + esc(W.year) + '</div><div class="wr-big">Wrapped</div>' + (s.text ? '<p class="wr-p">' + esc(L(s.text)) + '</p>' : "");
    else if (s.type === "stat") h = k + (s.items || []).map(function (q) { return '<p class="wr-p">' + esc(L(q.text)) + '</p>' + nn(q.n, 0, q.size === "big" ? "wr-big" : "wr-huge"); }).join("");
    else if (s.type === "attendance") {
      var counts = attendanceSnapshot.stats;
      h = k + '<p class="wr-p">' + bi("Онлайн-событий", "Online events") + '</p>' + nn(counts.online.events, 0, "wr-big") +
        '<p class="wr-p">' + bi("Офлайн-событий", "In-person events") + '</p>' + nn(counts.offline.events, 0, "wr-big") +
        '<p class="wr-p">LG Travels</p>';
    }
    else if (s.type === "bars") {
      var mx = Math.max.apply(null, s.items.map(function (q) { return q.n; }));
      h = k + '<div class="wr-bars">' + s.items.map(function (q, i) { return '<div class="wr-bar" style="--w:' + Math.round(q.n / mx * 100) + '%;--d:' + (i * 0.15) + 's"><span>' + esc(q.name) + '</span><i></i><b data-to="' + q.n + '" data-fmt="1">0</b></div>'; }).join("") + '</div>' +
        (s.text ? '<p class="wr-p">' + esc(L(s.text)) + ' <b data-to="' + s.n + '" data-fmt="1">0</b></p>' : "");
    }
    else if (s.type === "quote") h = k + '<div class="wr-quote">' + esc(L(s.title)) + '</div>' + nn(s.n, 0, "wr-big") + '<p class="wr-p">' + esc(L(s.unit || "")) + '</p>';
    else if (s.type === "award") h = '<div class="wr-k">' + esc(tr("wr_award")) + '</div><div class="wr-aw">' + esc(L(s.cat)) + '</div><div class="wr-emoji">' + esc(s.emoji || "") + '</div><div class="wr-win">' + esc(L(s.winner)) + '</div><p class="wr-p">' + esc(L(s.text || "")) + '</p>';
    else if (s.type === "text") h = k + '<div class="wr-big">' + esc(L(s.title)) + '</div><p class="wr-p">' + esc(L(s.text || "")) + '</p>';
    else if (s.type === "outro") h = '<div class="wr-big">' + esc(L(s.title)) + '</div><p class="wr-p">' + esc(L(s.text || "")) + '</p><div class="soc-row wr-soc">' + socials() + '</div><button type="button" class="wr-again" data-wr="0">↺ ' + esc(tr("wr_again")) + '</button>';
    out.push({ bg: s.bg || "g1", html: h });
  });
  return out;
}
function pageWrapped() {
  var sl = wrSlides(), W = S.wrapped;
  return '<section class="wr-page"><div class="wr-bgfx" aria-hidden="true"></div><div class="wr" id="wr" tabindex="0">' +
    '<div class="wr-prog">' + sl.map(function () { return '<span><i></i></span>'; }).join("") + '</div>' +
    sl.map(function (s, i) { return '<div class="wr-s ' + s.bg + (i === 0 ? " on" : "") + '">' + s.html + '</div>'; }).join("") +
    '<button type="button" class="wr-x" data-wr-close aria-label="' + esc(L({ ru: "Закрыть", en: "Close" })) + '" title="' + esc(L({ ru: "Закрыть (Esc)", en: "Close (Esc)" })) + '">×</button>' +
    '<button type="button" class="wr-nav l" data-wr="prev" aria-label="←"></button><button type="button" class="wr-nav r" data-wr="next" aria-label="→"></button>' +
    (W.music ? '<button type="button" class="wr-mute" id="wr-mute" aria-label="music">🔊</button>' : "") +
    '<div class="wr-hint">' + esc(tr("wr_hint")) + '</div></div></section>';
}
var wrState = { i: 0, t: 0, key: null, au: null };
function wrClose() { if (wrState.au) { try { wrState.au.pause(); } catch (e) {} } location.hash = "#/"; }
function wrappedInit() {
  if (wrState.t) { clearTimeout(wrState.t); wrState.t = 0; }
  if (wrState.key) { document.removeEventListener("keydown", wrState.key); wrState.key = null; }
  if (wrState.au && route().page !== "wrapped") { wrState.au.pause(); }
  var root = $("#wr"); if (!root || route().page !== "wrapped") return;
  var W0 = S.wrapped, au = null, muted = false;
  if (W0.music) {
    au = wrState.au && wrState.au.getAttribute("data-src") === W0.music ? wrState.au : new Audio(W0.music);
    au.setAttribute("data-src", W0.music); au.loop = true; au.volume = W0.musicVolume == null ? 0.5 : W0.musicVolume; wrState.au = au;
    au.addEventListener("error", function () { var mb = $("#wr-mute"); if (mb) mb.hidden = true; });
    var start = function () { if (!muted && au.paused) { var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); } };
    start();
    root.addEventListener("click", start); document.addEventListener("keydown", start, { once: true });
    var mbtn = $("#wr-mute");
    if (mbtn) mbtn.addEventListener("click", function (e) { e.stopPropagation(); muted = !muted; mbtn.textContent = muted ? "🔇" : "🔊"; if (muted) au.pause(); else start(); });
  }
  var slides = [].slice.call(root.querySelectorAll(".wr-s")), bars = [].slice.call(root.querySelectorAll(".wr-prog span")), n = slides.length, DUR = (W0.seconds == null ? 6.5 : W0.seconds) * 1000;
  function count(el) {
    var to = +el.dataset.to, fmt = el.dataset.fmt === "1", t0 = performance.now();
    function out(v) { return fmt ? nf(v) : String(v); }
    if (REDUCED) { el.textContent = out(to); return; }
    (function st(t) { var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = out(Math.round(to * e)); if (p < 1 && el.isConnected) requestAnimationFrame(st); })(t0);
  }
  function go(i) {
    i = Math.max(0, Math.min(n - 1, i)); wrState.i = i;
    clearTimeout(wrState.t);
    slides.forEach(function (s, k) { s.classList.toggle("on", k === i); s.classList.toggle("off", k < i); });
    bars.forEach(function (b, k) { b.className = k < i ? "done" : k === i ? "run" : ""; b.firstChild.style.animationDuration = DUR + "ms"; });
    [].forEach.call(slides[i].querySelectorAll("[data-to]"), count);
    if (i < n - 1 && !REDUCED && DUR > 0) wrState.t = setTimeout(function () { go(i + 1); }, DUR);
  }
  root.addEventListener("click", function (e) {
    if (e.target.closest("[data-wr-close]")) { e.stopPropagation(); wrClose(); return; }
    var b = e.target.closest("[data-wr]"); if (!b) return;
    var v = b.dataset.wr; go(v === "next" ? wrState.i + 1 : v === "prev" ? wrState.i - 1 : +v);
  });
  wrState.key = function (e) { if (route().page !== "wrapped") return; if (e.key === "Escape") { wrClose(); return; } if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(wrState.i + 1); } else if (e.key === "ArrowLeft") go(wrState.i - 1); };
  document.addEventListener("keydown", wrState.key);
  go(0);
}

/* ---------- мерч ---------- */
function pageMerch() {
  var M = S.merch || { items: [] }, items = M.items;
  var mq = esc(tr("mh_mq"));
  var h = '<section class="mh"><div class="mh-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap mh-in">' +
    '<span class="mh-k">' + esc(tr("mh_k")) + '</span>' +
    '<h1 class="mh-t"><span class="ln"><em>' + esc(tr("mh_t1")) + '</em></span><span class="ln"><em>' + esc(tr("mh_t2")) + '</em></span></h1>' +
    '<p class="mh-p">' + esc(tr("mh_p")) + '</p>' +
    '<a class="mh-cta" href="#mh-list" data-mscroll>' + esc(tr("mh_cta")) + ' <span>↓</span></a>' +
    '<div class="mh-hero">' + items.slice(0, 3).map(function (x, n) { return '<img class="mh-f f' + n + '" src="' + esc(x.img) + '" alt="' + esc(L(x.name)) + '" data-par="' + (n + 1) + '">'; }).join("") + '</div>' +
    '</div></section>' +
    '<div class="mh-mq" aria-hidden="true"><div class="mh-track">' + [0, 1, 2, 3].map(function () { return '<span>' + mq + mq + '</span>'; }).join("") + '</div></div>' +
    '<section class="mh-list" id="mh-list"><div class="wrap">' +
    items.map(function (x, n) {
      return '<article class="mp rv' + (n % 2 ? " alt" : "") + '" style="--c:' + esc(x.color) + '">' +
        '<div class="mp-img" data-tilt><div class="mp-blob"></div><img src="' + esc(x.img) + '" alt="' + esc(L(x.name)) + '" loading="lazy"><span class="mp-tag">' + esc(L(x.tag)) + '</span></div>' +
        '<div class="mp-b"><div class="mp-n">0' + (n + 1) + ' / 0' + items.length + '</div><div class="mp-kind">' + esc(L(x.kind)) + '</div>' +
        '<h2>' + esc(L(x.name)) + '</h2><p>' + esc(L(x.desc)) + '</p>' +
        '<div class="mp-row"><div class="mp-price"><b data-to="' + x.price + '">' + x.price + '</b> ' + esc(tr("mh_cur")) + '</div>' +
        '<a class="mp-buy" href="' + esc(M.contact) + '" target="_blank" rel="noopener">' + esc(tr("mh_buy")) + '</a></div>' +
        '<div class="mp-note">' + esc(tr("mh_note")) + '</div></div></article>';
    }).join("") +
    '</div></section>';
  return h;
}
var merchObs = null, merchRaf = 0, merchScrollFn = null;
function merchInit() {
  if (merchObs) { merchObs.disconnect(); merchObs = null; }
  if (merchRaf) { cancelAnimationFrame(merchRaf); merchRaf = 0; }
  if (merchScrollFn) { window.removeEventListener("scroll", merchScrollFn); merchScrollFn = null; }
  if (route().page !== "merch") { document.body.classList.remove("mh-on"); return; }
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  function count(el) {
    var to = +el.dataset.to; if (REDUCED) { el.textContent = to; return; }
    var t0 = performance.now();
    (function st(t) { var p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1 && el.isConnected) requestAnimationFrame(st); })(t0);
  }
  function show(el) { el.classList.add("in"); [].forEach.call(el.querySelectorAll("[data-to]"), count); }
  if (!("IntersectionObserver" in window) || REDUCED) rv.forEach(show);
  else {
    merchObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); merchObs.unobserve(e.target); } }); }, { threshold: 0.18 });
    rv.forEach(function (el) { merchObs.observe(el); });
  }
  document.body.classList.add("mh-on");
  if (REDUCED) return;
  /* параллакс героя и наклон карточек */
  var par = [].slice.call(document.querySelectorAll("[data-par]"));
  function onScroll() {
    merchRaf = 0;
    var y = window.scrollY;
    par.forEach(function (p) { p.style.setProperty("--py", (-y * 0.06 * (+p.dataset.par)).toFixed(1) + "px"); });
  }
  merchScrollFn = function () { if (route().page === "merch" && !merchRaf) merchRaf = requestAnimationFrame(onScroll); };
  window.addEventListener("scroll", merchScrollFn, { passive: true });
  [].forEach.call(document.querySelectorAll("[data-tilt]"), function (el) {
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = "perspective(900px) rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg) scale(1.02)";
    });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; });
  });
}

/* ---------- расписание ---------- */
var cal = null;
var PALETTE = ["#1d4e9e", "#c2570c", "#14803c", "#6b3fa0", "#b3261e"];
function pad(n) { return (n < 10 ? "0" : "") + n; }
function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function evEnd(e) { return e.end || e.start; }
function evState(e, today) { return evEnd(e) < today ? "past" : (e.start <= today ? "now" : "soon"); }
function evColor(e) { var i = S.schedule.indexOf(e); return e.color || PALETTE[(i < 0 ? 0 : i) % PALETTE.length]; }
function locale() { return lang === "ru" ? "ru-RU" : "en-GB"; }
function fmtDay(iso, withYear) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString(locale(), { day: "numeric", month: "long", year: withYear ? "numeric" : undefined, timeZone: "UTC" });
}
function evDates(e) {
  if (!e.end || e.end === e.start) return fmtDay(e.start, true);
  return fmtDay(e.start, e.start.slice(0, 4) !== e.end.slice(0, 4)) + " – " + fmtDay(e.end, true);
}
function evBadge(e) {
  var a = +e.start.slice(8), b = e.end ? +e.end.slice(8) : a;
  var day = (e.end && e.end !== e.start && e.end.slice(0,7)===e.start.slice(0,7)) ? a + "–" + b : String(a);
  var mon = new Date(e.start + "T00:00:00Z").toLocaleDateString(locale(), { month: "short", timeZone: "UTC" });
  return '<div class="edate" style="--c:' + evColor(e) + '"><b>' + day + '</b><span>' + esc(mon) + '</span></div>';
}
function evRow(e, today) {
  var s = evState(e, today);
  var title = '<button type="button" class="plink" data-pop="' + S.schedule.indexOf(e) + '">' + esc(L(e.title)) + '</button>';
  var meta = [evDates(e)];
  if (e.time) meta.push(esc(e.time));
  if (e.place) meta.push(esc(L(e.place)));
  return '<article data-local-id="'+S.schedule.indexOf(e)+'" class="erow ' + s + '">' + evBadge(e) +
    '<div class="ebody"><h3>' + title + '</h3><div class="emeta">' + meta.map(function (m) { return m; }).join(" · ") + '</div>' +
    (e.desc ? '<p>' + esc(L(e.desc)) + '</p>' : "") + '</div>' +
    '<span class="estate ' + s + '">' + esc(tr("s_" + s)) + '</span>' +
    (s === "past" ? "" : '<button type="button" class="ics-b" data-ics="' + S.schedule.indexOf(e) + '" title="' + esc(tr("ics_one")) + '">+ ' + esc(tr("ics_cal")) + '</button>') + '</article>';
}
function byStart(a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; }
function upcomingBlock() {
  var today = todayISO();
  var list = S.schedule.filter(function (e) { return evEnd(e) >= today; }).sort(byStart).slice(0, 3);
  if (!list.length) return "";
  return '<section class="blk alt"><div class="wrap"><h2>' + esc(tr("s_up_h")) + '</h2>' +
    '<div class="elist" style="margin-top:14px">' + list.map(function (e) { return evRow(e, today); }).join("") + '</div>' +
    '<p style="margin-top:16px"><a class="btn line" href="#/schedule">' + esc(tr("s_all")) + '</a></p></div></section>';
}
function creeperSvg() {
  var map = ["gGgGGgGg","GgGGGGgG","GKKGGKKG","GKKGGKKG","GGGKKGGG","GGKKKKGG","GgKKKKgG","GGKGGKGG"], col = { G: "#4caf3e", g: "#3a9a2e", K: "#10200e" }, r = "";
  map.forEach(function (row, y) { row.split("").forEach(function (c, x) { r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + col[c] + '"/>'; }); });
  return '<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
}
/* ---------- добавить в календарь (.ics) ---------- */
function icsBuild(list) { return window.estiemICS(list,lang); }
function icsDownload(list, name) {
  var blob = new Blob([icsBuild(list)], { type: "text/calendar;charset=utf-8" });
  var url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
document.addEventListener("click", function (e) {
  var hx = e.target.closest && e.target.closest("[data-hx]");
  if (hx) { var hk = hx.getAttribute("data-hx"); var bt = $(hk === "theme" ? "#b-dk" : "#b-" + hk); if (bt) bt.click(); return; }
  var sc = e.target.closest && e.target.closest("[data-scroll]");
  if (sc) { e.preventDefault(); var t = document.getElementById(sc.getAttribute("data-scroll")); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 70, behavior: "smooth" }); return; }
  var one = e.target.closest("[data-ics]");
  if (one) { var ev = S.schedule[+one.dataset.ics]; if (ev) icsDownload([ev], "estiem-event.ics"); return; }
  if (e.target.closest("[data-ics-all]")) {
    icsDownload(localSite.schedule.slice().sort(byStart), "estiem-spb-events.ics");
  }
});
function webcalUrl() { return location.protocol.indexOf("http") === 0 ? "webcal://" + location.host + location.pathname.replace(/[^\/]*$/, "") + "events.ics" : ""; }

function schedNext(today) {
  var e = S.schedule.filter(function (x) { return x.start >= today; }).sort(byStart)[0];
  if (!e) return "";
  var d = Math.round((Date.parse(e.start + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 864e5);
  var when = e.start <= today ? L({ ru: "идёт сейчас", en: "happening now" }) : L({ ru: "через " + d + " дн.", en: "in " + d + " d" });
  var ym = e.start.slice(0, 7);
  return '<button type="button" class="sk-next" data-pop="' + S.schedule.indexOf(e) + '" style="--c:' + evColor(e) + '"><i></i><span>' + esc(L({ ru: "Следующее", en: "Next" })) + '</span><b>' + esc(L(e.title)) + '</b><em>' + esc(fmtDay(e.start)) + ' · ' + esc(when) + '</em><u>→</u></button>';
}
function pzShort(m) { return new Date(Date.UTC(2026, m, 1)).toLocaleDateString(locale(), { month: "short", timeZone: "UTC" }).replace(/\./g, "").slice(0, 3).toUpperCase(); }
function faMonths(y, m, today) {
  var cnt = function (mm) { var a = y + "-" + pad(mm + 1) + "-01", b = y + "-" + pad(mm + 1) + "-31"; return S.schedule.filter(function (e) { return e.start <= b && evEnd(e) >= a; }).length; };
  var nowM = today.slice(0, 4) == y ? +today.slice(5, 7) - 1 : -1, out = "";
  for (var i = 0; i < 12; i++) {
    var n = pzShort(i), c = cnt(i);
    out += '<button type="button" data-calm="' + i + '" class="' + (i === m ? "on " : "") + (i === nowM ? "now " : "") + (c ? "has" : "") + '"><b>' + esc(n) + '</b>' + (c ? '<em>' + c + '</em>' : '') + '</button>';
  }
  return '<div class="sk-ms" role="group" aria-label="' + esc(L({ ru: "Месяцы", en: "Months" })) + '">' + out + '</div>';
}
var schedView = "cal";
function archiveLink() {
  return '<a class="archive-link" href="#/schedule/archive">'+esc(L({ru:"Архив группы",en:"Group archive"}))+' <span aria-hidden="true">→</span></a>';
}
function pageArchive() {
  var items = S.schedule.filter(function(e){return e.archive && evEnd(e)<todayISO();}).sort(function(a,b){return byStart(b,a);});
  var last="";
  var body=items.map(function(e){
    var year=e.start.slice(0,4);
    var heading=last!==year?'<h2>'+year+'</h2>':"";
    last=year;
    var name=esc(L(e.title)),date=e.end?fmtRange(e.start,e.end):fmtDay(e.start,true);
    var title='<button type="button" class="plink" data-pop="'+S.schedule.indexOf(e)+'">'+name+'</button>';
    return heading+'<article data-local-id="'+S.schedule.indexOf(e)+'" class="archive-item"><div><time datetime="'+e.start+'">'+esc(date)+'</time><span>'+esc(e.place?L(e.place):L({ru:"Санкт-Петербург",en:"Saint Petersburg"}))+'</span></div>'+
      '<div><h3>'+title+'</h3><p>'+esc(L(e.desc))+'</p></div></article>';
  }).join("");
  return '<div class="sk-hero"><div class="wrap"><h1>'+esc(L({ru:"Архив группы",en:"Group archive"}))+'</h1><p>'+
    esc(L({ru:"Избранные встречи петербургской группы за 2025–2026 годы.",en:"Selected meetings of LG Saint Petersburg in 2025 and 2026."}))+
    '</p><a class="archive-link" href="#/schedule">← '+esc(tr("s_h"))+'</a></div></div><section class="archive-section"><div class="wrap">'+
    body+'</div></section>';
}

function pageSchedule() {
  var today = todayISO();
  if (!cal) cal = { y: +today.slice(0, 4), m: +today.slice(5, 7) - 1 };
  var y = cal.y, m = cal.m, mcOn = (m === 0 && schedView === "cal");
  var first = new Date(Date.UTC(y, m, 1));
  var off = (first.getUTCDay() + 6) % 7;
  var dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  var cells = [], i, d;
  for (i = 0; i < off; i++) cells.push(0);
  for (d = 1; d <= dim; d++) cells.push(d);
  while (cells.length % 7) cells.push(0);
  var title = first.toLocaleDateString(locale(), { month: "long", year: "numeric", timeZone: "UTC" });
  title = title.charAt(0).toUpperCase() + title.slice(1);
  var wd = T[lang].wd;
  var grid = wd.map(function (w) { return '<div class="cw">' + esc(w) + '</div>'; }).join("") +
    cells.map(function (day, idx) {
      if (!day) return '<div class="cd blank">' + (mcOn ? '<i class="zb z' + (idx % 3) + '"></i>' : "") + '</div>';
      var iso = y + "-" + pad(m + 1) + "-" + pad(day);
      var evs = S.schedule.filter(function (e) { return e.start <= iso && iso <= evEnd(e); });
      var inner = evs.map(function (e) {
        var label = (iso === e.start || idx % 7 === 0 || day === 1) ? esc(L(e.title)) : "";
        return '<button type="button" data-pop="'+S.schedule.indexOf(e)+'" aria-label="' + esc(L(e.title)) + '" class="chip' + (evEnd(e) < today ? " past" : "") + '" style="--c:' + evColor(e) + '" title="' + esc(L(e.title)) + '">' + label + '</button>';
      }).join("");
      var ore = "";
      if (mcOn) {
        var rw = Math.floor(idx / 7), nr = cells.length / 7;
        ore = rw === 0 ? " gr" : rw === 1 ? " di" : rw === nr - 1 && nr >= 5 ? " bd" : rw >= nr - 2 && nr >= 5 ? " ds" : " st";
        var hh = (day * 13 + rw * 7) % 11;
        if (ore === " st") ore += hh === 1 ? " o-coal" : hh === 5 ? " o-iron" : "";
        else if (ore === " ds") ore += hh === 3 ? " o-dia" : hh === 7 ? " o-red" : hh === 1 ? " o-gold" : hh === 9 ? " o-lap" : "";
        else if (ore === " bd") ore += "";
      }
      return '<div class="cd' + ore + (iso === today ? " today" : "") + (evs.length ? " ev" : "") + '"' + (evs.length ? ' title="' + esc(evs.map(function (e) { return L(e.title); }).join(" · ")) + '"' : "") + ' style="--w:' + (((idx % 7) + Math.floor(idx / 7)) * 0.05).toFixed(2) + 's' + (evs.length ? ';--c:' + evColor(evs[0]) : "") + '"' + '><span class="n">' + day + '</span>' + inner + '</div>';
    }).join("");
  var mStart = y + "-" + pad(m + 1) + "-01", mEnd = y + "-" + pad(m + 1) + "-" + pad(dim);
  var list = S.schedule.filter(function (e) { return e.start <= mEnd && evEnd(e) >= mStart; }).sort(byStart);
  var mc = mcOn;
  var banner = mc ? '<div class="mc-ban"><div class="mc-row">' + creeperSvg() + '<h2 class="mc-logo"><b>ESTIEM</b><br>MINECRAFT</h2>' + creeperSvg() + '</div><div class="mc-sub">' + esc(title.toUpperCase()) + '</div></div>' : "";
  return '<div class="sk-hero"><div class="wrap"><small>ESTIEM LG SAINT PETERSBURG</small><h1>' + esc(tr("s_h")) + '</h1><p>' + esc(tr("s_lead")) + '</p>' + schedNext(today) + archiveLink() + '</div></div>' +
    '<section class="blk' + (mc ? " mc" : " sk-sec") + '"><div class="wrap">' + banner +
      '<div class="cal-head"><button class="btn line" type="button" data-cal="-1" aria-label="' + esc(tr("s_prev")) + '">←</button>' +
        '<h2>' + (mc ? esc(title) : '<span>' + esc(title.split(" ")[0]) + '</span> <em>' + y + '</em>') + '</h2>' +
        '<button class="btn line" type="button" data-cal="1" aria-label="' + esc(tr("s_next")) + '">→</button>' +
        '<button class="btn line" type="button" data-cal="0">' + esc(tr("s_today")) + '</button></div>' + (mc ? "" : faMonths(y, m, today)) +
      '<div class="ics-bar"><button type="button" class="btn pri" data-ics-all>' + esc(tr("ics_all")) + '</button>' + (webcalUrl() ? '<a class="btn line" href="' + esc(webcalUrl()) + '">' + esc(tr("ics_sub")) + '</a>' : "") + '<span>' + esc(tr("ics_hint")) + '</span></div>' +
      (schedView === "route" ? schedRoute(list, today, mStart, mEnd) :
      ((mc ? '<div class="mine"><div class="shaft"><span class="ylab" style="top:6px">Y 64</span><i class="torch" style="top:8%"></i><i class="torch" style="top:30%"></i><span class="ylab" style="top:46%">Y 0</span><i class="torch" style="top:55%"></i><i class="torch" style="top:76%"></i><span class="ylab" style="top:70%">Y -59</span><i class="zb"></i><div class="cart"></div></div><div class="cal">' + grid + '</div></div>' : monthGrid(mStart.slice(0,7),entriesFor(list,true),true)) +
      '<h2 class="' + (mc ? "mc-h2" : "") + '" style="margin:34px 0 14px;font-size:24px;color:var(--brand-dark)">' + esc(tr("s_month_h")) + '</h2>' +
      (list.length ? '<div class="elist">' + list.map(function (e) { return evRow(e, today); }).join("") + '</div>'
                   : '<p class="lead">' + esc(tr("s_none_month")) + '</p>'))) +
      '<div class="card" style="margin-top:26px">' + archiveLink() + '<p>' + esc(tr("s_note")) + '</p></div>' + '</div></section>';
}

var CAR_SVG = '<svg viewBox="0 0 40 64" aria-hidden="true"><rect x="3" y="2" width="34" height="60" rx="13" fill="#f7c948" stroke="#0c2b5e" stroke-width="2.5"/><rect x="8" y="14" width="24" height="12" rx="4" fill="#0c2b5e"/><rect x="8" y="40" width="24" height="9" rx="3" fill="#0c2b5e"/><rect x="14" y="30" width="12" height="7" rx="2" fill="#f78f1e"/><circle cx="9" cy="6" r="2.4" fill="#fff"/><circle cx="31" cy="6" r="2.4" fill="#fff"/></svg>';
function schedRoute(list, today, mStart, mEnd) {
  if (!list.length) return '<div class="rt-empty"><div class="rt-car park">' + CAR_SVG + '</div><p>' + esc(L({ ru: "Дорога свободна: в этом месяце событий пока нет", en: "The road is clear: no events this month yet" })) + '</p></div>';
  var inM = today >= mStart && today <= mEnd, here = false, out = "";
  var hereHtml = '<div class="rt-here"><span>📍 ' + esc(L({ ru: "Вы здесь", en: "You are here" })) + '</span></div>';
  list.forEach(function (e, i) {
    var st = evState(e, today);
    if (inM && !here && st !== "past") { out += hereHtml; here = true; }
    var day = +e.start.slice(8) + (e.end && e.end !== e.start ? "–" + (+e.end.slice(8)) : "");
    var meta = [evDates(e)]; if (e.time) meta.push(esc(e.time)); if (e.place) meta.push(esc(L(e.place)));
    var ttl = '<button type="button" class="plink" data-pop="' + S.schedule.indexOf(e) + '">' + esc(L(e.title)) + '</button>';
    out += '<div class="rt-s v' + (i % 3) + ' ' + (i % 2 ? "r" : "l") + ' ' + st + '" style="--c:' + evColor(e) + ';--i:' + i + '"><i class="rt-pin"><b>' + esc(day) + '</b></i>' +
      '<div class="rt-c" data-local-id="'+S.schedule.indexOf(e)+'"><span class="rt-chip">' + esc(tr("s_" + st)) + '</span><h3>' + ttl + '</h3><p class="rt-m">' + meta.join(" · ") + '</p>' + (e.desc ? '<p class="rt-d">' + esc(L(e.desc)) + '</p>' : "") +
      (st === "past" ? "" : '<button type="button" class="ics-b" data-ics="' + S.schedule.indexOf(e) + '">+ ' + esc(tr("ics_cal")) + '</button>') + '</div></div>';
  });
  if (inM && !here) out += hereHtml;
  return '<div class="rt"><div class="rt-car">' + CAR_SVG + '</div>' + out + '<div class="rt-end"></div></div>';
}
function schedFx() {
  var rt = document.querySelector(".rt"); if (!rt) return;
  rt.classList.add("arm");
  var els = rt.querySelectorAll(".rt-s,.rt-here");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, { threshold: .2 });
    els.forEach(function (x) { io.observe(x); });
  } else els.forEach(function (x) { x.classList.add("on"); });
  carUpd();
}
function carUpd() {
  var rt = document.querySelector(".rt"), car = rt && rt.querySelector(".rt-car:not(.park)"); if (!car) return;
  var r = rt.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .55 - r.top) / r.height));
  car.style.top = (p * 100) + "%";
}
window.addEventListener("scroll", carUpd, { passive: true });

/* ---------- цифры и анимации ---------- */
var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function netCities() { if (S.lgCount) return S.lgCount; var n = 0; (S.network || []).forEach(function (c) { n += c.cities.length; }); return n; }
function runCount(el) {
  var to = +el.dataset.to, plain = el.dataset.plain === "1", suf = el.dataset.suffix || "";
  var fmt = function (v) { return (plain ? String(v) : nf(v)) + suf; };
  if (REDUCED) { el.textContent = fmt(to); return; }
  var t0 = null, dur = 1600;
  function step(t) {
    if (t0 === null) t0 = t;
    var f = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - f, 3);
    el.textContent = fmt(Math.round(to * e));
    if (f < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function initAnim() {
  var view = $("#view");
  view.classList.remove("pg"); void view.offsetWidth; view.classList.add("pg");
  var nums = [].slice.call(view.querySelectorAll(".num")), els = [].slice.call(view.querySelectorAll(".card, .ev, .ht-card, .pr-fcard, .cc, .stat, .erow, .cta, .gd-card, .gl-i, .gd-fs, .gd-tl li, .blk h2"));
  if (!("IntersectionObserver" in window) || REDUCED) { nums.forEach(function (n) { runCount(n); }); return; }
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var el = en.target;
      if (el.classList.contains("num")) { runCount(el); return; }
      el.classList.add("in");
      setTimeout(function () { el.classList.remove("rv", "in"); el.style.removeProperty("--d"); }, 900);
    });
  }, { threshold: 0.08 });
  els.forEach(function (el) {
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;
    var idx = [].indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--d", Math.min(idx, 4) * 55 + "ms");
    el.classList.add("rv"); io.observe(el);
  });
  nums.forEach(function (n) { io.observe(n); });
}


/* ---------- Гид ---------- */
function gT(o) { return typeof o === "string" ? o : L(o); }


function pageGuide() {
  return `<div class="clubGuide">
    <section class="guideCover">
      <div class="guideCoverCopy"><p>ESTIEM SAINT PETERSBURG</p><h1>${bi("Гид<br>эстимера", "The ESTIEM<br>guide")}</h1>
      <p>${bi("Ищи свою команду. Выбирай, куда поехать. Придумывай, что сделать вместе.", "Find your team, pick your next trip and build something together.")}</p>
      <a href="#/guide" data-scroll="guide-formats">${bi("Выбрать событие", "Choose an event")} ↘</a></div>
      <figure><img src="img/guide/group2.jpg" alt="${bi("Команда ESTIEM SPb с флагом", "ESTIEM SPb members holding their flag")}" width="800" height="1000" fetchpriority="high"><figcaption>LG SAINT PETERSBURG</figcaption></figure>
    </section>
    <div class="guideContents">
      <nav class="guideWayfinding" aria-label="${bi("Разделы гида","Guide sections")}">
       <a href="#/guide" data-scroll="guide-formats">${bi("Выбрать событие","Choose an event")} ↘</a>
       <a href="#/guide" data-scroll="guide-local">${bi("Жизнь в Петербурге","Life in St Petersburg")} ↘</a>
       <a href="#/guide" data-scroll="guide-passports">${bi("Паспорта","Passports")} ↘</a>
      </nav>
      ${formatGuide()}
      ${localGuide()}
      <section class="preservedGuide gx" id="guide-passports">${classicPassports()}</section>
      <section class="preservedGuide gx" id="guide-region">${classicRegion()}</section>
      <section class="guideQuestions">
        <div>
          <h2>${bi("Словарь ESTIEM","ESTIEM glossary")}</h2>
          <label for="guide-search" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${bi("Словарь ESTIEM","ESTIEM glossary")}</label>
          <input id="guide-search" type="search" placeholder="${bi("Например, Local Responsible","For example, Local Responsible")}" style="margin-top:16px">
          <p id="guide-empty" hidden>${bi("Ничего не найдено","No matches")}</p>
          <div id="guide-glossary">${(S.guide.glossary || []).map(([term, body], i) => `<details class="guideDefinition" id="guide-term-${i}"><summary>${esc(term)}</summary><p>${esc(gT(body))}</p></details>`).join("")}</div>
        </div>
      </section>
    </div>
  </div>`;
}
function formatGuide() {
  const formats = [
    ["Europe3D", bi("Страна за несколько дней", "A country in a few days"), bi("Если хочется понять, как живёт страна, ищи Europe3D. Программа связывает политику, экономику и культуру. До поездки придумай один вопрос, который захочешь задать местным ребятам.", "Pick Europe3D to explore the politics, economics and culture of a country. Bring one question you would like to ask the hosts."), "turquoise", "img/brand/guide-eu3d.svg"],
    ["LG Exchange", bi("В гости к другой локалке", "Visit another group"), bi("Две локалки договариваются об обмене и по очереди принимают друг друга. Спроси своего Local Responsible о партнёрах на этот сезон. Можно начать с помощи в приёме гостей в Петербурге.", "Two local groups arrange a reciprocal exchange. Ask your Local Responsible about this season’s partners. You can start by helping host visitors in St Petersburg."), "lilac", "img/brand/guide-lgx.svg"],
    ["TIMES", bi("Разобрать бизнес-кейс в команде", "Solve a case as a team"), bi("На локальном этапе команды предлагают решение и защищают его перед жюри. На тренировке разделите время между разбором проблемы, расчётами и репетицией выступления.", "At the local qualification, teams solve a case and present to a jury. Split practice time between analysing the problem, checking the numbers and rehearsing."), "peach", "img/guide/times.png"],
    ["Lean Six Sigma", bi("Поработать над реальным процессом", "Improve a real process"), bi("Курс посвящён тому, как уменьшать потери и разброс в процессах. Для сертификата Green Belt ESTIEM указывает очное мероприятие и применение навыков в реальном проекте.", "Learn to reduce waste and variation in a process. For the Green Belt certificate, ESTIEM lists an in-person event and a real project."), "lemon", "img/guide/lss.png"]
  ];
  const links = ["https://estiem.org/events-hub/", "https://estiem.org/lgx/", "https://estiem.org/events-hub/", "https://estiem.org/leansixsigma/course/introduction/"];
  return `<section id="guide-formats"><header class="guideSectionHead"><div><p>${bi("ПУТЕШЕСТВИЯ","TRAVEL")}</p><h2>${bi("Куда податься?", "Which event fits?")}</h2></div><a href="#/travel">${bi("Все мероприятия","All events")} ↗</a></header>
    <div class="guideFormats">${formats.map(([name, title, description, color, image], index) => `<article id="format-${index}" class="guideStory format-${color}"><div><small>${name}</small><h3>${esc(title)}</h3><p>${esc(description)}</p><a href="${links[index]}" target="_blank" rel="noopener">${bi("О формате","About this format")} ↗</a></div><img src="${image}" alt="" loading="lazy"></article>`).join("")}</div></section>`;
}
function localGuide() {
  const stories = [
    [165, "English Club", bi("Потренируй английский в роли предпринимателя: придумай продукт и объясни за минуту, кому он нужен. Такой формат уже пробовали ребята на встрече в Петербурге.", "Try pitching an imaginary product in one minute. Our St Petersburg English Club has already tried the entrepreneur role-play.")],
    [166, "TIMES", bi("На локальном этапе в СПбГЭУ пять команд разобрали кейс и защитили решения. Начать можно с открытой тренировки перед этапом.", "Five teams analysed a case and presented their solutions at the university round. An open practice session is a good place to start.")],
    [167, "From Conversation to Reputation", bi("На тренинге разбирали small talk. Попробуй на следующей встрече познакомиться с одним человеком и договориться о конкретном продолжении разговора.", "The workshop explored small talk. At the next meeting, meet one person and agree on a specific way to keep in touch.")]
  ];
  return `<section id="guide-local"><header class="guideSectionHead"><div><p>LG SAINT PETERSBURG</p><h2>${bi("Попробуй в Петербурге", "Try it in St Petersburg")}</h2></div><a href="#/schedule">${bi("Расписание","Calendar")} ↗</a></header>
    <div class="guideLocal"><img src="img/guide/group1.jpg" alt="${bi("Участники ESTIEM на встрече", "ESTIEM members at a meeting")}" loading="lazy"><div>${stories.map(([post, title, body]) => `<article id="local-${post}" class="guideStory"><h3>${title}</h3><p>${esc(body)}</p><a href="https://t.me/estiemspb/${post}" target="_blank" rel="noopener">${bi("Пост группы","Group post")} ↗</a></article>`).join("")}</div></div>
    <p class="guideLinks"><a href="#/committees">${bi("Найти команду","Find a team")} ↗</a><a href="#/attendance">${bi("Участие группы в событиях","Group participation")} ↗</a></p>
  </section>`;
}
function initEditorialGuide() {
  const root = $(".clubGuide");
  if (!root) return;
  $("#guide-search", root).addEventListener("input", event => {
    const query = event.target.value.trim().toLowerCase();
    const terms = Array.from(root.querySelectorAll(".guideDefinition"));
    for (const term of terms) term.hidden = !term.textContent.toLowerCase().includes(query);
    $("#guide-empty", root).hidden = terms.some(term => !term.hidden);
  });
  root.addEventListener("click", event => {
    const id = event.target.closest("[data-scroll]")?.dataset.scroll;
    const target = id ? document.getElementById(id) : null;
    if (target?.matches("details")) { target.hidden = false; target.open = true; }
  });
  initClassicPassports($("#guide-passports", root));
  coverArt();
}


function classicPassports(){
  var arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PPI = {
    at: "passports/at.webp", az: "passports/az.webp", ba: "passports/ba.webp", be: "passports/be.webp",
    bg: "passports/bg.webp", ch: "passports/ch.webp", cy: "passports/cy.webp", de: "passports/de.webp",
    ee: "passports/ee.webp", es: "passports/es.webp", fi: "passports/fi.webp", fr: "passports/fr.webp",
    gr: "passports/gr.svg",  hr: "passports/hr.webp", hu: "passports/hu.webp", it: "passports/it.webp",
    mk: "passports/mk.webp", nl: "passports/nl.webp", no: "passports/no.webp", pl: "passports/pl.webp",
    pt: "passports/pt.webp", ro: "passports/ro.webp", rs: "passports/rs.webp", ru: "passports/ru.webp",
    se: "passports/se.webp", tr: "passports/tr.webp"
  };
  var codes = S.network.map(c=>c.c);
  for (var si = codes.length - 1; si > 0; si--) { var sj = Math.floor(Math.random() * (si + 1)), st0 = codes[si]; codes[si] = codes[sj]; codes[sj] = st0; }
  var cards = [0, 1, 2].map(function (rep) {
    return codes.map(function (c, i) {
      var nm = L(netCountry(c));
      if(!PPI[c])return `<button type="button" class="pc" data-c="${c}" data-cover aria-label="${esc(nm)}" ${rep?'tabindex="-1"':""}><span class="paperCover">${esc(nm)}<b>${lgFlag(netCountry(c).flag||c)}</b>ESTIEM<br>PASSPORT</span></button>`;
      return '<button type="button" class="pc" data-c="' + c + '" aria-label="' + esc(nm) + '"' + (rep ? ' tabindex="-1"' : "") + '><img class="pc-ph" src="' + PPI[c] + '" alt="' + esc(nm) + '" draggable="false"' + (rep === 1 ? "" : ' loading="lazy"') + '></button>';
    }).join("");
  }).join("");
  var pass = '<section class="gx-pass"><div class="gx-pt"><small>' + esc(L({ ru: "Страны нашей сети", en: "Countries of our network" })) + '</small><h2>' + esc(L({ ru: "Листайте паспорта", en: "Swipe the passports" })) + '</h2></div>' +
    '<div class="gx-car" tabindex="0" aria-roledescription="carousel"><div class="gx-trk">' + cards + '</div></div>' +
    '<div class="gx-cap"><button type="button" class="gx-ar" data-go="-1" aria-label="' + esc(L({ ru: "Назад", en: "Previous" })) + '">' + arrow + '</button><div class="gx-ci" aria-live="polite"><b></b><p></p><div class="gx-pcs"></div></div><button type="button" class="gx-ar nx" data-go="1" aria-label="' + esc(L({ ru: "Вперёд", en: "Next" })) + '">' + arrow + '</button></div><div class="gx-dots">' + codes.map(function (c, i) { return '<i data-i="' + i + '"></i>'; }).join("") + '</div></section>';
  pass += '<details class="passportCredits"><summary>'+bi("Источники обложек", "Cover sources")+'</summary><ul>'+
    '<li><a href="https://commons.wikimedia.org/wiki/File:Azərbaycan_Respublikası_vətəndaşının_biometrik_pasportu.png" target="_blank" rel="noopener">'+bi("Азербайджан","Azerbaijan")+'</a></li>'+
    '<li><a href="https://commons.wikimedia.org/wiki/File:North_Macedonian_passport.jpg" target="_blank" rel="noopener">'+bi("Северная Македония","North Macedonia")+'</a></li>'+
    '<li><a href="https://commons.wikimedia.org/wiki/File:2022_Passeport_Belge.jpg" target="_blank" rel="noopener">'+bi("Бельгия · обложка выпуска 2022 года","Belgium · 2022 cover")+'</a> · Cazzy82 · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></li>'+
    '<li><a href="https://commons.wikimedia.org/wiki/Category:Passports_by_country" target="_blank" rel="noopener">'+bi("Остальные национальные обложки паспортов · Wikimedia Commons","Other national passport covers · Wikimedia Commons")+'</a></li></ul></details>';
  return pass;
}

function classicRegion(){
  var G=S.guide,h="";
  h += '<section class="blk gd-sec"><div class="wrap"><h2>' + esc(tr("g_str")) + '</h2><div class="gd-grid c4">' +
    G.structure.map(function (x) { return '<div class="gd-card"><h3>' + esc(gT(x.h)) + '</h3><p>' + esc(gT(x.t)) + '</p></div>'; }).join("") + '</div>' +
    '<div class="gd-fs"><img src="img/guide/fourseas.webp" alt="Four Seas Region"><div><h3>Four Seas Region</h3><p>' + esc(tr("g_fs")) + ' ' + esc(tr("g_fs2")) + '</p><div class="gd-tags">' +
    G.fourLG.map(function (x, i) { return '<button type="button" class="fs-b' + (x.n === "Saint Petersburg" ? ' me' : '') + '" data-fs="' + i + '">' + esc(x.n) + '</button>'; }).join("") + '</div></div></div><div class="gd-flag"><img src="img/guide/flag-photo.jpg" alt="Four Seas Region flag" loading="lazy"></div></div></section>';
  return h.replace(/<section class="blk gd-sec"><div class="wrap"><h2>([^<]*)<\/h2>/, function (_, title) {
    return '<section class="gx-ch ac1 gx-on" id="gx1"><div class="gx-in"><header class="gx-hd"><b class="gx-no">02</b><div><small>' +
      esc(bi("Глава", "Chapter")) + ' 02</small><h2>' + title + '</h2></div></header>';
  });
}

var passCleanup = null;
function initClassicPassports(g){
  if (passCleanup) { passCleanup(); passCleanup = null; }
  var trk = g.querySelector(".gx-trk"), cs = trk ? [].slice.call(trk.children) : [];
  if (trk && cs.length) {
    var N = cs.length / 3, cur = -1, dots = [].slice.call(g.querySelectorAll(".gx-dots i")), ci = g.querySelector(".gx-ci"), raf = 0, idle = 0, jumping = false;
    var info = function (i) {
      var code = cs[i].dataset.c, c = (S.network || []).filter(function (x) { return x.c === code; })[0]; if (!c) return;
      var n = c.cities.length, w = L({ ru: n === 1 ? "локальная группа" : n < 5 ? "локальные группы" : "локальных групп", en: n === 1 ? "local group" : "local groups" });
      ci.querySelector("b").textContent = L(c);
      ci.querySelector("p").textContent = n + " " + w;
      ci.querySelector(".gx-pcs").innerHTML = c.cities.map(function (x) { return "<span>" + esc(L({ ru: x[0], en: x[1] })) + "</span>"; }).join("");
      ci.classList.remove("sw"); void ci.offsetWidth; ci.classList.add("sw");
    };
    var setW = function () { return cs[N].offsetLeft - cs[0].offsetLeft; };
    var left = function (i) { var c = cs[i]; return c.offsetLeft - (trk.clientWidth - c.offsetWidth) / 2; };
    var jump = function (dx) { jumping = true; trk.style.scrollSnapType = "none"; trk.scrollLeft += dx; requestAnimationFrame(function () { trk.style.scrollSnapType = ""; jumping = false; upd(); }); };
    var recenter = function () { if (cur < 0) return; if (cur < N) jump(setW()); else if (cur >= 2 * N) jump(-setW()); };
    var upd = function () {
      raf = 0;
      if (!trk.isConnected) return;
      var r = trk.getBoundingClientRect(), mid = r.left + r.width / 2, best = 0, bd = 1e9;
      cs.forEach(function (c, i) {
        var b = c.getBoundingClientRect(); if (b.right < r.left - 400 || b.left > r.right + 400) return;
        var d = b.left + b.width / 2 - mid, a = Math.min(1, Math.abs(d) / (r.width * .55));
        c.style.setProperty("--d", a.toFixed(3)); c.style.setProperty("--ry", ((d > 0 ? -1 : 1) * a * 24).toFixed(1) + "deg");
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      });
      if (best !== cur) {
        cur = best; cs.forEach(function (c, i) { c.classList.toggle("on", i === best); });
        dots.forEach(function (d, i) { d.classList.toggle("on", i === best % N); });
        if (!trk.dataset.code || trk.dataset.code !== cs[best].dataset.c) { trk.dataset.code = cs[best].dataset.c; info(best); }
      }
      if (!jumping && (cur <= 1 || cur >= 3 * N - 2)) recenter();
    };
    var tick = function () { if (!raf) raf = requestAnimationFrame(upd); clearTimeout(idle); idle = setTimeout(function () { if (!trk.classList.contains("drag")) recenter(); }, 140); };
    var go = function (i, instant) { if (cur >= 0 || i >= 0) trk.scrollTo({ left: left(Math.max(0, i)), behavior: instant ? "auto" : "smooth" }); };
    var onResize = function () { if (cur >= 0) go(cur, true); tick(); };
    var down = false, sx = 0, sl = 0, moved = 0;
    var onMove = function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 4) trk.dataset.drag = "1"; trk.scrollLeft = sl - dx; };
    var onUp = function () { if (!down) return; down = false; trk.classList.remove("drag"); go(cur); setTimeout(function () { trk.dataset.drag = "0"; }, 60); };
    trk.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    passCleanup = function () {
      cancelAnimationFrame(raf); clearTimeout(idle);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    cs.forEach(function (c, i) { c.addEventListener("click", function () { if (trk.dataset.drag === "1") return; go(i); }); });
    g.querySelectorAll(".gx-ar").forEach(function (b) { b.addEventListener("click", function () { go(cur + +b.dataset.go); }); });
    dots.forEach(function (d, i) { d.addEventListener("click", function () { var base = cur - (cur % N), best = base + i, alt = [best - N, best, best + N]; alt.sort(function (x, y) { return Math.abs(x - cur) - Math.abs(y - cur); }); go(alt[0]); }); });
    g.querySelector(".gx-car").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
    trk.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = trk.scrollLeft; trk.classList.add("drag"); });
    setTimeout(function () { if (trk.isConnected) { go(N + 2, true); upd(); } }, 60); upd();
  }
}

var lgd = document.getElementById("lgd");
function lgPhoto(el, titles) {
  var n = 0;
  (function next() {
    if (n >= titles.length || !document.body.contains(el) || el.classList.contains("ok")) return;
    var t = titles[n++];
    wikiThumb(t).then(function (urls) {
      if (!urls || !urls.length) return next();
      (function tryUrl(k) {
        if (k >= urls.length) return next();
        var im = new Image(); im.alt = t;
        im.onerror = function () { tryUrl(k + 1); };
        im.onload = function () {
          if (el.classList.contains("ok")) return;
          el.appendChild(im); el.classList.add("ok");
          var c = document.createElement("a"); c.className = "credit"; c.target = "_blank"; c.rel = "noopener";
          c.href = "https://en.wikipedia.org/wiki/" + encodeURIComponent(t); c.textContent = tr("m_credit");
          if (el.parentNode) el.parentNode.appendChild(c);
        };
        im.src = urls[k];
      })(0);
    });
  })();
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-fs]");
  if (b && lgd) {
    var x = S.guide.fourLG[+b.dataset.fs], uni = gT(x.uni) || tr("g_uni_tbd");
    lgd.innerHTML = '<div class="lgd-in"><div class="ph lgd-ph" style="--tint:#2b6150"><span class="ph-label">' + esc(gT(x.city)) + '</span></div>' +
      '<div class="lgd-b"><small>ESTIEM ' + esc(x.n) + '</small><h3>' + esc(gT(x.city)) + '</h3><p>' + esc(uni) + '</p><button type="button" class="btn line" data-lgd-x>' + esc(tr("g_close")) + '</button></div></div>';
    lgd.showModal();
    var ph0 = lgd.querySelector(".ph");
    if (x.img) { var im0 = new Image(); im0.alt = gT(x.city); im0.onload = function () { ph0.appendChild(im0); ph0.classList.add("ok"); }; im0.onerror = function () { lgPhoto(ph0, x.wiki); }; im0.src = x.img; }
    else lgPhoto(ph0, x.wiki);
    return;
  }
  if (e.target.closest("[data-lgd-x]") || e.target === lgd) lgd.close();
});
document.addEventListener("input", function (e) {
  if (e.target && e.target.classList && e.target.classList.contains("vvol")) {
    var box = e.target.closest(".vbox"), vd = box && box.querySelector("video"), val = +e.target.value;
    if (vd) { vd.volume = val; vd.muted = val === 0; var bt = box.querySelector(".vsound"); if (bt) bt.textContent = vd.muted ? "🔇" : "🔊"; if (!vd.muted) { var pq = vd.play(); if (pq && pq.catch) pq.catch(function () {}); } }
    try { localStorage.setItem("lg-vol", String(val)); } catch (er) {}
    return;
  }
  if (e.target && e.target.id === "gl-q") {
    var q = e.target.value.trim().toLowerCase();
    [].forEach.call(document.querySelectorAll("#gl-list .gl-i"), function (i) { i.hidden = q && i.textContent.toLowerCase().indexOf(q) < 0; });
  }
});

/* ---------- гайд по визе ---------- */
function visaHtml(ev) {
  var city = S.cities[ev.city], V = S.visa, c = V.countries[city.country.en];
  var tpl = { free: "vz_free", schengen: "vz_sch", national: "vz_nat", closed: "vz_closed" }[c.type];
  var steps = c.type === "schengen" ? '<ol class="vz-steps">' + V.steps.map(function (s) { return '<li>' + esc(gT(s)) + '</li>'; }).join("") + '</ol>' : "";
  var links = c.links && c.links.length ? '<div class="vz-links">' + c.links.map(function (l) { return '<a class="btn line" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join("") + '</div>' : "";
  return '<div class="vz"><div class="vz-h"><span class="vz-tag ' + c.type + '">' + esc(tr(tpl)) + '</span><h3>' + esc(L(ev.title)) + '</h3><small>' + flag(city.flag) + ' ' + esc(L(city.name)) + ', ' + esc(L(city.country)) + '</small></div>' +
    '<div class="vz-b"><h4>' + esc(tr("vz_where")) + '</h4><p>' + esc(gT(c.where)) + '</p>' + (c.note ? '<p class="vz-note">' + esc(gT(c.note)) + '</p>' : "") + links +
    (steps ? '<h4>' + esc(tr("vz_steps")) + '</h4>' + steps : "") +
    '<p class="vz-warn">' + esc(tr("vz_warn")) + ' (' + V.updated + ')</p><button type="button" class="btn pri" data-vsd-x>' + esc(tr("g_close")) + '</button></div></div>';
}
function openVisa(evId) {
  var d = document.getElementById("vsd");
  var ev = S.events.filter(function (x) { return x.id === evId || (x.portalId != null && String(x.portalId) === String(evId)); })[0];
  var city = ev && ev.city ? S.cities[ev.city] : null;
  if (ev && city && S.visa && S.visa.countries[city.country.en] && d) {
    activeModalEvId = ev.id;
    activeModalKind = "visa";
    d.innerHTML = visaHtml(ev);
    if (!d.open) d.showModal();
    emitContext();
    return true;
  }
  location.hash = "#/guide";
  return false;
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-visa]"), d = document.getElementById("vsd");
  if (b && d) {
    openVisa(b.dataset.visa); return;
  }
  if (d && (e.target.closest("[data-vsd-x]") || e.target === d)) d.close();
});

/* ---------- роутер ---------- */
var TABS = [["home", "#/", "n_home"], ["schedule", "#/schedule", "n_schedule"], ["travel", "#/travel", "n_travel"], ["committees", "#/committees", "n_committees"], ["guide", "#/guide", "n_guide"], ["merch", "#/merch", "n_merch"], ["partners", "#/partners", "n_partners"]];
var PEAK_STAGE = '<svg class="ps-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 520" role="img" aria-label="Basketball"><defs><radialGradient id="psbg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ff9c4a"/><stop offset="1" stop-color="#d9560f"/></radialGradient><linearGradient id="pspole" x1="0" x2="1"><stop offset="0" stop-color="#b8c4cc"/><stop offset=".5" stop-color="#eef2f5"/><stop offset="1" stop-color="#8d9ba6"/></linearGradient><linearGradient id="psglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff3fa"/><stop offset="1" stop-color="#b9dcea"/></linearGradient><filter id="psoutl" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="0" stdDeviation="0.6" flood-color="#2d4b5a" flood-opacity=".9"/></filter><clipPath id="psfront"><rect x="340" y="150" width="240" height="150"/></clipPath></defs><ellipse cx="300" cy="506" rx="270" ry="8" fill="rgba(18,60,82,.14)"/><rect x="610" y="116" width="14" height="392" rx="4" fill="url(#pspole)"/><rect x="574" y="118" width="40" height="12" rx="3" fill="#8d9ba6"/><rect x="560" y="36" width="16" height="128" rx="3" fill="url(#psglass)" stroke="#7a8b95" stroke-width="3"/><rect x="562" y="82" width="12" height="44" fill="none" stroke="#e8570d" stroke-width="3"/><rect x="552" y="122" width="12" height="10" fill="#6f7f89"/><path d="M466 130 A56 7 0 0 1 578 130" fill="none" stroke="#c4460b" stroke-width="6" stroke-linecap="round"/><g id="ball"><circle r="19" fill="url(#psbg)" stroke="#123c52" stroke-width="2.2"/><path d="M-19 0 H19 M0 -19 V19" stroke="#123c52" stroke-width="1.8" fill="none"/><path d="M-13 -13 Q-4 0 -13 13 M13 -13 Q4 0 13 13" stroke="#123c52" stroke-width="1.8" fill="none"/></g><g id="net" stroke="#7f98a6" stroke-width="2.2" fill="none"><path d="M466 132 L494 206 M470 132 L492 206 M470 132 L501 206 M482 132 L494 206 M482 132 L511 206 M501 132 L501 206 M501 132 L522 206 M522 132 L511 206 M522 132 L533 206 M543 132 L522 206 M543 132 L543 206 M562 132 L533 206 M562 132 L550 206 M574 132 L543 206 M574 132 L552 206 M578 132 L550 206 M475 156 Q522 165 569 156 M483 181 Q522 190 561 181 "/></g><path d="M466 130 A56 7 0 0 0 578 130" fill="none" stroke="#ff6a1a" stroke-width="7" stroke-linecap="round"/><g id="pl" stroke-linecap="round" stroke-linejoin="round"><g id="lg"><g stroke="#123c52" fill="none"><path d="M148 340 L138 420 L134 486" stroke-width="30"/><path d="M196 340 L212 416 L226 482" stroke-width="30"/></g><path d="M114 499 q4 -16 26 -14 l8 14 z" fill="#fff" stroke="#123c52" stroke-width="4"/><path d="M216 495 q6 -16 26 -12 l6 14 z" fill="#fff" stroke="#123c52" stroke-width="4"/><path d="M120 336 L226 336 L232 396 L186 400 L172 372 L156 400 L112 394 Z" fill="#2796bb" stroke="#123c52" stroke-width="3"/><path d="M122 346 L224 346" stroke="#fff" stroke-width="4" fill="none"/><path d="M118 392 L156 398 M188 398 L230 394" stroke="#f3d675" stroke-width="4" fill="none"/><path d="M139 392 L136 424 M205 390 L214 420" stroke="#fff" stroke-width="32" opacity=".0" fill="none"/></g><g id="up"><path id="al" d="M116 228 L88 250 L112 200" stroke="#123c52" stroke-width="20" fill="none"/><g id="hl" stroke="#123c52" stroke-width="7" fill="none"><path d="M-10 -4 q-10 -20 -4 -34 M-2 -6 q0 -22 8 -32 M6 -2 q8 -18 18 -22"/></g><path d="M112 228 Q166 206 224 226 L214 340 L130 340 Z" fill="#123c52"/><path d="M118 230 Q166 210 220 230 L211 338 L134 338 Z" fill="#3fb6d8"/><path d="M120 232 L137 338 M218 232 L208 338" stroke="#f3d675" stroke-width="5" fill="none"/><path d="M150 214 Q168 226 192 214" stroke="#fff" stroke-width="5" fill="none"/><text x="142" y="298" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="46" fill="#fff" transform="skewY(-3) translate(0 14)">23</text><path d="M160 198 L184 198 L186 218 L158 218 Z" fill="#123c52"/><ellipse cx="174" cy="180" rx="24" ry="27" fill="#123c52"/><path d="M152 170 q22 -30 50 -4" stroke="#123c52" stroke-width="10" fill="none"/><path d="M150 176 q24 -12 50 -2" stroke="#3fb6d8" stroke-width="7" fill="none"/><path d="M196 184 q8 4 4 12 q-6 6 -14 2 z" fill="#123c52"/><ellipse cx="152" cy="184" rx="5" ry="9" fill="#2a566b"/><path id="ar" d="M206 228 L258 247 L268 191" stroke="#123c52" stroke-width="22" fill="none"/><g id="hr" stroke="#123c52" stroke-width="8" fill="none"><path d="M-2 -8 q6 -26 20 -36 M4 -4 q14 -22 28 -28 M-8 -6 q-4 -22 2 -38"/></g></g><path id="lines" d="M70 150 l-26 -6 M72 176 l-30 2 M76 204 l-26 8" stroke="rgba(18,60,82,.2)" stroke-width="5" fill="none"/></g></svg>';
function pagePeak() {
  var P = S.peak, K = P.karina, A = P.article, R = A.recipe, M = P.matthew, D = "img/peak/sport/";
  var evs = (S.events || []).filter(function (e) { return e.type === "PEAK" && byPeriod(e)==="all"; });
  var im = function (n, cls) { return '<img class="ps-d ' + cls + '" src="' + D + n + '.webp" alt="">'; };
  var mqw = ["PEAK", "MOVE", "EAT WELL", "SLEEP", "GROW", "SELF & WELLBEING"].map(function (t) { return '<span>' + esc(t) + '</span><i>/</i>'; }).join("");
  var tick = evs.map(function (ev, i) {
    var city = ev.city ? S.cities[ev.city] : null;
    var place = city ? L(city.name) + ", " + L(city.country) : ev.placeText ? L(ev.placeText) : ev.online ? tr("t_online") : tr("t_city_tbd");
    return '<button type="button" class="ps-tk c' + (i % 4) + '" data-info="' + esc(ev.id) + '"><em>' + esc(evDatesText(ev)) + '</em><b>' + esc(L(ev.title)) + '</b><span>' + esc(place) + '</span><u>' + esc(tr("t_info")) + ' →</u></button>';
  }).join("");
  var MV = M.video || (window.MEDIA && window.MEDIA.matthew) || null;
  var mv = MV ? '<div class="ps-vid">' + videoHtml(MV) + '</div>' : '<div id="ps-vslot">' + '<div class="ps-vid empty"><div class="ps-play">▶</div><p>' + esc(L(M.soon)) + '</p></div>' + '<div class="ps-vid" id="ps-vfile" hidden><div class="vbox"><video class="auto" controls muted loop playsinline preload="metadata"><source src="matthew/matthew.mp4" type="video/mp4"><source src="matthew/matthew.mov" type="video/quicktime"><source src="matthew/matthew.webm" type="video/webm"></video></div></div></div>';
  var LG = (window.MEDIA && window.MEDIA.peakLogos) || [], LL = P.logoLinks || {};
  var logos = LG.length ? '<section class="ps-thx"><div class="ps-wrap"><span>' + esc(L({ ru: "Спасибо", en: "Thanks to" })) + '</span>' + LG.map(function (x) {
    var im = '<img src="' + encodeURI(x.src) + '" alt="' + esc(x.name) + '">', u = LL[x.src.split("/").pop()];
    return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + im + '</a>' : im; }).join("") + '</div></section>' : "";
  var colors = ["b", "o", "l"];
  var ph = function (n, c) { return '<img class="ps-ph2 ' + c + '" src="img/peak/vb/' + n + '.jpg" alt="">'; };
  return '<div class="pk ps">' +
  '<section class="ps-hero"><div class="ps-stripes"></div><img class="ps-sq" src="img/peak/sea/squiggle.webp" alt=""><img class="ps-wv" src="img/peak/sea/waves.webp" alt="">' +
    '<div class="ps-in"><div class="ps-txt"><a class="ps-back" href="#/guide">← ' + esc(tr("n_guide")) + '</a>' +
      '<div class="ps-chip">' + esc(L(P.tag)) + '</div>' +
      '<h1><span>PEAK</span></h1><img class="ps-logo" src="img/guide/peak.png" alt="PEAK">' +
      '<p>' + esc(L(P.lead)) + '</p>' +
      '<div class="ps-cta"><a class="ps-btn o" href="#/peak" data-scroll="pk-karina">' + esc(L({ ru: "Статья Карины", en: "Karina’s article" })) + ' ↓</a><a class="ps-btn" href="#/peak" data-scroll="pk-events">' + esc(L({ ru: "События PEAK", en: "PEAK events" })) + '</a></div></div>' +
    '<div class="ps-pile">' + ph("can", "p1") + ph("climb", "p2") + ph("yoga", "p3") + ph("hike", "p4") + '<div class="ps-note n1">' + esc(L({ ru: "если не сейчас, то когда?", en: "if not now, when?" })) + '</div><div class="ps-note n2">' + esc(L({ ru: "сильное тело — сильный ум", en: "strong body, strong mind" })) + '</div></div></div></section>' +
  '<div class="ps-mq"><div>' + mqw + mqw + mqw + '</div></div>' +
  '<section class="ps-about"><div class="ps-wrap">' + P.about.map(function (x, i) {
      return '<div class="ps-card ' + colors[i % 3] + '"><span class="ps-n">0' + (i + 1) + '</span>' + im(["dumbbell", "runner", "salad"][i], "ic") + '<h3>' + esc(L(x.h)) + '</h3><p>' + esc(L(x.t)) + '</p></div>'; }).join("") + '</div></section>' +
  pkManifest(P.manifest) +
  '<section class="ps-art pw-art" id="pk-karina"><div class="pm-stars" aria-hidden="true"></div><div class="ps-wrap">' +
    '<div class="ps-person"><div class="ps-ph"><img src="' + esc(K.photo) + '" alt="' + esc(K.name) + '"><span class="ps-num">VP<br>HR</span></div>' +
      '<div class="ps-pi"><div class="ps-chip sm">' + esc(L({ ru: "Автор статьи", en: "Author" })) + '</div><h2>' + esc(K.name) + '</h2><b>' + esc(L(K.role)) + '</b><b>' + esc(L(K.role2)) + '</b><p>' + esc(L(K.bio)) + '</p></div>' + im("runner", "run") + '</div>' +
    '<div class="ps-ah"><span>' + esc(L(A.where)) + '</span><h2>PEAK your energy:<br><em>Healthy Body, Happy Soul</em></h2></div>' +
    '<div class="ps-text"><p class="ps-lead">' + esc(L(A.intro)) + '</p><div class="ps-q">' + esc(L(P.quote)) + '</div><p>' + esc(L(A.body)) + '</p>' + im("cortisol", "gauge") + '</div>' +
    '<div class="ps-rec"><div class="ps-rh"><h3>' + esc(L(R.h)) + '</h3><em>' + esc(L(R.time)) + '</em></div><div class="ps-sal"><div class="ps-plate"><img src="img/peak/salad-plate.webp" alt=""></div><div class="ps-sin"><div class="ps-chips">' + [L({ ru: "≈ 15 минут", en: "≈ 15 min" }), L({ ru: "1 порция", en: "1 serving" }), L({ ru: "свежо · сытно", en: "fresh · filling" })].map(function (t) { return '<span>' + esc(t) + '</span>'; }).join("") + '</div></div></div><div class="ps-rg">' +
      R.groups.map(function (g, i) { return '<div class="ps-box ' + colors[i % 3] + '"><h4>' + esc(L(g.h)) + '</h4><ul>' + g.l.map(function (x) { return '<li>' + esc(L(x)) + '</li>'; }).join("") + '</ul></div>'; }).join("") + '</div>' +
      '<div class="ps-steps"><h4>' + esc(L({ ru: "Приготовление", en: "Preparation" })) + '</h4><ol>' + R.steps.map(function (x) { return '<li>' + esc(L(x)) + '</li>'; }).join("") + '</ol></div>' +
      '<div class="ps-nut"><h4>' + esc(L(R.nutri.h)) + '</h4><div>' + R.nutri.l.map(function (x) { return '<span><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</span>'; }).join("") + '</div><p>' + esc(L(A.outro)) + '</p></div></div>' +
  '</div></section>' +
  (tick ? '<section class="ps-evs" id="pk-events"><div class="ps-wrap"><h2>' + esc(L({ ru: "События PEAK", en: "PEAK events" })) + '</h2><p>' + esc(L({ ru: "Ближайшие события нашего проекта по всей Европе", en: "Upcoming PEAK events across Europe" })) + '</p></div><div class="ps-row">' + tick + '</div></section>' : '') +
  '<section class="ps-team"><svg class="ps-wave" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1200 V30 Q1050 80 900 40 T600 40 T300 40 T0 50 Z" fill="#e6f6fb"/></svg>' +
    '<img class="sea fish" src="img/peak/sea/fish.webp" alt=""><img class="sea rays" src="img/peak/sea/rays.webp" alt=""><img class="sea tent" src="img/peak/sea/tent.webp" alt=""><img class="sea coral" src="img/peak/sea/coral.webp" alt=""><img class="sea whale" src="img/peak/sea/whale.webp" alt=""><img class="sea turtle" src="img/peak/sea/turtle.webp" alt=""><img class="sea gull" src="img/peak/sea/gull.webp" alt=""><img class="sea light" src="img/peak/sea/light.webp" alt="">' +
    '<img class="sea sf s1" src="img/peak/sea/star03.webp" alt=""><img class="sea sf s2" src="img/peak/sea/star06.webp" alt=""><img class="sea sf s3" src="img/peak/sea/star08.webp" alt=""><img class="sea sf s4" src="img/peak/sea/star07.webp" alt="">' +
    '<div class="ps-bubs" aria-hidden="true">' + [8, 16, 27, 38, 52, 63, 74, 86, 93].map(function (x, k) { return '<i style="left:' + x + '%;--s:' + (10 + (k * 7) % 22) + 'px;--d:' + (7 + (k * 3) % 8) + 's;--l:-' + (k * 1.3).toFixed(1) + 's"></i>'; }).join("") + '</div>' +
    '<div class="ps-wrap"><div class="ps-chip sm">' + esc(L({ ru: "Команда · Dive in", en: "Team · Dive in" })) + '</div>' +
    '<div class="ps-tg"><div class="ps-mt"><div class="ps-mph"><img src="' + esc(M.photo) + '" alt="' + esc(L(M.name)) + '"><span>34</span></div>' +
      '<h2>' + esc(M.name.en) + '</h2><b>' + esc(M.name.ru) + '</b>' +
        '</div>' +
    '<div class="ps-stage" id="ps-stage">' + PEAK_STAGE + '<div class="ps-swish">SWISH!</div></div></div>' +
    pkQuote(M) + mv + '</div></section>' +
  logos +
  '<div class="ps-mq dark"><div>' + mqw + mqw + mqw + '</div></div></div>';
}
function pkManifest(m) {
  if (!m) return "";
  var D = "img/peak/posters/";
  return '<section class="ps-man"><div class="ps-wrap"><div class="pz-h"><div class="ps-chip sm">' + esc(L(m.chip)) + '</div><h2>' + esc(L(m.title)) + '</h2><p>' + esc(L(m.text)) + '</p></div>' +
    '<div class="pz"><img class="pz-col" src="' + D + 'collage-c.jpg" alt="Performance, Endurance, Agility, Knowledge">' +
    '<figure class="pz-love"><img src="' + D + 'love-c.jpg" alt="Love is… PEAK"><span class="hand">' + esc(L(m.n2)) + '</span></figure>' +
    '<figure class="pz-shr"><img src="' + D + 'shrimp-c.jpg" alt=""><span class="hand">' + esc(L(m.n1)) + '</span></figure></div></div></section>';
}
function pkQuote(M) {
  if (!M.quote) return "";
  var t = esc(L(M.quote)), mk = (M.marks && L(M.marks)) || [];
  mk.forEach(function (x) { var e = esc(x); t = t.replace(e, '<mark>' + e + '</mark>'); });
  var chips = (M.chips || []).map(function (c, i) { return '<div class="bq-c" style="--i:' + i + '"><b>' + esc(L(c[0])) + '</b><span>' + esc(L(c[1])) + '</span></div>'; }).join("");
  return '<figure class="ps-bq2 pk-in"><div class="bq-g" aria-hidden="true">“</div><blockquote>' + t + '</blockquote>' +
    (chips ? '<div class="bq-cs">' + chips + '</div>' : '') +
    '<figcaption><span class="hand">— ' + esc(L(M.name)) + '</span><em>' + esc(L(M.event || {})) + '</em></figcaption>' +
    '<svg class="bq-w" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30q50-24 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V60H0z"/></svg></figure>';
}
function peakReveal() {
  var els = [].slice.call(document.querySelectorAll("#view .pk-in, #view .pz"));
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.18 });
  els.forEach(function (e) { io.observe(e); });
}
function peakVideo() {
  var slot = $("#ps-vslot"); if (!slot) return;
  var v = $("video", slot), ph = $(".ps-vid.empty", slot), box = $("#ps-vfile", slot);
  if (!v) return;
  v.addEventListener("loadedmetadata", function () { if (ph) ph.hidden = true; box.hidden = false; initVideos(); });
  v.load();
}
function peakHoop() {
  var st = $("#ps-stage"); if (!st || route().page !== "peak") return;
  var ball = $("#ball", st), net = $("#net", st); if (!ball) return;
  var r = st.getBoundingClientRect(), vh = window.innerHeight;
  var p = Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.8)));
  var cl = function (v) { return Math.max(0, Math.min(1, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var REL = 0.3, u = ease(cl(p / REL)), f = cl((p - REL) / (1 - REL)), D = Math.PI / 180;
  function arm(S, t1, t2, l1, l2) {
    var a = t1 * D, b = t2 * D, E = [S[0] + l1 * Math.sin(a), S[1] - l1 * Math.cos(a)];
    return { E: E, W: [E[0] + l2 * Math.sin(b), E[1] - l2 * Math.cos(b)] };
  }
  var R = arm([206, 228], lerp(110, 18, u) + lerp(0, 8, f), lerp(10, 8, u) + lerp(0, 22, f), 56, 57);
  var Lf = arm([116, 228], lerp(-115, -30, u) + lerp(0, -35, f), lerp(-20, -12, u) + lerp(0, -23, f), 56, 57);
  var flick = lerp(-8, 0, u) + 42 * ease(cl((p - REL) / 0.22));
  var set = function (id, v) { var el = $(id, st); if (el) el.setAttribute(v[0], v[1]); };
  set("#ar", ["d", "M206 228 L" + R.E[0].toFixed(1) + " " + R.E[1].toFixed(1) + " L" + R.W[0].toFixed(1) + " " + R.W[1].toFixed(1)]);
  set("#al", ["d", "M116 228 L" + Lf.E[0].toFixed(1) + " " + Lf.E[1].toFixed(1) + " L" + Lf.W[0].toFixed(1) + " " + Lf.W[1].toFixed(1)]);
  set("#hr", ["transform", "translate(" + R.W[0].toFixed(1) + "," + R.W[1].toFixed(1) + ") rotate(" + (lerp(10, 8, u) + lerp(0, 22, f) + flick).toFixed(1) + ")"]);
  set("#hl", ["transform", "translate(" + Lf.W[0].toFixed(1) + "," + Lf.W[1].toFixed(1) + ") rotate(" + (lerp(-20, -12, u) + lerp(0, -23, f)).toFixed(1) + ")"]);
  var off = p < REL ? lerp(8, -16, u) : lerp(-16, 0, ease(cl((p - REL) / 0.3)));
  var sy = p < REL ? lerp(.94, 1.02, u) : lerp(1.02, 1, cl((p - REL) / 0.3));
  set("#up", ["transform", "translate(0," + off.toFixed(1) + ")"]);
  set("#lg", ["transform", "translate(0," + (off * 0.8).toFixed(1) + ") translate(0,340) scale(1," + sy.toFixed(3) + ") translate(0,-340)"]);
  var x, y, rot;
  if (p < REL) { x = R.W[0] + 21; y = R.W[1] - 20; rot = u * 40; }
  else if (f <= 0.72) { var w = f / 0.72; x = 252 + 270 * w; y = 98 + 10 * w - 4 * 78 * w * (1 - w); rot = 40 + f * 900; }
  else { var v = (f - 0.72) / 0.28; x = 522; y = 108 + v * v * 170; rot = 40 + f * 900; }
  ball.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + rot.toFixed(0) + ")");
  var done = f > 0.9;
  st.classList.toggle("done", done);
  if (net) net.style.transform = done ? "scaleY(" + (1 + Math.sin((f - 0.9) * 31) * 0.08).toFixed(3) + ")" : "none";
}
window.addEventListener("scroll", function () { if (route().page === "peak") requestAnimationFrame(peakHoop); }, { passive: true });
window.addEventListener("resize", peakHoop);
var pkTimer = 0;
function peakStars() {
  var box = $(".pm-stars"), art = $(".ps-art"), list = (S.peak && S.peak.stars) || [];
  if (!box || !art || !list.length) return;
  box.innerHTML = "";
  var W = art.clientWidth, H = art.clientHeight, ar = art.getBoundingClientRect();
  var leaves = [].slice.call(art.querySelectorAll("p,h1,h2,h3,h4,h5,li,b,em,u,.ps-q,.ps-ah span,.ps-ph img,.ps-d,.ps-rh,.ps-nut span,.ps-chip,.ps-num")).map(function (n) {
    var r = n.getBoundingClientRect(); return { x: r.left - ar.left - 3, y: r.top - ar.top - 3, w: r.width + 6, h: r.height + 6 };
  });
  var N = W > 900 ? 44 : W > 600 ? 26 : 14, placed = [], tries = 0, order = list.slice().sort(function () { return Math.random() - .5; });
  while (placed.length < N && tries++ < 900) {
    var sz = 26 + Math.random() * 46, x = Math.random() * (W - sz), y = Math.random() * (H - sz), bad = false, i;
    for (i = 0; i < leaves.length && !bad; i++) { var l = leaves[i]; if (x < l.x + l.w && x + sz > l.x && y < l.y + l.h && y + sz > l.y) bad = true; }
    for (i = 0; i < placed.length && !bad; i++) { var q = placed[i]; if (Math.abs(x - q.x) < (sz + q.s) * .6 && Math.abs(y - q.y) < (sz + q.s) * .6) bad = true; }
    if (bad) continue;
    placed.push({ x: x, y: y, s: sz });
  }
  box.innerHTML = placed.map(function (q, k) {
    return '<img src="' + order[k % order.length] + '" alt="" style="left:' + q.x.toFixed(0) + 'px;top:' + q.y.toFixed(0) + 'px;width:' + q.s.toFixed(0) + 'px;--r:' + (Math.random() * 70 - 35).toFixed(0) + 'deg;--d:' + (Math.random() * 4).toFixed(2) + 's;--t:' + (3 + Math.random() * 3).toFixed(1) + 's">';
  }).join("");
}
window.addEventListener("resize", function () { clearTimeout(pkTimer); if (route().page === "peak") pkTimer = setTimeout(peakStars, 250); });
function route() {
  var h = location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  return { page: h[0] || "home", sub: h[1] || "" };
}
function render(scroll) {
  var r = route(), html;
  if (portalPage(r.page)) { usePortal(); updatePortal(); }
  else S = r.page === "schedule" ? localSite : baseSite;
  if (r.page !== "schedule") cal = null;
  if (r.page === "schedule") html = /^archive(-local|-network)?$/.test(r.sub) ? pageArchive() : pageSchedule();
  else if (r.page === "travel") html = pageTravel();
  else if (r.page === "committees") html = r.sub ? pageCommittee(r.sub) : pageCommittees();
  else if (r.page === "guide") html = pageGuide();
  else if (r.page === "peak") html = pagePeak();
  else if (r.page === "merch") html = pageMerch();
  else if (r.page === "wrapped") html = pageWrapped();
  else if (r.page === "attendance") html = pageAttendance();
  else if (r.page === "partners") html = pagePartners();
  else if (r.page === "profile") html = window.ESTIEM_PROFILE ? window.ESTIEM_PROFILE.renderPage() : "";
  else { r.page = "home"; html = pageHome(); }
  if (passCleanup) { passCleanup(); passCleanup = null; }
  $("#view").innerHTML = html + (r.page !== "wrapped" ? mobileBar() : "");
  document.body.classList.toggle("has-dock", r.page !== "wrapped");
  if(r.page==="guide") initEditorialGuide();
  if($(".vsea"))requestAnimationFrame(placePins);
  if($(".chartMap")){paintMap();document.fonts.ready.then(paintMap);}
  $("#view").classList.toggle("pg-home", r.page === "home");
  $("#view").classList.toggle("pg-cm", r.page === "committees");
  $("#view").classList.toggle("pg-mc", r.page === "merch");
  $("#view").classList.toggle("pg-prof", r.page === "profile");
  var pageNames = { schedule: tr("n_schedule"), travel: tr("n_travel"), committees: tr("n_committees"), guide: tr("n_guide"), peak: "PEAK", merch: tr("n_merch"), wrapped: tr("n_wrapped"), attendance: bi("Участие группы", "Group participation"), partners: tr("n_partners"), profile: bi("Личный кабинет", "Profile") };
  document.title = pageNames[r.page] ? pageNames[r.page] + " · ESTIEM LG Saint Petersburg" : "ESTIEM LG Saint Petersburg";
  $("#tabs").innerHTML = TABS.map(function (t) {
    return '<a href="' + t[1] + '" class="' + ((t[0] === r.page || (t[0] === "guide" && r.page === "peak")) ? "on" : "") + '"' + (t[0] === r.page ? ' aria-current="page"' : "") + '>' + esc(tr(t[2])) + '</a>';
  }).join("");
  var footNav = TABS.map(function (t) { return '<a href="' + t[1] + '">' + esc(tr(t[2])) + '</a>'; }).join("");
  $("#foot").innerHTML = '<div class="wrap foot-in">' +
    '<div class="foot-top">' +
      '<div class="foot-l"><img class="foot-est" src="img/brand/estiem-wordmark.png" alt="ESTIEM"><div><strong>ESTIEM LG Saint Petersburg</strong><p>' + esc(tr("f_text")) + ' ' + esc(tr("f_est")) + '</p></div></div>' +
      '<nav class="foot-nav" aria-label="' + esc(bi("Разделы", "Sections")) + '">' + footNav + '</nav>' +
      '<div class="foot-r"><div class="soc-row">' + socials() + '</div></div>' +
    '</div>' +
    '<div class="foot-bot"><span>SPbGEU · Four Seas Region · Est. 1990</span><a href="https://my.estiem.org/events" target="_blank" rel="noopener">my.estiem.org ↗</a></div>' +
  '</div>';
  document.documentElement.lang = lang;
  $("#b-ru").classList.toggle("on", lang === "ru");
  $("#b-en").classList.toggle("on", lang === "en");
  if (scroll) window.scrollTo(0, 0);
  loadCityPhotos();
  initVideos();
  merchInit();
  wrappedInit();
  initAnim();
  if (route().page === "home") { initNetMap(); initHeroTicket(); } else destroyNet();
  committeeFold();
  if (route().page === "peak") { setTimeout(peakStars, 60); setTimeout(peakStars, 900); peakHoop(); peakVideo(); peakReveal(); }
  if (window.ESTIEM_PROFILE) {
    if (r.page === "profile" && window.ESTIEM_PROFILE.afterRender) window.ESTIEM_PROFILE.afterRender();
    if (window.ESTIEM_PROFILE.syncHeaderBtn) window.ESTIEM_PROFILE.syncHeaderBtn();
  }
  window.dispatchEvent(new CustomEvent("estiem:render", { detail: { page: r.page, lang: lang } }));
}

/* ---------- фото городов из Википедии (если нет своего файла) ---------- */
var wikiCache = {};
function wikiThumb(title) {
  if (wikiCache[title]) return wikiCache[title];
  var key = "wk2:" + title, cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(key) || "null"); } catch (e) {}
  function viaRest() {
    return fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title) + "?redirect=true")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var out = [], t = j && j.thumbnail && j.thumbnail.source, o = j && j.originalimage && j.originalimage.source;
        if (t) { out.push(t.replace(/\/\d+px-([^\/]+)$/, "/960px-$1")); out.push(t); }
        if (o) out.push(o);
        return out;
      }).catch(function () { return []; });
  }
  function viaApi() {
    return fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=960&titles=" + encodeURIComponent(title))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var pg = j && j.query && j.query.pages, out = [];
        if (pg) Object.keys(pg).forEach(function (k) { if (pg[k].thumbnail) out.push(pg[k].thumbnail.source); });
        return out;
      }).catch(function () { return []; });
  }
  var p = cached && cached.length ? Promise.resolve(cached) : viaRest().then(function (l) { return l.length ? l : viaApi(); }).then(function (l) {
    if (l.length) { try { sessionStorage.setItem(key, JSON.stringify(l)); } catch (e) {} }
    return l;
  });
  wikiCache[title] = p;
  return p;
}
function wikiMore(title) {
  var key = "wm:" + title;
  if (wikiCache[key]) return wikiCache[key];
  var bad = /flag|coat|map|logo|locator|seal|icon|panorama|diagram|chart|montage|collage|plan|scheme|stamp|emblem|banner|wappen|lippu|dimos|bakrorez|engraving|portrait|airport|hospital|highflyer|balloon|sertuerner/i;
  var p = fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=960&titles=" + encodeURIComponent(title))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      var pg = j && j.query && j.query.pages, out = [];
      if (pg) Object.keys(pg).sort().forEach(function (k) {
        var ii = pg[k].imageinfo && pg[k].imageinfo[0];
        if (!ii || ii.mime !== "image/jpeg" || ii.width < 1000 || ii.height < 600 || ii.width < ii.height) return;
        if (bad.test(pg[k].title || "")) return;
        out.push(ii.thumburl || ii.url);
      });
      return out;
    }).catch(function () { return []; });
  wikiCache[key] = p;
  return p;
}
function useWiki(el) {
  var title = el.dataset.wiki;
  if (!title) return;
  wikiThumb(title).then(function (lead) {
    return lead && lead.length ? lead : wikiMore(title);
  }).then(function (urls) {
    if (!urls || !urls.length) return;
    (function tryNext(n) {
      if (n >= urls.length || !document.body.contains(el) || el.classList.contains("ok")) return;
      var im = new Image();
      im.alt = title;
      im.onerror = function () { tryNext(n + 1); };
      im.onload = function () {
        if (!document.body.contains(el) || el.classList.contains("ok")) return;
        el.appendChild(im);
        el.classList.add("ok");
        var a = document.createElement("a");
        a.className = "credit";
        a.href = "https://en.wikipedia.org/wiki/" + encodeURIComponent(title);
        a.target = "_blank"; a.rel = "noopener";
        a.textContent = tr("m_credit");
        if (el.parentNode) el.parentNode.appendChild(a);
      };
      im.src = urls[n];
    })(0);
  });
}
function loadCityPhotos() {
  [].forEach.call(document.querySelectorAll(".ph[data-wiki]"), function (el) {
    if (!el.dataset.local) { useWiki(el); return; }
    var probe = new Image();
    probe.onerror = function () { useWiki(el); };
    probe.src = el.dataset.local;
  });
}

/* ---------- карта маршрута ---------- */
var mapState = { m: null, token: 0, raf: 0, rs: null };
function destroyMap() {
  mapState.token++;
  cancelAnimationFrame(mapState.raf);
  if (mapState.m) { try { mapState.m.destroy(); } catch (e) {} }
  if (mapState.rs) window.removeEventListener("resize", mapState.rs);
  mapState.m = null; mapState.rs = null;
}
function gcPoints(a, b, n) {
  var R = Math.PI / 180, la1 = a.lat * R, lo1 = a.lng * R, la2 = b.lat * R, lo2 = b.lng * R;
  var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la2 - la1) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo2 - lo1) / 2), 2)));
  if (!d) return [[a.lat, a.lng]];
  var pts = [];
  for (var i = 0; i <= n; i++) {
    var f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    var x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    var y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    var z = A * Math.sin(la1) + B * Math.sin(la2);
    pts.push([Math.atan2(z, Math.sqrt(x * x + y * y)) / R, Math.atan2(y, x) / R]);
  }
  return pts;
}
function linPoints(a, b, n) {
  var pts = [];
  for (var i = 0; i <= n; i++) pts.push([a.lat + (b.lat - a.lat) * i / n, a.lng + (b.lng - a.lng) * i / n]);
  return pts;
}
function kmBetween(a, b) {
  var R = Math.PI / 180, dLa = (b.lat - a.lat) * R, dLo = (b.lng - a.lng) * R;
  var h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.pow(Math.sin(dLo / 2), 2);
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/* цена и время маршрута: считаются по расстоянию, это оценка */
Object.keys(S.cities).forEach(function (k) { S.cities[k].key = k; });
function nodeOf(k, city) { return k === "$" ? { name: city.name, lat: city.lat, lng: city.lng, iata:city.iata } : Object.assign({iata:k.toUpperCase()},S.hubs[k]); }
function legCost(type, km) { var m = S.fareModel[type]; return m.base + m.perKm * km; }
function legHours(type, km) { return type === "air" ? 0.7 + km / 780 : type === "ferry" ? 1 + km / 35 : km * 1.15 / 70 + 1.5; }
function buildLegs(defs, city) {
  var out = [];
  defs.forEach(function (l) {
    var a = nodeOf(l[0], city), b = nodeOf(l[1], city), km = kmBetween(a, b);
    if (km > 0.1) out.push({ a: a, b: b, type: l[2], km: km });
  });
  return out;
}
function dirHours(legs) {
  var h = 0;
  legs.forEach(function (l, i) {
    h += legHours(l.type, l.km);
    if (i) h += (legs[i - 1].type === "air" && l.type === "air") ? 2.5 : 3;
  });
  if (legs.length) { h += legs[0].type === "air" ? 2 : 0.5; h += legs[legs.length - 1].type === "air" ? 1 : 0.3; }
  return h;
}
function reverseLegs(legs) { return legs.slice().reverse().map(function (l) { return { a: l.b, b: l.a, type: l.type, km: l.km }; }); }
function routeInfo(key, city, state=st && st.city===city ? st : null) {
  var tp = S.transport[key], cr = S.cityRoutes[city.key] || {}, tail = cr[key];
  if (!tail) return null;

  var via=state ? state.via : "same";
  var defs=tp.legs.concat(tail), out=buildLegs(defs, city);
  var bdefs=Fares.returnPath(defs,cr,via,S.returnRoutes);
  var back=bdefs ? buildLegs(bdefs,city) : reverseLegs(out);
  var prices=Fares.cost(out,back,tp.mult||1,legCost,S.eurRub,state);
  var ho = dirHours(out), hb = dirHours(back);
  return { key: key, via: via, out: out, back: back, explicitBack: !!bdefs, cost: prices.cost, air: prices.air, ground: prices.ground, profile:prices.profile, hOut: ho, hBack: hb, hours: (ho + hb) / 2,
           hasAir: out.concat(back).some(function (l) { return l.type === "air"; }) };
}
function rankRoutes(city,state) {
  var list = Object.keys(S.transport).map(function (k) { return routeInfo(k, city,state); }).filter(function (r) { return r && r.out.length; });
  var cs = list.map(function (r) { return r.cost; }), hs = list.map(function (r) { return r.hours; });
  var c0 = Math.min.apply(null, cs), c1 = Math.max.apply(null, cs), h0 = Math.min.apply(null, hs), h1 = Math.max.apply(null, hs);
  var nz = function (v, a, b) { return b > a ? (v - a) / (b - a) : 0; };
  list.forEach(function (r) { r.score = nz(r.cost, c0, c1) + nz(r.hours, h0, h1); });
  var pick = function (f) { return list.slice().sort(f)[0]; };
  return {
    list: list,
    fast: pick(function (a, b) { return a.hours - b.hours || a.cost - b.cost; }).key,
    cheap: pick(function (a, b) { return a.cost - b.cost || a.hours - b.hours; }).key,
    best: pick(function (a, b) { return a.score - b.score; }).key
  };
}
function fmtH(h) { return "≈ " + Math.round(h) + " " + tr("r_h"); }

/* иконки на карте */
var PLANE = '<path d="M12 1.5c.9 0 1.6.7 1.6 1.6v5.6l8.4 5v2.2l-8.4-2.4v4.6l2.2 1.7v1.6L12 20.8l-3.8 1v-1.6l2.2-1.7v-4.6L2 16.9v-2.2l8.4-5V3.1c0-.9.7-1.6 1.6-1.6z"/>';
var ARROW = '<path d="M12 2l8 19-8-4.5L4 21z"/>';
var TRAIN_I = '<rect x="8" y="1" width="8" height="22" rx="3.6"/><path d="M9.6 3.4h4.8v3.2H9.6z" fill="#fff" stroke="none"/><path d="M8.4 11.5h7.2M8.4 17h7.2" stroke="#fff" stroke-width="1.1" fill="none"/>';
var BUS_I = '<rect x="7" y="2" width="10" height="20" rx="3"/><rect x="8.5" y="3.4" width="7" height="3.4" rx="1" fill="#fff" stroke="none"/><path d="M8.5 10h7M8.5 13.4h7M8.5 16.8h7" stroke="#fff" stroke-width="1.2" fill="none"/>';
var SHIP_I = '<path d="M12 1.2c3.6 3 4.9 7.2 4.9 11.8v7.4c0 1.1-.9 2.1-2 2.1H9.1c-1.1 0-2-1-2-2.1V13c0-4.6 1.3-8.8 4.9-11.8z"/><rect x="9.4" y="10.5" width="5.2" height="6.4" rx="1.2" fill="#fff" stroke="none"/><path d="M12 6.4v2.4" stroke="#fff" stroke-width="1.4" fill="none"/>';
var VEH = { air: ["#e3a72f", PLANE], bus: ["#2f6fed", BUS_I], train: ["#e8553d", TRAIN_I], ferry: ["#0f9d9a", SHIP_I] };
var roadCache = {};
function fetchRoad(a, b) {
  var key = a.lat + "," + a.lng + ">" + b.lat + "," + b.lng;
  if (roadCache[key]) return Promise.resolve(roadCache[key]);
  var ctl = ("AbortController" in window) ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  return fetch("https://router.project-osrm.org/route/v1/driving/" + a.lng + "," + a.lat + ";" + b.lng + "," + b.lat + "?overview=simplified&geometries=geojson", ctl ? { signal: ctl.signal } : {})
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      clearTimeout(to);
      var c = j && j.routes && j.routes[0] && j.routes[0].geometry && j.routes[0].geometry.coordinates;
      if (!c || c.length < 2) return null;
      var pts = [[a.lat, a.lng]].concat(c.map(function (q) { return [q[1], q[0]]; }), [[b.lat, b.lng]]);
      roadCache[key] = pts; return pts;
    }).catch(function () { clearTimeout(to); return null; });
}
function legPts(l) { return (l.type === "air" || l.type === "ferry") ? gcPoints(l.a, l.b, 56) : linPoints(l.a, l.b, 16); }
function routePlan() {
  var info = routeInfo(st.route, st.city);
  var mk = function (arr, dir, drawn) { return arr.map(function (l) { return { a: l.a, b: l.b, type: l.type, km: l.km, dir: dir, drawn: drawn, pts: legPts(l) }; }); };
  var out = mk(info.out, "out", true), back = mk(info.back, "back", info.explicitBack);
  var nodes = [out[0].a], seen = {};
  out.concat(info.explicitBack ? back : []).forEach(function (l) { nodes.push(l.b); });
  var nodesU = nodes.filter(function (n) { var k = n.lat + "," + n.lng; if (seen[k]) return false; seen[k] = 1; return true; });
  return { info: info, out: out, back: back, legs: out.concat(back), nodes: nodesU, last: out[out.length - 1].b };
}
function planTrack(plan) {
  var track = [];
  plan.legs.forEach(function (l) { l.pts.forEach(function (p) { track.push({ p: p, t: l.type }); }); });
  return track;
}
function legLine(l) {
  var tn = l.type === "air" ? tr("m_air") : l.type === "train" ? tr("m_train") : l.type === "ferry" ? tr("m_ferry") : tr("m_bus");
  return '<li><i class="lt ' + l.type + '"></i><span>' + esc(L(l.a.name)) + ' → ' + esc(L(l.b.name)) + '</span><em>' + esc(tn) + ' · ' + nf(Math.round(l.km / 10) * 10) + ' ' + esc(tr("m_km")) + ' · ' + fmtH(legHours(l.type, l.km)) + '</em></li>';
}
function planBounds(plan) {
  var b = [1e9, 1e9, -1e9, -1e9];
  plan.legs.forEach(function (l) { l.pts.forEach(function (p) { b[0] = Math.min(b[0], p[1]); b[1] = Math.min(b[1], p[0]); b[2] = Math.max(b[2], p[1]); b[3] = Math.max(b[3], p[0]); }); });
  return b;
}
function addZoom(box, m) {
  var ctl = document.createElement("div"); ctl.className = "rm-zoom";
  ctl.innerHTML = '<button type="button" data-z="in" aria-label="' + esc(tr("m_zin")) + '">+</button><button type="button" data-z="out" aria-label="' + esc(tr("m_zout")) + '">\u2212</button><button type="button" data-z="fit" aria-label="' + esc(tr("m_zfit")) + '">\u2922</button>';
  box.appendChild(ctl);
  var cen = function () { var r = box.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
  var lim = function () { if (!m.minW && m.vb) { m.minW = m.vb.w / 90; m.maxW = m.vb.w * 3.5; } };
  ctl.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; lim(); var c = cen(), z = b.getAttribute("data-z");
    if (z === "in") m.zoomAt(0.55, c[0], c[1]); else if (z === "out") m.zoomAt(1.8, c[0], c[1]);
    else if (mapState.plan) m.fit(planBounds(mapState.plan), 0.16, true);
  });
  box.addEventListener("wheel", function (e) {
    e.preventDefault(); lim(); var r = box.getBoundingClientRect();
    m.zoomAt(Math.exp(e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  var ptrs = {}, last = null, lastD = 0;
  box.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".rm-zoom")) return;
    ptrs[e.pointerId] = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch (x) {}
    box.classList.add("grab"); lastD = 0;
  });
  box.addEventListener("pointermove", function (e) {
    if (!ptrs[e.pointerId]) return;
    var ids = Object.keys(ptrs), prev = ptrs[e.pointerId]; ptrs[e.pointerId] = [e.clientX, e.clientY]; lim();
    if (ids.length >= 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = box.getBoundingClientRect();
      if (lastD) m.zoomAt(lastD / d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      lastD = d;
    } else m.panBy(e.clientX - prev[0], e.clientY - prev[1]);
  });
  var up = function (e) { delete ptrs[e.pointerId]; lastD = 0; if (!Object.keys(ptrs).length) box.classList.remove("grab"); };
  box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
}
function mountRouteMap(box) {
  destroyMap();
  box.innerHTML = "";
  var m = GeoMap.mount(box, { label: tr("m_h"), reduced: REDUCED });
  m.svg.setAttribute("class", "gm rm");
  addZoom(box, m);
  var gr = "";
  for (var la = 30; la <= 70; la += 10) gr += '<line x1="' + m.X(-40).toFixed(1) + '" x2="' + m.X(100).toFixed(1) + '" y1="' + m.Y(la).toFixed(2) + '" y2="' + m.Y(la).toFixed(2) + '"/>';
  for (var lo = -30; lo <= 90; lo += 10) gr += '<line y1="' + m.Y(76).toFixed(1) + '" y2="' + m.Y(24).toFixed(1) + '" x1="' + m.X(lo).toFixed(2) + '" x2="' + m.X(lo).toFixed(2) + '"/>';
  var g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "gm-grat"); g.innerHTML = gr;
  m.svg.insertBefore(g, m.land);
  mapState.m = m;
  var tok = mapState.token;
  GeoMap.load(WORLD_REGION).then(function (w) {
    if (mapState.token !== tok) return;
    var on = [], off = [];
    w.forEach(function (f) { (featCode(f) ? on : off).push('<path class="gc' + (featCode(f) ? " on" : "") + '" d="' + f.d + '"/>'); });
    m.land.innerHTML = off.join("") + on.join("");
  }, function () {});
  return m;
}
function paintRoute(plan, refit) {
  var m = mapState.m; if (!m) return;
  mapState.plan = plan;
  cancelAnimationFrame(mapState.raf);
  var NSV = "http://www.w3.org/2000/svg";
  m.cbs = [];
  var P = function (p) { return [m.X(p[1]), m.Y(p[0])]; };
  var D = function (pts) { return pts.map(function (p, i) { var q = P(p); return (i ? "L" : "M") + q[0].toFixed(2) + " " + q[1].toFixed(2); }).join(""); };
  var html = "", icons = [];
  plan.legs.filter(function (l) { return l.drawn; }).forEach(function (l) {
    var back = l.dir === "back";
    if (l.type === "air") {
      html += '<path class="rl air' + (back ? " back" : "") + '" d="' + D(l.pts) + '"/>';
      var mid = Math.floor(l.pts.length / 2), a = P(l.pts[mid - 1]), b = P(l.pts[mid + 1]), c = P(l.pts[mid]);
      icons.push({ x: c[0], y: c[1], a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90, s: 26, t: "air" });
    } else {
      var ty = l.type === "train" ? " train" : l.type === "ferry" ? " ferry" : "";
      html += '<path class="rl case" d="' + D(l.pts) + '"/><path class="rl gnd' + ty + (back ? " back" : "") + '" d="' + D(l.pts) + '"/><path class="rl flow' + (l.type === "ferry" ? " sea" : "") + '" d="' + D(l.pts) + '"/>';
    }
  });
  html += '<g class="ric"></g>';
  plan.nodes.forEach(function (n, i) {
    var f = i === 0, last = (n === plan.last) || (i === plan.nodes.length - 1 && !plan.info.explicitBack), x = m.X(n.lng).toFixed(2), y = m.Y(n.lat).toFixed(2);
    html += '<circle class="rn ' + (f ? "st" : last ? "en" : "mid") + '" data-s="' + ((f || last) ? 8 : 6) + '" cx="' + x + '" cy="' + y + '"/>' +
      '<text class="rt" data-o="' + (i % 2 ? 1 : -1) + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(L(n.name)) + '</text>';
  });
  html += '<g class="mover" id="rt-mover"><g class="mv-in"></g></g>';
  m.over.innerHTML = html;
  var ric = m.over.querySelector(".ric");
  icons.forEach(function (ic) {
    var g = document.createElementNS(NSV, "g"); g.setAttribute("class", "mvi2"); g.innerHTML = '<g fill="#e3a72f" stroke="#fff" stroke-width="1.3" stroke-linejoin="round">' + PLANE + '</g>'; ic.el = g; ric.appendChild(g);
  });
  var nodes = [].slice.call(m.over.querySelectorAll(".rn")), texts = [].slice.call(m.over.querySelectorAll(".rt"));
  var mover = m.over.querySelector("#rt-mover"), mvin = mover.firstChild;
  /* трек движения по экранным координатам */
  var track = [], cum = [0], tot = 0;
  planTrack(plan).forEach(function (t) { var q = P(t.p); track.push({ x: q[0], y: q[1], t: t.t }); });
  var SPD = { air: 1, train: 0.45, bus: 0.3, ferry: 0.25 };
  for (var i = 1; i < track.length; i++) { tot += Math.hypot(track[i].x - track[i - 1].x, track[i].y - track[i - 1].y) / (SPD[track[i].t] || 0.3); cum.push(tot); }
  var cur = "", pos = { x: track[0].x, y: track[0].y, a: 0, t: track[0].t, now: 0 };
  function place(el, x, y, a, s, k) { el.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ") rotate(" + a.toFixed(0) + ") scale(" + (s * k / 24).toFixed(4) + ") translate(-12 -12)"); }
  function setIcon(t) { if (cur === t) return; cur = t; var v = VEH[t] || VEH.bus; mvin.innerHTML = '<g fill="' + v[0] + '" stroke="#fff" stroke-width="1.5" stroke-linejoin="round">' + v[1] + '</g>'; }
  function frame(k) {
    icons.forEach(function (ic) { place(ic.el, ic.x, ic.y, ic.a, ic.s, k); });
    setIcon(pos.t);
    var w = pos.t === "ferry" ? Math.sin(pos.now / 280) * 7 : 0, sc = pos.t === "bus" ? 1 + 0.07 * Math.sin(pos.now / 110) : 1;
    place(mover, pos.x, pos.y, pos.a + w, 36 * sc, k);
  }
  m.onview(function (k) {
    nodes.forEach(function (n) { n.setAttribute("r", (+n.getAttribute("data-s") * k).toFixed(3)); n.style.strokeWidth = (2.2 * k).toFixed(3); });
    texts.forEach(function (t) {
      var o = +t.getAttribute("data-o");
      t.style.fontSize = (13 * k).toFixed(3) + "px"; t.style.strokeWidth = (4 * k).toFixed(3) + "px";
      t.setAttribute("dy", (o < 0 ? -12 * k : 22 * k).toFixed(3));
    });
    frame(k);
  });
  var b = planBounds(plan);
  if (refit !== false) m.fit(b, 0.16, false); else m.cbs.forEach(function (cb) { cb(m.k, m.vb); });
  if (!mapState.rs) { mapState.rs = function () { if (mapState.m) mapState.m.fit(planBounds(plan), 0.16, false); }; window.addEventListener("resize", mapState.rs); }
  if (REDUCED || tot === 0) { frame(m.k); return; }
  var T0 = performance.now(), DUR = 11000, HOLD = 1200;
  (function loop(now) {
    if (mapState.m !== m) return;
    var u = ((now - T0) % (DUR + HOLD)) / DUR; if (u > 1) u = 1;
    var d = u * tot, j = 1; while (j < cum.length - 1 && cum[j] < d) j++;
    var a = track[j - 1], bb = track[j], seg = cum[j] - cum[j - 1] || 1, f = Math.min(Math.max((d - cum[j - 1]) / seg, 0), 1);
    var dx = bb.x - a.x, dy = bb.y - a.y;
    pos = { x: a.x + dx * f, y: a.y + dy * f, a: (dx || dy) ? Math.atan2(dy, dx) * 180 / Math.PI + 90 : pos.a, t: bb.t, now: now };
    frame(m.k);
    mapState.raf = requestAnimationFrame(loop);
  })(T0);
}
function drawRoute() {
  var box = $("#route-map");
  if (!box || !st || !dlg.open) return;
  var plan = routePlan(), info = plan.info, km = 0, tokenAtStart;
  var legs=info.explicitBack ? plan.legs : plan.out;
  legs.forEach(function (l) { km += l.km; });
  var itinerary=[legs[0].a].concat(legs.map(function(l){return l.b;}));
  var hasBus = plan.legs.some(function (l) { return l.type === "bus"; }), hasTr = plan.legs.some(function (l) { return l.type === "train"; }), hasFe = plan.legs.some(function (l) { return l.type === "ferry"; }), hasA = plan.legs.some(function (l) { return l.type === "air"; });
  var times = info.explicitBack || Math.abs(info.hOut - info.hBack) > 1 ? tr("r_out") + " " + fmtH(info.hOut) + " · " + tr("r_back") + " " + fmtH(info.hBack) : fmtH(info.hOut) + " " + tr("r_time");
  var modeIco = { air: "✈", bus: "🚌", train: "🚆", ferry: "⛴" };
  var codeOf = function (n) {
    var raw = (n && n.iata) ? String(n.iata).toUpperCase() : L(n && n.name).slice(0, 3).toUpperCase();
    return raw === "SPB" ? "LED" : raw;
  };
  var timeline = '<div class="leg-tl" aria-label="' + esc(tr("m_h")) + '">' +
    plan.out.map(function (l, i) {
      var hrs = fmtH(legHours(l.type, l.km));
      return (i === 0 ? '<span class="lt-node"><b>' + esc(codeOf(l.a)) + '</b><small>' + esc(L(l.a.name)) + '</small></span>' : '') +
        '<span class="lt-hop lt-' + esc(l.type) + '"><i>' + (modeIco[l.type] || "→") + '</i><small>' + esc(hrs) + '</small></span>' +
        '<span class="lt-node"><b>' + esc(codeOf(l.b)) + '</b><small>' + esc(L(l.b.name)) + '</small></span>';
    }).join("") + '</div>';
  $("#route-sum").innerHTML =
    timeline +
    '<div class="rsum-meta"><b>' + itinerary.map(function (n) { return esc(L(n.name)); }).join(" → ") + '</b> · ≈ ' + nf(Math.round(km / 10) * 10) + ' ' + esc(tr("m_km")) + ' · ' + esc(times) + '</div>' +
    '<ul class="legs"><li class="lh">' + esc(tr("r_out")) + '</li>' + plan.out.map(legLine).join("") +
    (info.explicitBack ? '<li class="lh">' + esc(tr("r_back")) + '</li>' + plan.back.map(legLine).join("") : "") + '</ul>' +
    '<div class="legend">' + (hasA ? '<span><i class="air"></i>' + esc(tr("m_air")) + '</span>' : "") + (hasBus ? '<span><i class="road"></i>' + esc(tr("m_bus")) + '</span>' : "") + (hasTr ? '<span><i class="trn"></i>' + esc(tr("m_train")) + '</span>' : "") + (hasFe ? '<span><i class="fer"></i>' + esc(tr("m_ferry")) + '</span>' : "") +
    (info.explicitBack ? '<span><i class="ret"></i>' + esc(tr("m_ret")) + '</span>' : "") + '</div>' +
    '<div class="hint">' + esc(tr("m_est")) + (info.explicitBack?" "+esc(L({ru:"На перелётах возможны пересадки. Время указано без ожидания на границе и ночёвок.",en:"Flights may involve connections. Travel times exclude border delays and overnight stays."})):"") + '</div>';
  if (!window.GeoMap) return;
  mountRouteMap(box);
  tokenAtStart = mapState.token;
  paintRoute(plan, true);
  var jobs = plan.legs.filter(function (l) { return (l.type === "bus" || l.type === "train") && l.drawn; });
  if (jobs.length) {
    Promise.all(jobs.map(function (l) { return fetchRoad(l.a, l.b).then(function (pts) { if (pts) l.pts = pts; return !!pts; }); })).then(function (r) {
      if (mapState.token !== tokenAtStart || !mapState.m || !r.some(Boolean)) return;
      paintRoute(plan, false);
    });
  }
}

/* ---------- калькулятор поездки ---------- */
var dlg = $("#dlg"), st = null, infoId = null;
function initialTrip(ev,city){
  var exact = ev.dates && ev.dates.start;
  var base = exact ? ev.dates : (ev.suggest || {});

  const st = {
    ev: ev, city: city, route: "", via:"same", last:base.end ? addDays(base.end,2) : "", bag: "cabin", visa: !city.visaFree,
    fee: ev.fee == null ? 0 : ev.fee, food: 30, own: "",
    dep: base.start ? addDays(base.start, -1) : "", ret: base.end ? addDays(base.end, 1) : "",
    guess: !exact && !!ev.suggest
  };
  st.route=rankRoutes(city,st).best;
  return st;
}
function openCalc(id,recall=false) {
  var ev = S.events.filter(function (e) { return e.id === id || (e.portalId != null && String(e.portalId) === String(id)); })[0];
  if (!ev || !ev.city) return;
  var city = S.cities[ev.city];
  if (!city || !S.cityRoutes[city.key]) return;
  infoId=null;
  activeModalEvId = ev.id;
  activeModalKind = "calc";
  st=initialTrip(ev,city);
  if(recall&&entry(ev).calc)Object.assign(st,entry(ev).calc.options);
  renderDlg();
  if (!dlg.open) dlg.showModal();
  emitContext();
  drawRoute();
  Fares.refreshTrend(redrawPrices);
  requestPrices();
}
function seg(group, items, cur) {
  return '<div class="seg" data-g="' + group + '">' + items.map(function (i) {
    return '<button type="button" data-v="' + i[0] + '" aria-pressed="' + (cur === i[0]) + '">' + esc(i[1]) + '</button>';
  }).join("") + '</div>';
}
function pickerHtml() {
  var rk = rankRoutes(st.city), R = S.eurRub;
  var quick = [["best", "r_best"], ["fast", "r_fast"], ["cheap", "r_cheap"]].map(function (q) {
    return '<button type="button" data-pick="' + q[0] + '" aria-pressed="' + (st.route === rk[q[0]]) + '">' + esc(tr(q[1])) + '</button>';
  }).join("");
  var cards = rk.list.map(function (r) {
    var badges = (r.key === rk.fast ? '<span class="bd f">' + esc(tr("r_fast")) + '</span>' : "") + (r.key === rk.cheap ? '<span class="bd c">' + esc(tr("r_cheap")) + '</span>' : "") + (r.key === rk.best ? '<span class="bd b">' + esc(tr("r_best")) + '</span>' : "");
    var t = r.explicitBack || Math.abs(r.hOut - r.hBack) > 1 ? tr("r_out") + " " + fmtH(r.hOut) + " · " + tr("r_back") + " " + fmtH(r.hBack) : fmtH(r.hOut);
    return '<button type="button" class="rc" data-route="' + r.key + '" aria-pressed="' + (st.route === r.key) + '"><span class="rc-n">' + esc(L(S.transport[r.key].name)) + '</span>' +
      '<span class="rc-m">' + esc(tr("r_tickets")) + ' ≈ ' + rub(r.cost * R) + ' · ' + esc(t) + '</span>' + (badges ? '<span class="rc-b">' + badges + '</span>' : "") + '</button>';
  }).join("");
  return '<div class="quick">' + quick + '</div><div class="rcs">' + cards + '</div>';
}
function returnPicker() {
  var title=L({ru:"Обратно в Петербург",en:"Back to Saint Petersburg"});
  var buttons=Object.keys(S.returnRoutes).map(function(via){
    var row=S.returnRoutes[via];
    return '<button type="button" class="return-option" data-return="'+via+'" aria-pressed="'+(st.via===via)+'">'+
      '<strong>'+esc(L(row.name))+'</strong><span>'+esc(L(row.note))+'</span></button>';
  }).join("");
  return '<div class="fld return-field"><span class="lab" id="return-heading">'+esc(title)+'</span>'+
    '<div class="return-options" role="group" aria-labelledby="return-heading">'+buttons+'</div>'+
    '<p class="hint return-tip"'+(st.via==="same"?" hidden":"")+'>'+
    esc(L({ru:"Билеты покупаются отдельно. Проверьте пересадки, условия пересечения границы и запас времени до поезда или рейса.",en:"Tickets are separate. Check connections and border entry rules, and leave enough time for your onward train or flight."}))+'</p></div>';
}
function finalFlightField() {
  return '<div class="fld last-leg" id="kgd-date"'+(st.via==="gdn"?"":" hidden")+'>'+
    '<label for="i-kgd">'+esc(L({ru:"Вылет из Калининграда в Петербург",en:"Flight from Kaliningrad to Saint Petersburg"}))+'</label>'+
    '<input id="i-kgd" aria-describedby="kgd-hint" type="date" min="'+esc(st.ret)+'" value="'+esc(st.last)+'">'+
    '<div class="hint" id="kgd-hint">'+esc(L({ru:"По умолчанию вылет на следующий день после начала обратной поездки. Ночёвка и ожидание на границе в расчёт не входят.",en:"By default the flight is the day after your return journey starts. Overnight stays and border delays are not included."}))+'</div></div>';
}
function validTravelDates() {
  return st.dep && st.ret && st.dep>=todayISO() && st.ret>=st.dep &&
    (st.via!=="gdn" || (st.last && st.last>=st.ret));
}
function ticketLinks(info) {
  var journey=Fares.search(info,st), to=journey.to, dated=validTravelDates();
  var outDate=dated?st.dep:"", backDate=dated?st.ret:"", links="";
  function link(href,label,pri){
    links+='<a class="btn '+(pri?"pri":"line")+'" href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
  }
  function flight(from,dest,date,caption){
    link(avia1(from,dest,date),caption+" · "+from+" → "+dest,true);
  }
  if(st.via==="same"){
    link(avia("LED",to,outDate,backDate),tr("d_buy")+" · LED ⇄ "+to,true);
  }else{
    flight("LED",to,outDate,tr("l_out"));
    if(st.via==="vno"){
      if(journey.mode==="outbound"){
        link("https://luxexpress.eu/routes/tallinn-vilnius/",L({ru:"Автобус Таллин → Вильнюс",en:"Bus Tallinn → Vilnius"}));
      }else flight(to,"VNO",backDate,tr("l_back"));
      link("https://ecolines.net/ru-LT/offers/vilnius-minsk-bus",tr("l_msqvno"));
      link("https://travel.yandex.ru/trains/minsk--saint-petersburg/",tr("l_rzd"));
    }else{
      if(to==="WAW")link("https://www.intercity.pl/",L({ru:"Поезд Варшава → Гданьск",en:"Train Warsaw → Gdańsk"}));
      else flight(to,"GDN",backDate,tr("l_back"));
      link("https://avl39.ru/news/s-01-07-2026-novyy-mezhdunarodnyy-marshrut-899-g-kaliningrad-gdansk/",L({ru:"Автобус Гданьск → Калининград",en:"Bus Gdańsk → Kaliningrad"}));
      flight("KGD","LED",dated?st.last:"",L({ru:"В Петербург",en:"To Saint Petersburg"}));
    }
  }
  link("https://www.tbank.ru/travel/flights/routes/LED/"+to+"/",tr("l_tbank"));
  return links;
}

function renderDlg() {
  destroyMap();
  var ev = st.ev, city = st.city;
  dlg.innerHTML =
    '<div class="dlg-head">' + flag(city.flag) + '<h3>' + esc(L(ev.title)) + ' · ' + esc(L(city.name)) + '</h3><button class="dlg-x" type="button" data-close aria-label="' + esc(tr("d_close")) + '">✕</button></div>' +
    '<div class="dlg-body">' +
      '<div class="fld"><span class="lab">' + esc(tr("r_pick")) + '</span><div id="route-pick">' + pickerHtml() + '</div></div>' +
      returnPicker() +
      '<div class="lab" style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:6px">' + esc(tr("m_h")) + '</div><div id="route-map" class="rmap"></div><div id="route-sum" class="rsum"></div>' +
      '<div class="two">' +
        '<div class="fld"><span class="lab">' + esc(tr("d_bag")) + '</span>' + seg("bag", [["cabin", tr("bag_cabin")], ["checked", tr("bag_checked")]], st.bag) + '</div>' +
        '<div class="fld"><span class="lab">' + esc(tr("d_visa")) + '</span>' + seg("visa", [["yes", tr("visa_yes")], ["no", tr("visa_no")]], st.visa ? "yes" : "no") + '</div>' +
      '</div>' +
      '<div class="two">' +
        '<div class="fld"><label for="i-dep">' + esc(tr("d_dep")) + '</label><input id="i-dep" type="date" value="' + esc(st.dep) + '"></div>' +
        '<div class="fld"><label for="i-ret">' + esc(tr("d_ret")) + '</label><input id="i-ret" type="date" value="' + esc(st.ret) + '"></div>' +
      '</div>' +
      '<div class="hint" style="margin:-6px 0 12px">' + esc(tr("d_dates_hint")) + (st.guess ? ' ' + esc(tr("d_guess")) : "") + '</div>' +
      finalFlightField() +
      '<div class="two">' +
        '<div class="fld"><label for="i-fee">' + esc(tr("d_fee")) + '</label><input id="i-fee" type="number" min="0" step="5" value="' + esc(st.fee) + '"></div>' +
        '<div class="fld"><label for="i-food">' + esc(tr("d_food")) + '</label><input id="i-food" type="number" min="0" step="5" value="' + esc(st.food) + '"></div>' +
      '</div>' +
      '<div class="fld"><label for="i-own">' + esc(tr("d_own")) + '</label><input id="i-own" type="number" min="0" step="10" value="' + esc(st.own) + '" placeholder="—"><div class="hint">' + esc(tr("d_own_hint")) + '</div></div>' +
      '<div id="calc-res" aria-live="polite"></div>' +
    '</div>';
  calcRes();
  drawRoute();
}
function avia(from, to, a, b) {
  if (a && b) return "https://www.aviasales.ru/search/" + from + ddmm(a) + to + ddmm(b) + "1";
  return "https://www.aviasales.ru/routes/" + from.toLowerCase() + "/" + to.toLowerCase();
}
function avia1(from, to, a) {
  return a ? "https://www.aviasales.ru/search/" + from + ddmm(a) + to + "1" : "https://www.aviasales.ru/routes/" + from.toLowerCase() + "/" + to.toLowerCase();
}
var priceTimer, priceSerial = 0;
function redrawPrices() {
  if(!st || !dlg.open || !$("#route-pick")) return;
  $("#route-pick").innerHTML=pickerHtml();
  calcRes();
}
function requestPrices() {
  clearTimeout(priceTimer);
  var serial=++priceSerial, current=st;
  var q = Fares.search(routeInfo(st.route,st.city),st);
  if(!q || !validTravelDates()) {
    st.price={status:"dates"};
  } else if(+st.own>0 || location.protocol==="file:") {
    st.price={status:"estimate"};
  } else {
    st.price={status:"loading"};
    priceTimer = setTimeout(async function(){
      var response=await Fares.lookup(q);
      if (priceSerial!==serial || st!==current || !dlg.open || !$("#calc-res")) return;
      current.price=response;captureFare(q,response);
      redrawPrices();
    },300);
  }
  redrawPrices();
}
function priceMessage(info, own) {
  var quote=st.price||{}, warning="", heading="", text="", links="";
  if(st.ev.fee==null && !(+st.fee>0)) warning=L({ru:"Взнос не указан и не входит в итог.",en:"The fee is unknown and excluded from the total."});
  if(own>0) {
    heading=L({ru:"Используется ваша цена",en:"Using your own fare"});
    text=L({ru:"Багаж повторно не прибавляется.",en:"Baggage is not added a second time."});
  } else if(quote.status==="partial") {
    heading=L({ru:"Aviasales нашёл цены на часть перелётов",en:"Aviasales found some of the fares"});
    text=L({ru:"В таблице указаны цены из недавних поисков. Для остальных участков приведена оценка.",en:"The table shows recent fares where available. The other legs are estimates."});
  } else if(quote.status==="found") {
    var trip=quote.mode==="return"?"LED ⇄ "+quote.to:"LED → "+quote.to;
    if(quote.mode==="mixed")trip+=" → VNO";
    if(quote.mode==="gdansk")trip+=(quote.to==="WAW"?"":" → GDN")+" · KGD → LED";
    heading="Aviasales · "+trip+" · "+nf(quote.rub)+" ₽";
    var checked=new Date(quote.updated).toLocaleString(locale(),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    text=L({ru:"Цена из недавних поисков. Проверено "+checked+". Пересадки могут отличаться от схемы. Наземная часть и багаж считаются отдельно.",en:"Fare from recent searches. Checked "+checked+". Connections may differ from the map. Ground transport and bags are estimated separately."});
  } else {
    heading=L({ru:"Ориентировочная стоимость",en:"Estimated cost"});
    if(quote.status==="dates")text=L({ru:"Выберите даты отъезда и возвращения, начиная с сегодняшнего дня. ",en:"Enter departure and return dates starting today. "});
    if(quote.status==="missing")text=L({ru:"На выбранные даты в Aviasales нет данных. ",en:"No cached fare for these dates. "});
    if(quote.status==="unavailable")text=L({ru:"Сервис цен не ответил. ",en:"Fare service unavailable. "});
    if(quote.status==="loading")heading=L({ru:"Проверяем цены на ваши даты…",en:"Checking fares for your dates…"});
    if(st.via==="gdn" && (!st.last || st.last<st.ret))text=L({ru:"Укажите вылет из Калининграда не раньше начала обратного пути. ",en:"Select a Kaliningrad departure on or after the start of your return trip. "});
    if(info.profile.length) {
      var year=Array.from(new Set(info.profile.map(function(x){return x.year;}))).join(", ");
      var date=new Date(Fares.stamp()).toLocaleDateString(locale());
      text+=L({ru:"Для части пути использована помесячная статистика Aviasales за "+year+" г. Для других участков взяты примерные тарифы и расстояния. Данные от "+date+".",en:"Part of this journey uses Aviasales monthly figures for "+year+". Other legs use reference fares and distance estimates. Data as of "+date+"."});
      links=info.profile.map(function(item){
        return '<a target="_blank" rel="noopener" href="https://www.aviasales.ru/routes/'+esc(item.code.toLowerCase().replace("-","/"))+'">'+esc(item.code.replace("-"," → "))+' ↗</a>';
      }).join(" ");
    }else text+=L({ru:"Расчёт по расстоянию и примерным тарифам. Точную цену проверьте в поиске билетов.",en:"Estimate based on distances and reference fares. Check the fare in the ticket search."});
  }
  return '<div class="fare-note'+(quote.status==="found" && !own?" quoted":"")+'"><strong>'+esc(heading)+'</strong><div>'+esc(text)+'</div>'+
    (links?'<div class="fare-links">'+links+'</div>':"")+(warning?'<div class="fare-warning">'+esc(warning)+'</div>':"")+'</div>';
}

function tripTotals(st,info) {
  var R = S.eurRub;
  var own = parseFloat(st.own) || 0, fee = parseFloat(st.fee) || 0, food = parseFloat(st.food) || 0;
  var quoted = own<=0 && st.price && st.price.status==="found";
  var split=own<=0 && st.price && st.price.status==="partial" ? Fares.splitFare(info,st.price,R) : null;
  var ticket = own > 0 ? own : split ? split.cost : quoted ? st.price.rub/R + info.ground : info.cost;
  var bag = (own > 0 || !info.hasAir) ? 0 : S.baggage[st.bag];
  var visa = st.visa ? S.visaRub : 0;
  var totalEur = ticket + bag + fee + food;
  var total = totalEur * R + visa;
  return {R,info,own,fee,food,quoted,split,ticket,bag,visa,totalEur,total};
}
function calcRes(){
  var {R,info,own,fee,food,quoted,split,ticket,bag,visa,totalEur,total}=tripTotals(st,routeInfo(st.route,st.city));
  var rows = [
    [own > 0 ? tr("r_ticket_own") : tr("r_ticket"), rub(ticket * R)]
  ];
  if (quoted || split) {
    rows=split ? split.rows.map(function(row){
      return [row.label+(row.estimated ? L({ru:" · оценка",en:" · estimate"}) : " · Aviasales"),row.estimated ? rub(row.rub) : nf(row.rub)+" ₽"];
    }) : [[L({ru:"Авиабилеты",en:"Airfare"}),nf(st.price.rub)+" ₽"]];
    if(info.ground>0) rows.push([L({ru:"Наземный транспорт, оценка",en:"Ground transport, estimate"}),rub(info.ground*R)]);
  }
  if (bag > 0) rows.push([tr("r_bag"), rub(bag * R)]);
  rows.push([tr("r_fee"), st.ev.fee==null && !fee ? "—" : rub(fee * R)], [tr("r_food"), rub(food * R)]);
  if (visa > 0) rows.push([tr("r_visa"), rub(visa)]);

  var hasD=validTravelDates(), links=ticketLinks(info);
  $("#calc-res").innerHTML = priceMessage(info,own) +
    '<div class="res"><table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + r[1] + '</td></tr>'; }).join("") +
    '<tr class="total"><td>' + esc(tr("r_total")) + '</td><td>' + rub(total) + '</td></tr>' +
    '<tr class="sub"><td>' + esc(tr("r_eur")) + '</td><td>' + eur(total / R) + '</td></tr></table></div>' +
    '<button class="btn pri" type="button" data-save-trip>'+bi("Сохранить расчёт","Save estimate")+'</button>'+fareGraph(info)+
    '<div class="links">' + links + '</div>' +
    (hasD ? "" : '<div class="hint">' + esc(tr("l_nodates")) + '</div>') +
    '<p class="note rate-note' + (S.rateLive ? " live" : "") + '" style="margin-top:12px">' + esc(rateLine()) + '</p>' +
    '<p class="note" style="margin-top:8px">' + esc(tr("d_disclaimer")) + '</p>';
}
function rateLine() {
  var r = String(S.eurRub.toFixed(2)).replace(".", L({ ru: ",", en: "." }));
  if (S.rateLive) return L({ ru: "Курс ЦБ РФ на " + S.rateDate + ": 1 € = " + r + " ₽ (обновлён онлайн)", en: "CBR rate on " + S.rateDate + ": 1 € = " + r + " ₽ (updated online)" });
  if (S.rateDate) return bi("Последний сохранённый курс ЦБ РФ на " + S.rateDate + ": 1 € = " + r + " ₽", "Last saved CBR rate on " + S.rateDate + ": 1 € = " + r + " ₽");
  return L({ ru: "Курс примерный: 1 € ≈ " + r + " ₽ (не удалось загрузить курс ЦБ)", en: "Approximate rate: 1 € ≈ " + r + " ₽ (could not load the CBR rate)" });
}
/* живой курс евро с ЦБ РФ (открытый API, ключ не нужен) */

let ratePending;
const rateStorage = "lg-eur-rate";

function applyRate(rate, live) {
  const age = Date.now() - Date.parse(rate?.date);
  const v = rate?.eurRub;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rate?.date || "") || !Number.isFinite(age) ||
      age < -2 * 86400000 || age > 18 * 86400000 || !(v >= 20 && v <= 400)) return false;
  const changed = v !== baseSite.eurRub;
  const [year, month, day] = rate.date.split("-");
  baseSite.rateDate = [day, month, year].join(".");
  baseSite.eurRub = v;
  baseSite.rateLive = live;
  if (st && dlg?.open && $("#calc-res")) redrawPrices();
  if (changed && route().page === "travel" && !dlg?.open) {
    const panel = $(".voy .ask"), keep = panel?.open, filters = $(".vfilters")?.open;
    render(false);
    if (keep && $(".voy .ask")) $(".voy .ask").replaceWith(panel);
    if ($(".vfilters")) $(".vfilters").open = filters;
  }
  return true;
}
async function loadRate() {
  if (!window.fetch || ratePending) return ratePending;
  ratePending = (async () => {
    const candidates = [
      ...(location.protocol === "file:" ? [] : ["/.netlify/functions/rate"]),
      "https://www.cbr-xml-daily.ru/daily_json.js"
    ];
    for (const url of candidates) {
      try {
        const reply = await fetch(url, {signal: AbortSignal.timeout(12000)});
        if (!reply.ok) continue;
        const payload = await reply.json();
        const rate = url.startsWith("/") ? payload : {
          eurRub: payload.Valute?.EUR?.Value / payload.Valute?.EUR?.Nominal,
          date: String(payload.Date || "").slice(0, 10)
        };
        if (applyRate(rate, true)) {
          try { localStorage.setItem(rateStorage, JSON.stringify(rate)); } catch (_) {}
          return;
        }
      } catch (_) {}
    }
  })();
  try { await ratePending; } finally { ratePending = null; }
}
queueMicrotask(() => {
  try {
    const cachedRate = JSON.parse(localStorage.getItem(rateStorage) || "null");
    if (cachedRate) applyRate(cachedRate, false);
  } catch (_) {}
  loadRate();
});
setInterval(loadRate, 3600000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) loadRate(); });


/* ---------- окно с фото для события расписания ---------- */
function openPopup(i) {
  var e = S.schedule[i];
  if (!e) return;
  infoId = null; st = null; destroyMap();
  dlg.innerHTML = '<div class="dlg-head"><h3>' + esc(L(e.title)) + '</h3><button class="dlg-x" type="button" data-close aria-label="' + esc(tr("d_close")) + '">✕</button></div>' +
    '<div class="dlg-body localInfo"><strong>'+[evDates(e),e.time,L(e.place)].filter(Boolean).map(esc).join(" · ")+'</strong>'+
    (e.popup?'<figure class="pop-ph"><img src="' + esc(e.popup.photo) + '" alt=""><figcaption class="pop-over">' + esc(L(e.popup.text)) + '</figcaption></figure>' +
    (e.popup.note ? '<div class="pop-n">' + esc(L(e.popup.note)) + '</div>' : ""):"")+
    (e.desc&&L(e.desc)!==L(e.popup?.note)?'<p>'+esc(L(e.desc))+'</p>':e.popup?"":'<p>'+bi("Описание пока не опубликовано.","No description has been published yet.")+'</p>')+
    '<div class="links">'+(e.link?'<a class="btn pri" href="'+esc(e.link)+'" target="_blank" rel="noopener">'+bi("Страница встречи","Event page")+' ↗</a>':"")+
    (evEnd(e)>=todayISO()?'<button type="button" data-ics="'+i+'" class="btn line">+ '+esc(tr("ics_cal"))+'</button>':"")+'</div></div>';
  if (!dlg.open) dlg.showModal();
}

/* ---------- карточка мероприятия внутри сайта ---------- */
function esIcon(k) {
  var P = {
    cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    glass: '<path d="M6 2h12M6 22h12M7 2v5l5 5 5-5V2M7 22v-5l5-5 5 5v5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.74"/>',
    undo: '<path d="M3 10h11a5 5 0 0 1 0 10H9"/><path d="M7 6 3 10l4 4"/>',
    org: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5 15.4 17.5M15.4 6.5 8.6 10.5"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    heart: '<path d="M12 20.4s-7.4-4.6-9.4-9C1.1 8 3 4.5 6.6 4.5c2 0 3.5 1.1 4.4 2.4h2c.9-1.3 2.4-2.4 4.4-2.4 3.6 0 5.5 3.5 4 6.9-2 4.4-9.4 9-9.4 9z"/>',
    star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z"/>'
  };
  return '<svg class="es-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || "") + '</svg>';
}
function eventAlbum(photos, name, tagBadge) {
  return '<div class="es-hero-wrap"><a href="'+esc(photos[0])+'" class="event-hero" target="_blank" rel="noopener noreferrer">' +
    '<img src="'+esc(photos[0])+'" alt="'+esc(name)+'" referrerpolicy="no-referrer"></a>' +
    (tagBadge ? '<span class="es-tag-pill">' + esIcon("star") + esc(tagBadge) + '</span>' : '') + '</div>';
}
function eventThumbs(photos) {
  if (photos.length <= 1) return "";
  var label = L({ru:"Фото",en:"Photo"});
  return '<div class="es-thumbs" role="group" aria-label="'+label+'">'+photos.map(function(url,i){
    return '<button type="button" data-photo="'+i+'" aria-pressed="'+(i===0)+'" aria-label="'+label+' '+(i+1)+' / '+photos.length+'">'+
      '<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(url)+'" alt=""></button>';
  }).join("")+'</div>';
}
function selectPhoto(btn) {
  var wrap=btn.closest('.es-left,.event-album'), hero=wrap&&$('.event-hero',wrap);
  if(!wrap||!hero)return;
  wrap.querySelectorAll('[data-photo]').forEach(function(b){b.setAttribute("aria-pressed", String(b===btn));});
  hero.href=$("img",btn).src;
  $("img",hero).src=hero.href;
}
dlg.addEventListener('keydown',function(e){
  var b=e.target.closest('[data-photo]');
  if(!b||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  var next=e.key==='ArrowLeft'?b.previousElementSibling||b.parentNode.lastElementChild:b.nextElementSibling||b.parentNode.firstElementChild;
  next.focus();selectPhoto(next);
});
function esMetaCard(icon, label, value, sub) {
  return '<div class="es-meta-card"><div class="es-mk">' + esIcon(icon) + '<span>' + esc(label) + '</span></div><b>' + esc(String(value)) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
}
function openInfo(id) {
  var ev = S.events.find(function (e) { return e.id === id || (e.portalId != null && String(e.portalId) === String(id)); });
  if (!ev) return;
  var city = ev.city ? S.cities[ev.city] : null, hasRoute = !!(city && S.cityRoutes[city.key]);
  infoId = id; st = null;
  activeModalEvId = ev.id;
  activeModalKind = "info";
  destroyMap();
  var place = city ? L(city.name) + ", " + L(city.country) : L(ev.placeText) || (ev.online ? tr("t_online") : tr("t_city_tbd"));
  var saved = window.EVENT_DETAILS[ev.portalId];
  var photos = saved && saved.photos.length ? saved.photos : [ev.cover || ev.logo];
  var tagLabel = ev.tag ? tr("tag_" + ev.tag) : "";
  var stageVal = entry(ev).stage || 0;
  var isFav = !!entry(ev).fav;
  var isCmp = book.compare.includes(ev.id);
  var appPeriod = ev.deadline ? (ev.opens ? fmtRange(ev.opens, ev.deadline) : fmtDay(ev.deadline, true)) : "";
  var metaCards = [
    esMetaCard("cal", tr("i_dates"), evDatesText(ev)),
    esMetaCard("pin", tr("i_place"), place, ev.org || ""),
    esMetaCard("cash", tr("i_fee"), L(ev.feeText))
  ];
  if (appPeriod) metaCards.push(esMetaCard("glass", tr("apply_period"), appPeriod));
  if (ev.registered > 0) metaCards.push(esMetaCard("users", bi("Подано заявок", "Applicants"), ev.registered + (lang === "ru" ? " чел." : "")));
  if (ev.cancel) metaCards.push(esMetaCard("undo", bi("Срок отмены", "Cancellation deadline"), fmtDay(ev.cancel, true)));
  if (ev.org) metaCards.push(esMetaCard("org", tr("i_org"), ev.org));
  if (tagLabel) metaCards.push(esMetaCard("tag", tr("i_tag"), tagLabel));
  else if (ev.max > 0) metaCards.push(esMetaCard("users", bi("Всего мест", "Capacity"), ev.max));

  var chips = [
    '<span class="es-chip">' + esIcon("globe") + esc(bi("Язык: Английский (ENG)", "Language: English (ENG)")) + '</span>'
  ];
  if (ev.max > 0) chips.push('<span class="es-chip">' + esIcon("users") + esc(bi("Мест: " + ev.max, "Capacity: " + ev.max)) + '</span>');
  if (tagLabel) chips.push('<span class="es-chip">' + esIcon("tag") + esc(bi("Тип: " + tagLabel, "Type: " + tagLabel)) + '</span>');
  chips.push('<span class="es-chip">' + esIcon("pin") + esc(ev.online ? bi("Формат: Онлайн", "Format: Online") : bi("Формат: Офлайн", "Format: In-person")) + '</span>');

  var canIcs = !!(ev.dates && ev.dates.start);
  var visaHtml = "";
  if (city && city.visaFree) {
    visaHtml = '<div class="es-info-card es-visa"><div class="es-ik">🇷🇺 <b>' + esc(tr("visa_h")) + ':</b> <span class="es-visa-free">' + esc(bi("Без визы", "Visa-free")) + '</span></div><p>' + esc(tr("visa_free")) + '</p></div>';
  } else if (city && city.visa) {
    var n = city.visa.stars || 0;
    visaHtml = '<div class="es-info-card es-visa"><div class="es-ik">🇷🇺 <b>' + esc(tr("visa_h")) + ':</b> <span class="stars" title="' + n + ' / 5" aria-label="' + n + ' ' + esc(tr("visa_of")) + '">' +
      "★★★★★".slice(0, n) + '<i>' + "★★★★★".slice(0, 5 - n) + '</i></span> <span class="es-vnum">(' + n + ' ' + esc(bi("из", "of")) + ' 5)</span></div><p>' + esc(L(city.visa)) + '</p></div>';
  }
  var hasWeather = !!(city && !ev.online && ev.dates && ev.dates.start);
  var infoPair = (hasWeather || visaHtml)
    ? '<div class="es-info-pair' + (hasWeather && visaHtml ? '' : ' single') + '">' +
        (hasWeather ? '<div class="es-info-card es-weather"><div class="outlook"></div></div>' : '') +
        visaHtml +
      '</div>'
    : '';

  var userBox = '<div class="es-user-box">' +
    '<div class="es-user-actions">' +
      '<button type="button" class="es-fav" data-fav="' + esc(ev.id) + '" aria-pressed="' + isFav + '" aria-label="' + esc(bi("В избранное", "Favourite")) + '">' + esIcon("heart") + '</button>' +
      (canCompare(ev) ? '<button type="button" class="es-cmp" data-compare="' + esc(ev.id) + '" aria-pressed="' + isCmp + '">' + (isCmp ? "✓ " : "＋ ") + esc(bi("Сравнить", "Compare")) + '</button>' : '') +
      '<label class="es-stage-lbl"><span>' + esc(bi("Мой статус:", "My status:")) + '</span>' +
        '<select class="es-stage-select" data-stage="' + esc(ev.id) + '" data-val="' + stageVal + '">' +
          [bi("Не указан","None"),bi("Хочу поехать","Interested"),bi("Заявка отправлена","Applied"),bi("Принят(а)","Accepted"),bi("Участвовал(а)","Attended")].map(function (s, i) { return '<option value="' + i + '"' + (stageVal === i ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join("") +
        '</select>' +
      '</label>' +
    '</div>' +
    '<small>' + esc(bi("Видно только вам · Заявка подаётся отдельно на портале", "Private · Apply separately on the ESTIEM portal")) + '</small>' +
  '</div>';

  var missing = byPeriod(ev) === "past"
    ? L({ru:"В архиве портала нет подробной программы.",en:"The portal archive has no detailed programme."})
    : L({ru:"Организаторы пока не опубликовали подробную программу.",en:"The organisers haven’t published a detailed programme yet."});

  dlg.innerHTML =
    '<div class="dlg-head">' + (city ? flag(city.flag) : "") + '<h3 id="event-name">' + esc(L(ev.title)) + (tagLabel ? ' <span class="es-htag">· ' + esc(tagLabel) + '</span>' : '') + '</h3><button class="dlg-x" type="button" data-close aria-label="' + esc(tr("d_close")) + '">✕</button></div>' +
    '<div class="dlg-body event-sheet">' +
      '<div class="es-top">' +
        '<div class="es-left">' +
          '<div class="event-media">' + eventAlbum(photos, L(ev.title), tagLabel) + '</div>' +
          '<div class="es-chips">' + chips.join("") + '</div>' +
          '<div class="es-actions-bar">' +
            '<div class="es-act-btns">' +
              (canIcs ? '<button type="button" class="es-act-btn" data-ev-ics="' + esc(ev.id) + '">' + esIcon("cal") + '<span>' + esc(bi("Добавить в календарь", "Add to calendar")) + '</span></button>' : '') +
              '<button type="button" class="es-act-btn" data-ev-share="' + esc(ev.id) + '">' + esIcon("share") + '<span>' + esc(bi("Поделиться", "Share")) + '</span></button>' +
            '</div>' +
            eventThumbs(photos) +
          '</div>' +
        '</div>' +
        '<div class="es-right">' +
          (ev.deadline ? '<span class="event-status' + (stillOpen(ev) ? ' accepting' : '') + '">' + esIcon("glass") + esc(stillOpen(ev) ? bi("Заявки открыты: ", "Open: ") : bi("Заявки: ", "Applications: ")) + esc(application(ev)) + '</span>' : '') +
          '<h4 class="es-title">' + esc(L(ev.title)) + '</h4>' +
          '<p class="es-sub">' + esc(place) + ' · ' + esc(evDatesText(ev)) + '</p>' +
          '<h5 class="es-about-h">' + esc(bi("О мероприятии", "About the event")) + '</h5>' +
          '<p class="es-desc"' + (ev.descAuto ? ' lang="en"' : '') + '>' + esc(L(ev.desc)) + '</p>' +
          '<p class="event-note">' + esc(saved ? (saved.note ? L(saved.note) : missing) : "") + '</p>' +
          userBox +
        '</div>' +
      '</div>' +
      '<div class="es-meta-grid">' + metaCards.join("") + '</div>' +
      infoPair +
      (ev.online ? '<p class="es-online-note">' + esc(tr("t_online_note")) + '</p>' : '') +
      '<div class="es-footer">' +
        (hasRoute ? '<button class="btn pri" type="button" data-calc="' + esc(ev.id) + '">' + esIcon("send") + '<span>' + esc(tr("t_calc")) + '</span></button>' : '') +
        (ev.link && (ev.portalId || byPeriod(ev) !== "past") ? '<a class="btn ' + (hasRoute ? 'line' : 'pri') + '" href="' + esc(ev.link) + '" target="_blank" rel="noopener">' + esc(tr("i_link")) + '</a>' : '') +
      '</div>' +
    '</div>';
  if (!dlg.open) dlg.showModal();
  emitContext();
  dlg.scrollTop = 0;
  var sheet = $('.event-sheet', dlg);
  if (hasWeather) weather($('.outlook', sheet), city, ev.dates);
  if (ev.portalId && byPeriod(ev) !== "past" && (!saved || !saved.note || !saved.photos.length) && /^https?:$/.test(location.protocol) && window.AbortSignal && AbortSignal.timeout) {
    fetch('/.netlify/functions/event?id=' + ev.portalId, { signal: AbortSignal.timeout(11500) })
      .then(function (r) { if (!r.ok) throw Error(); return r.json(); })
      .then(function (data) {
        if (!sheet.isConnected || !dlg.open || infoId !== id || data.id !== ev.portalId) return;
        if (!saved || !saved.note) {
          var note = $('.event-note', sheet);
          if (data.text && data.text !== L(ev.desc)) {
            note.textContent = data.text;
            note.lang = 'en';
          } else if (!ev.descAuto) {
            note.textContent = data.text || missing;
            if (data.text) note.lang = 'en';
          }
        }
        if (!saved || !saved.photos.length) {
          var pics = data.photos.filter(function (s) { return new URL(s).origin === "https://estiem.blob.core.windows.net"; });
          if (pics.length) {
            $('.event-media', sheet).innerHTML = eventAlbum(pics, L(ev.title), tagLabel);
            var bar = $('.es-actions-bar', sheet);
            var oldT = $('.es-thumbs', bar);
            if (oldT) oldT.remove();
            if (pics.length > 1) bar.insertAdjacentHTML('beforeend', eventThumbs(pics));
          }
        }
        if ((!(ev.max > 0) && data.max > 0) || (!ev.cancel && data.cancel)) {
          var grid = $('.es-meta-grid', sheet);
          if (grid && !(ev.max > 0) && data.max > 0) grid.insertAdjacentHTML('beforeend', esMetaCard("users", bi("Всего мест", "Capacity"), data.max));
          if (grid && !ev.cancel && data.cancel) grid.insertAdjacentHTML('beforeend', esMetaCard("undo", bi("Срок отмены", "Cancellation deadline"), fmtDay(data.cancel, true)));
        }
      }).catch(function () {/* Keep the bundled description and artwork. */});
  }
}

dlg.addEventListener("change", function (e) {
  var sel = e.target.closest("[data-stage]");
  if (sel) sel.dataset.val = sel.value;
});
dlg.addEventListener("click", function (e) {
  if (e.target === dlg || e.target.closest("[data-close]")) { dlg.close(); return; }
  var photo = e.target.closest('[data-photo]');
  if (photo) { selectPhoto(photo); return; }
  var evIcs = e.target.closest('[data-ev-ics]');
  if (evIcs) {
    var ie = eventBy(evIcs.dataset.evIcs);
    if (ie && ie.dates && ie.dates.start) {
      var ic = ie.city ? S.cities[ie.city] : null;
      var ip = ic ? L(ic.name) + ", " + L(ic.country) : (L(ie.placeText) || (ie.online ? tr("t_online") : ""));
      icsDownload([{ title: ie.title, start: ie.dates.start, end: ie.dates.end || ie.dates.start, place: { ru: ip, en: ip }, desc: ie.desc, link: ie.link }], "estiem-" + ie.id + ".ics");
    }
    return;
  }
  var evSh = e.target.closest('[data-ev-share]');
  if (evSh) {
    var se = eventBy(evSh.dataset.evShare);
    var shareUrl = (se && se.link) || location.href;
    var sp = evSh.querySelector("span"), orig = sp ? sp.textContent : "";
    function flashDone() {
      if (!sp) return;
      sp.textContent = bi("Скопировано ✓", "Copied ✓");
      setTimeout(function () { sp.textContent = orig; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(flashDone).catch(function () { flashDone(); });
    } else {
      var ta = document.createElement("textarea"); ta.value = shareUrl; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove(); flashDone();
    }
    return;
  }
  if (!st) return;
  var choice=e.target.closest("[data-return]");
  if(choice){
    st.via=choice.dataset.return;
    dlg.querySelectorAll("[data-return]").forEach(function(el){el.setAttribute("aria-pressed",String(el===choice));});
    $(".return-tip",dlg).hidden=st.via==="same";
    $("#kgd-date",dlg).hidden=st.via!=="gdn";
    requestPrices();drawRoute();
    return;
  }
  var pk = e.target.closest("[data-pick]"), rt = e.target.closest("[data-route]");
  if (pk || rt) {
    st.route = pk ? rankRoutes(st.city)[pk.dataset.pick] : rt.dataset.route;
    requestPrices(); drawRoute();
    return;
  }
  var b = e.target.closest(".seg button");
  if (!b) return;
  var g = b.parentNode.dataset.g, v = b.dataset.v;
  if (g === "visa") st.visa = (v === "yes"); else st[g] = v;
  [].forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  calcRes();
});
dlg.addEventListener("close", function () { clearTimeout(priceTimer); ++priceSerial; infoId = null; st = null; if (activeModalKind !== "visa") { activeModalEvId = null; activeModalKind = null; emitContext(); } destroyMap(); });
(function () { var _vsd = document.getElementById("vsd"); if (_vsd) _vsd.addEventListener("close", function () { if (activeModalKind === "visa") { activeModalEvId = null; activeModalKind = null; emitContext(); } }); })();
dlg.addEventListener("input", function (e) {
  if (!st) return;
  var m = { "i-dep": "dep", "i-ret": "ret", "i-fee": "fee", "i-food": "food", "i-own": "own" }[e.target.id];
  if(e.target.id==="i-kgd"){
    st.last=e.target.value;
    requestPrices();
    return;
  }
  if(!m)return;
  if(m==="ret"){
    var follow=!st.last || !st.ret || st.last===addDays(st.ret,1);
    var field=$("#i-kgd",dlg);
    field.min=e.target.value;
    if(follow || st.last<e.target.value){
      st.last=e.target.value ? addDays(e.target.value,1) : "";
      field.value=st.last;
    }
  }
  st[m]=e.target.value;
  if(m==="dep" || m==="ret" || m==="own")requestPrices();
  else calcRes();
});

/* ---------- фото крупно ---------- */
var lb = $("#lightbox");
lb.addEventListener("click", function () { lb.close(); });
document.addEventListener("click", function (e) {
  var snd = e.target.closest("[data-sound]");
  if (snd) { var vv = snd.closest(".vbox").querySelector("video"); if (vv) vv.volume = vidVol() || 0.6; if (vv) { vv.muted = !vv.muted; snd.textContent = vv.muted ? "🔇" : "🔊"; if (!vv.muted) { var pp = vv.play(); if (pp && pp.catch) pp.catch(function () {}); } } return; }
  if (e.target.closest("[data-more]")) { pickPhotos(true); render(false); return; }
  var nav = e.target.closest("[data-cal],[data-calm],[data-view],[data-calgo]");
  if (nav && cal) {
    var step = nav.dataset.cal === undefined ? NaN : +nav.dataset.cal;
    if (nav.dataset.view) schedView = nav.dataset.view;
    else if (nav.dataset.calgo) { cal.y = +nav.dataset.calgo.slice(0, 4); cal.m = +nav.dataset.calgo.slice(5, 7) - 1; }
    else if (nav.dataset.calm !== undefined) cal.m = +nav.dataset.calm;
    else if (step === 0) { var t = todayISO(); cal = { y: +t.slice(0, 4), m: +t.slice(5, 7) - 1 }; }
    else { cal.m += step; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } }
    var hd = $(".cal-head"), top0 = hd ? hd.getBoundingClientRect().top : 0;
    /* меняем только блок календаря, без перерисовки всей страницы: никаких подёргиваний */
    var tmp = document.createElement("div"); tmp.innerHTML = pageSchedule();
    var nb = tmp.querySelector("section.blk"), ob = $("#view section.blk");
    if (nb && ob) {
      var hOld = ob.offsetHeight; ob.style.minHeight = hOld + "px";
      ob.className = nb.className; ob.innerHTML = nb.innerHTML;
      var h2 = $(".cal-head"); if (h2) window.scrollTo({ top: Math.max(0, window.scrollY + h2.getBoundingClientRect().top - top0), behavior: "instant" });
      ob.style.minHeight = "";
      initAnim(); schedFx();
    } else { render(false); }
    return;
  }
  var calc = e.target.closest("[data-calc]");
  if (calc) { openCalc(calc.dataset.calc); return; }
  var ms = e.target.closest("[data-mscroll]");
  if (ms) { e.preventDefault(); var ml = $("#mh-list"); if (ml) window.scrollTo({ top: ml.getBoundingClientRect().top + window.scrollY - 70, behavior: REDUCED ? "auto" : "smooth" }); return; }
  var ct = e.target.closest("[data-ctry]");
  if (ct && netMap) {
    var cc0 = ct.dataset.ctry;
    scrollToNet(function () { netSelect(cc0); }, 0.4);
    return;
  }
  var pop = e.target.closest("[data-pop]");
  if (pop) { openPopup(+pop.dataset.pop); return; }
  if(!e.target.closest("button,a,input,select,label,summary,textarea,[role=button]") && !window.getSelection()?.toString()){
    const card=e.target.closest("[data-event-card],[data-local-id]");
    if(card){
      if(card.dataset.eventCard)openInfo(card.dataset.eventCard);
      else openPopup(+card.dataset.localId);
      return;
    }
  }
  var inf = e.target.closest("[data-info]");
  if (inf) { openInfo(inf.dataset.info); return; }
  var tg = e.target.closest("[data-tag]");
  if (tg) { tripMonth=tripDay="";evTag = tg.dataset.tag; render(false); return; }
  var tile = e.target.closest("#gallery .ph");
  if (tile && tile.classList.contains("ok") && tile.dataset.dragged !== "1") {
    lb.innerHTML = '<img src="' + esc(tile.dataset.src) + '" alt=""><div class="cap">' + esc(tile.dataset.cap) + '</div>';
    lb.showModal();
  }
});

/* ---------- запуск ---------- */
function setLang(l) {
  lang = l;
  try { localStorage.setItem("lg-lang", l); } catch (e) {}
  render(false);
  if (dlg.open && st) renderDlg();
  else if (dlg.open && infoId) openInfo(infoId);
}
var _tlR = $("#tl-r"), _tlY = $("#tl-y"), _tlG = $("#tl-g");
if (_tlR) _tlR.addEventListener("click", function () { location.hash = "#/"; });
if (_tlY) _tlY.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }); });
if (_tlG) _tlG.addEventListener("click", function () { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} });
var dark = false, themeAuto = true;
function isNight() { var h = new Date().getHours(); return h >= 19 || h < 7; }
try { var th = localStorage.getItem("lg-theme"); if (th === "dark" || th === "light") { dark = th === "dark"; themeAuto = false; } else dark = isNight(); } catch (e) { dark = isNight(); }
function themeSync() {
  document.body.classList.toggle("dark", dark);
  var b = $("#b-dk");
  if (b) { b.textContent = dark ? "☀" : "☾"; b.setAttribute("aria-pressed", String(dark)); b.title = b.ariaLabel = tr(dark ? "dk_off" : "dk_on"); }
  window.dispatchEvent(new CustomEvent("estiem:theme", { detail: { dark: dark, manual: !themeAuto } }));
}
setInterval(function () { if (themeAuto && dark !== isNight()) { dark = isNight(); themeSync(); } }, 60000);
themeSync();
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("#tabs a, .brand, .top a[href='#/']");
  if (!a) return;
  var h = (a.getAttribute("href") || "").replace(/^#/, "") || "/", cur = (location.hash || "#/").replace(/^#/, "") || "/";
  if (h === cur && window.scrollY > 40) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
});
$("#b-dk").addEventListener("click", function () { dark = !dark; themeAuto = false; try { localStorage.setItem("lg-theme", dark ? "dark" : "light"); } catch (e) {} themeSync(); });
$("#b-ru").addEventListener("click", function () { setLang("ru"); });
$("#b-en").addEventListener("click", function () { setLang("en"); });
document.addEventListener("visibilitychange", function(){ if (!document.hidden && portalPage(route().page)) updatePortal(); });
function navigateRender() {
  if (dlg.open) dlg.close();
  if (!REDUCED && typeof document.startViewTransition === "function") {
    try {
      document.startViewTransition(function () { render(true); });
      return;
    } catch (e) {}
  }
  render(true);
}
window.addEventListener("hashchange", navigateRender);
function downloadRemindersIcs(entries, filename) {
  function icsEsc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function icsDay(iso) { return String(iso || "").replace(/-/g, "").slice(0, 8); }
  var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ESTIEM LG Saint Petersburg//Nerpa Copilot//RU", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  (entries || []).forEach(function (item, idx) {
    if (!item || !item.date || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return;
    var dtEnd = addDays(item.endDate && /^\d{4}-\d{2}-\d{2}$/.test(item.endDate) ? item.endDate : item.date, 1);
    lines.push("BEGIN:VEVENT");
    lines.push("UID:nerpa-" + icsDay(item.date) + "-" + idx + "-" + Math.random().toString(36).slice(2, 7) + "@estiem-spb");
    lines.push("DTSTAMP:" + stamp);
    lines.push("DTSTART;VALUE=DATE:" + icsDay(item.date));
    lines.push("DTEND;VALUE=DATE:" + icsDay(dtEnd));
    lines.push("SUMMARY:" + icsEsc(item.title));
    if (item.desc) lines.push("DESCRIPTION:" + icsEsc(item.desc));
    lines.push("BEGIN:VALARM", "TRIGGER:-PT9H", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(item.title), "END:VALARM");
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  var url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = filename || "estiem-prep-reminders.ics";
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
function getAgentContext() {
  var r = route();
  var favIds = Object.keys(book.events || {}).filter(function (k) { return book.events[k] && book.events[k].fav; });
  return {
    page: r.page,
    sub: r.sub || "",
    hash: location.hash || "#/",
    dark: !!dark,
    openEventId: activeModalEvId,
    activeModal: activeModalKind,
    evTag: evTag,
    travelFilter: nerpaFilter ? Object.assign({}, nerpaFilter) : null,
    compareIds: book.compare.slice(),
    favIds: favIds
  };
}
function takeSnapshot() {
  var favMap = {};
  Object.keys(book.events || {}).forEach(function (k) {
    if (book.events[k] && book.events[k].fav) favMap[k] = true;
  });
  return {
    hash: location.hash || "#/",
    evTag: evTag,
    nerpaFilter: nerpaFilter ? Object.assign({}, nerpaFilter) : null,
    compare: book.compare.slice(),
    favMap: favMap,
    dark: !!dark,
    themeAuto: !!themeAuto,
    mapSel: netMap ? netMap.sel : null,
    openModal: activeModalKind,
    openEventId: activeModalEvId
  };
}
function closeAllModals() {
  var vsd = document.getElementById("vsd"), lgd = document.getElementById("lgd");
  if (dlg && dlg.open) dlg.close();
  if (vsd && vsd.open) vsd.close();
  if (lgd && lgd.open) lgd.close();
  activeModalEvId = null;
  activeModalKind = null;
  emitContext();
}
function restoreSnapshot(snap) {
  if (!snap) return;
  closeAllModals();
  evTag = snap.evTag || "all";
  nerpaFilter = snap.nerpaFilter ? Object.assign({}, snap.nerpaFilter) : null;
  book.compare = Array.isArray(snap.compare) ? snap.compare.slice(0, 4) : [];
  Object.keys(book.events || {}).forEach(function (k) {
    if (book.events[k]) book.events[k].fav = !!(snap.favMap && snap.favMap[k]);
  });
  Object.keys(snap.favMap || {}).forEach(function (k) {
    if (!book.events[k]) book.events[k] = { fav: true };
    else book.events[k].fav = true;
  });
  persist();
  if (!!snap.dark !== !!dark || !!snap.themeAuto !== !!themeAuto) {
    dark = !!snap.dark;
    themeAuto = !!snap.themeAuto;
    try {
      if (themeAuto) localStorage.removeItem("lg-theme");
      else localStorage.setItem("lg-theme", dark ? "dark" : "light");
    } catch (e) {}
    themeSync();
  }
  var targetHash = snap.hash || "#/";
  if ((location.hash || "#/") !== targetHash) {
    location.hash = targetHash;
  } else {
    render(false);
  }
  setTimeout(function () {
    if (route().page === "home" && netMap && snap.mapSel !== undefined && netMap.sel !== snap.mapSel) {
      netSelect(snap.mapSel || null);
    }
    if (snap.openModal && snap.openEventId) {
      if (snap.openModal === "calc") openCalc(snap.openEventId);
      else if (snap.openModal === "info") openInfo(snap.openEventId);
      else if (snap.openModal === "visa") openVisa(snap.openEventId);
    }
    emitContext();
  }, 60);
}
function setTravelFilter(opts) {
  opts = opts || {};
  evTag = opts.tag || "all";
  if (opts.visaFree || opts.maxRub || opts.season || opts.query) {
    nerpaFilter = {
      visaFree: !!opts.visaFree,
      maxRub: +opts.maxRub || 0,
      season: opts.season || "",
      query: opts.query || "",
      label: opts.label || ""
    };
  } else {
    nerpaFilter = null;
  }
  if (route().page !== "travel" || section() !== "list") {
    location.hash = "#/travel";
  } else {
    render(false);
  }
  emitContext();
}
function clearTravelFilter() {
  nerpaFilter = null;
  evTag = "all";
  if (route().page === "travel") render(false);
  emitContext();
}
function setCompareEvents(ids, goCompare) {
  var unique = [];
  (ids || []).forEach(function (id) {
    var ev = eventBy(id);
    if (ev && canCompare(ev) && unique.indexOf(ev.id) < 0 && unique.length < 4) unique.push(ev.id);
  });
  if (!unique.length) return false;
  book.compare = unique;
  persist();
  if (goCompare) {
    if (location.hash !== "#/travel/compare") location.hash = "#/travel/compare";
    else render(false);
  } else {
    if (section() === "compare") render(false);
    else if ($(".vmodes")) $(".vmodes").outerHTML = modeBar();
  }
  emitContext();
  return true;
}
function setFavEvent(id, on) {
  var ev = eventBy(id);
  if (!ev) return false;
  remember(ev, { fav: !!on });
  document.querySelectorAll("[data-fav]").forEach(function (btn) {
    if (btn.dataset.fav === ev.id) {
      btn.setAttribute("aria-pressed", String(!!on));
      if (!btn.classList.contains("ev-fav") && !btn.classList.contains("es-fav")) btn.textContent = on ? "♥" : "♡";
    }
  });
  if (section() === "mine") render(false);
  emitContext();
  return true;
}
function selectMapCountry(code) {
  var norm = code ? String(code).toLowerCase() : null;
  var tries = 0;
  function apply() {
    var box = $(".gm-box");
    if (box && netMap) {
      if (box.scrollIntoView) box.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
      if (netMap.m && netMap.m.land && netMap.m.land.children.length) netSelect(norm);
      else pendingMapCountry = norm;
      emitContext();
      return;
    }
    if (++tries < 14) setTimeout(apply, 60);
  }
  if (route().page !== "home") {
    pendingMapCountry = norm;
    location.hash = "#/";
    setTimeout(apply, 100);
  } else {
    apply();
  }
}
function setDarkMode(on) {
  dark = !!on;
  themeAuto = false;
  try { localStorage.setItem("lg-theme", dark ? "dark" : "light"); } catch (e) {}
  themeSync();
  emitContext();
}
window.ESTIEM_UI = {
  getSite: function () { return S; },
  getLang: function () { return lang; },
  getRoute: route,
  isDark: function () { return dark; },
  isReduced: function () { return REDUCED; },
  openCalc: openCalc,
  openInfo: openInfo,
  openVisa: openVisa,
  estimate: estimate,
  rub: rub,
  getUpcomingTrips: getUpcomingTrips,
  fareLabel: fareLabel,
  evDatesText: evDatesText,
  stillOpen: stillOpen,
  flag: flag,
  L: L,
  bi: bi,
  esc: esc,
  todayISO: todayISO,
  clubAvatars: clubAvatars,
  canCompare: canCompare,
  eventBy: eventBy,
  getContext: getAgentContext,
  snapshot: takeSnapshot,
  restoreSnapshot: restoreSnapshot,
  setTravelFilter: setTravelFilter,
  clearTravelFilter: clearTravelFilter,
  setCompare: setCompareEvents,
  setFav: setFavEvent,
  selectMapCountry: selectMapCountry,
  setDark: setDarkMode,
  closeModals: closeAllModals,
  downloadRemindersIcs: downloadRemindersIcs,
  addDays: addDays,
  getBook: function () { return book; },
  setBook: function (next) { book = next; persist(); },
  getCityList: cityList,
  kmBetween: kmBetween,
  getSchedule: function () { return localSite.schedule; },
  renderNow: function () { render(false); },
  getMyTripsHtml: myTrips,
  setLang: setLang
};
render(false);

/* ---------- интро: видео в самом верху страницы, над сайтом (случайный ролик из intro/) ---------- */
(function () {
  var seenI = false, forceI = /[?&]intro\b/.test(location.search + location.hash);
  try { seenI = sessionStorage.getItem("lg-intro") === "1"; } catch (e) {}
  if (seenI && !forceI) return;
  var M = window.MEDIA || {}, night = !!dark;
  /* тёмное время суток (или включена тёмная тема) — ролики из intro/ночь, светлое — из intro/день; общие ролики подходят всегда */
  var own = night ? M.introNight : M.introDay;
  var list = (own && own.length) ? own : (M.intro && M.intro.length) ? M.intro : ((M.introDay || []).concat(M.introNight || []));
  if (!list.length) list = ["video/intro.mp4", "video/intro.webm"];
  var last = -1; try { last = +localStorage.getItem("lg-intro-last" + (night ? "n" : "d")); } catch (e) {}
  var idx = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx === last) idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
  try { localStorage.setItem("lg-intro-last" + (night ? "n" : "d"), String(idx)); } catch (e) {}
  var box = document.createElement("section");
  box.id = "intro"; box.setAttribute("aria-label", "ESTIEM");
  box.innerHTML = '<video muted loop playsinline preload="auto" src="' + esc(encodeURI(list[idx])) + '"></video>' +
    '<div class="in-top"><span class="in-brand">ESTIEM · Saint Petersburg</span></div>' +
    '<div class="in-mid"><h1>ESTIEM Saint Petersburg</h1><p>' + tr("in_sub") + '</p><button class="in-btn" type="button" data-in-go>' + tr("in_go") + '</button></div>' +
    '<button class="in-down" type="button" data-in-go aria-label="' + esc(tr("in_go")) + '"><i></i></button>';
  document.body.insertBefore(box, document.body.firstChild);
  var v = box.querySelector("video"), ok = false, anim = false;
  function isHome() { var h = location.hash.replace(/^#\/?/, ""); return h === "" || h === "home"; }
  function below() { var t = $(".top"); return box.offsetHeight; }
  function sync() { box.style.display = isHome() ? "" : "none"; }
  function play() { if (!isHome()) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  v.addEventListener("loadeddata", function () { ok = true; box.classList.add("on"); play(); });
  v.addEventListener("error", function () { box.remove(); });
  setTimeout(function () { if (!ok) box.remove(); }, 6000);
  box.addEventListener("click", function (e) {
    if (!e.target.closest("[data-in-go]") || anim) return;
    /* медленная плавная прокрутка вниз к сайту */
    anim = true;
    var y0 = window.scrollY, t0 = performance.now(), DUR = REDUCED ? 0 : 1300;
    (function step(t) {
      var p = DUR ? Math.min(1, (t - t0) / DUR) : 1, k = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo({ top: y0 + (box.offsetHeight - y0) * k, behavior: "instant" });
      if (p < 1) requestAnimationFrame(step); else { anim = false; check(); }
    })(t0);
  });
  /* интро показывается один раз: как только его пролистали, оно удаляется и вернуться к нему нельзя */
  var gone = false;
  function leave() {
    if (gone || !box.parentNode) return; gone = true;
    var h = box.offsetHeight, wasHidden = box.style.display === "none";
    try { sessionStorage.setItem("lg-intro", "1"); } catch (e) {}
    v.pause(); box.remove();
    if (!wasHidden) window.scrollTo({ top: Math.max(0, window.scrollY - h), behavior: "instant" });
  }
  function check() { if (!anim && !gone && isHome() && box.getBoundingClientRect().bottom <= 0) leave(); }
  window.addEventListener("scroll", check, { passive: true });
  /* видео играет, только пока его видно */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) play(); else v.pause(); }); }, { threshold: 0.05 }).observe(box);
  sync();
  window.addEventListener("hashchange", function () {
    sync();
    /* ушли на другой раздел — интро больше не показываем */
    if (!isHome()) { if (box.parentNode) { try { sessionStorage.setItem("lg-intro", "1"); } catch (e) {} gone = true; v.pause(); box.remove(); } }
  });
})();
})();
