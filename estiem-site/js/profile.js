/* =====================================================================
   ESTIEM LG Saint Petersburg — Personal Account (#/profile)
   Telegram Login (official widget + verified HMAC-SHA256 backend +
   instant local quick sign-in), 3D Member ID Card, 1080x1920 Stories
   PNG generator, Visa/Passport Radar, Motivation Vault, Checklists Hub,
   Unified Passport & Achievements, Cloud Sync & QR/Link Transfer.
   ===================================================================== */
(function () {
  "use strict";

  var STORE_KEY = "lg-profile-v1";
  var UI = window.ESTIEM_UI;
  if (!UI) return;

  function bi(ru, en) { return UI.bi(ru, en); }
  function esc(s) { return UI.esc(s); }
  function L(x) { return UI.L(x); }

  var tgSvg = '<svg class="tg-ico" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>';

  var IC = {
    cam: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    plane: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    pass: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="12" cy="11" r="3.5"/><path d="M8.5 17.5h7"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    org: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>',
    dist: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 19 20 5M14 5h6v6M4 13v6h6"/></svg>',
    medal: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/></svg>',
    tick: '<svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.7-9.3a1 1 0 0 0-1.4-1.4L9 10.6 7.7 9.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4z" clip-rule="evenodd"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    dl: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>'
  };

  function trophyRingSvg(got, total) {
    var r = 15, circ = 2 * Math.PI * r;
    var pct = Math.max(0, Math.min(1, total ? got / total : 0));
    var off = (circ * (1 - pct)).toFixed(2);
    return '<svg class="pf-ring" viewBox="0 0 38 38" width="38" height="38" aria-hidden="true">' +
      '<circle class="pf-ring-bg" cx="19" cy="19" r="' + r + '" fill="none" stroke-width="3"/>' +
      '<circle class="pf-ring-fg" cx="19" cy="19" r="' + r + '" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + off + '" transform="rotate(-90 19 19)"/>' +
      '<path class="pf-ring-cup" d="M15 13h8v3.5a4 4 0 0 1-8 0V13Zm-2 1h2v2.5a2 2 0 0 1-2-2V14Zm10 0h2v.5a2 2 0 0 1-2 2V14Zm-4 6.5v3m-3 1.5h6" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  }

  var defaultState = function () {
    return {
      auth: { mode: "guest", id: 0, firstName: "", lastName: "", username: "", photoUrl: "", token: "", verifiedAt: "" },
      bio: { displayName: "", committee: "", role: "member", year: 2026, faculty: "", avatarPreset: "photo", customPhoto: "" },
      docs: { passportExp: "", schengenExp: "" },
      drafts: [],
      shareTrips: false,
      lastSync: ""
    };
  };

  var state = defaultState();
  var activeTab = "overview";
  var tgStatus = { checked: false, configured: false, botUsername: "", cloudSync: false };
  var pendingImport = null;
  var syncMsg = "";

  function loadState() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && typeof raw === "object") {
        state = Object.assign(defaultState(), raw);
        state.auth = Object.assign(defaultState().auth, raw.auth || {});
        state.bio = Object.assign(defaultState().bio, raw.bio || {});
        state.docs = Object.assign(defaultState().docs, raw.docs || {});
        if (!Array.isArray(state.drafts)) state.drafts = [];
      }
    } catch (e) {}
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  loadState();

  function isSignedIn() {
    return state.auth.mode === "telegram" || state.auth.mode === "local";
  }

  function memberName() {
    var d = (state.bio.displayName || "").trim();
    if (d) return d;
    var n = [state.auth.firstName, state.auth.lastName].filter(Boolean).join(" ").trim();
    if (n) return n;
    if (state.auth.username) return "@" + state.auth.username;
    return bi("Участник LG SPb", "LG SPb Member");
  }

  function shortName() {
    return memberName().split(/\s+/)[0].slice(0, 14);
  }

  function initials() {
    var parts = memberName().replace(/^@/, "").trim().split(/\s+/);
    return ((parts[0] && parts[0][0] || "E") + (parts[1] && parts[1][0] || "")).toUpperCase();
  }

  function memberCode() {
    if (state.auth.id) return "SPB-" + String(Math.abs(state.auth.id) % 9000 + 1000);
    return "SPB-GUEST";
  }

  function avatarHtml(cls) {
    var c = cls || "pf-av";
    if (state.bio.avatarPreset === "seal") {
      return '<span class="' + c + ' is-seal"><img src="img/brand/seal.png" alt=""></span>';
    }
    if (state.bio.avatarPreset === "initials") {
      return '<span class="' + c + ' is-init">' + esc(initials()) + '</span>';
    }
    var src = state.bio.customPhoto || state.auth.photoUrl;
    if (src) {
      return '<span class="' + c + '"><img src="' + esc(src) + '" alt="" referrerpolicy="no-referrer"></span>';
    }
    return '<span class="' + c + ' is-init">' + esc(initials()) + '</span>';
  }

  function committeeLabel(k) {
    return { cr: "CR · Corporate", hr: "HR · People", media: "Media · Design" }[k] || bi("Без комитета", "No committee");
  }

  function roleLabel(r) {
    return {
      candidate: bi("Новичок", "Candidate"),
      member: bi("Участник", "Member"),
      board: bi("Local Board", "Local Board"),
      alumni: bi("Выпускник", "Alumni")
    }[r] || bi("Участник", "Member");
  }

  function getStats() {
    var S = UI.getSite();
    var book = UI.getBook ? UI.getBook() : { events: {}, stamps: [], compare: [] };
    var cities = UI.getCityList ? UI.getCityList() : [];
    var visits = cities.filter(function (c) { return (book.stamps || []).indexOf(c.id) >= 0; });
    var countries = {};
    visits.forEach(function (v) { countries[v.country] = 1; });
    var km = UI.kmBetween ? visits.reduce(function (n, c) { return n + UI.kmBetween({ lat: 59.94, lng: 30.32 }, c) * 2; }, 0) : 0;

    var savedEvents = S.events.filter(function (e) {
      var x = book.events && book.events[e.id];
      return x && (x.fav || x.stage || x.calc);
    });
    var attended = savedEvents.filter(function (e) {
      return (book.events[e.id].stage || 0) >= 3;
    }).length;

    var play = window.ESTIEM_PLAY;
    var stampDefs = play && play.getStampDefs ? play.getStampDefs() : [];
    var siteStamps = play && play.getStampStore ? play.getStampStore() : {};
    var siteGot = stampDefs.filter(function (s) { return !!siteStamps[s.id]; }).length;

    var checks = play && play.getCheckStore ? play.getCheckStore() : {};
    var clKeys = Object.keys(checks);
    var clDone = 0;
    clKeys.forEach(function (k) {
      Object.keys(checks[k] || {}).forEach(function (id) { if (checks[k][id]) clDone++; });
    });

    var xp = visits.length * 40 + attended * 60 + savedEvents.length * 10 + siteGot * 25 + clDone * 8 + state.drafts.length * 15;
    var ranks = [
      { min: 0, max: 80, ru: "Новичок", en: "Rookie" },
      { min: 80, max: 220, ru: "Путешественник", en: "Traveller" },
      { min: 220, max: 450, ru: "Посол Four Seas", en: "Four Seas Ambassador" },
      { min: 450, max: 900, ru: "Легенда LG SPb", en: "LG SPb Legend" }
    ];
    var rank = ranks[0], next = ranks[1];
    for (var i = 0; i < ranks.length; i++) {
      if (xp >= ranks[i].min) { rank = ranks[i]; next = ranks[i + 1] || ranks[i]; }
    }
    var pct = rank === next ? 100 : Math.min(100, Math.round(((xp - rank.min) / Math.max(1, next.min - rank.min)) * 100));

    return {
      visits: visits,
      countriesCount: Object.keys(countries).length,
      km: Math.round(km),
      savedCount: savedEvents.length,
      savedEvents: savedEvents,
      attended: attended,
      siteGot: siteGot,
      siteTotal: stampDefs.length || 6,
      stampDefs: stampDefs,
      siteStamps: siteStamps,
      clCount: clKeys.length,
      clDone: clDone,
      xp: xp,
      rank: rank,
      nextRank: next,
      rankPct: pct
    };
  }

  function daysUntil(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    var today = UI.todayISO ? UI.todayISO() : new Date().toISOString().slice(0, 10);
    return Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 864e5);
  }

  function monthsUntil(iso) {
    var d = daysUntil(iso);
    return d == null ? null : Math.round((d / 30.44) * 10) / 10;
  }

  /* ---------- Visa & Passport Radar ---------- */
  function evalEventRadar(ev) {
    var pExp = state.docs.passportExp;
    var sExp = state.docs.schengenExp;
    if (!pExp && !sExp) return null;
    if (!ev || ev.online) return null;
    var S = UI.getSite();
    var c = ev.city ? S.cities[ev.city] : null;
    if (!c || !S.visa || !S.visa.countries) return null;
    var v = S.visa.countries[c.country.en];
    if (!v) return null;
    var end = (ev.dates && (ev.dates.end || ev.dates.start)) || UI.todayISO();
    if (pExp) {
      var minPassEnd = UI.addDays ? UI.addDays(end, 180) : end;
      if (pExp < end) return { level: "bad", ru: "Загран истёк", en: "Passport exp." };
      if (pExp < minPassEnd && v.type !== "free") return { level: "warn", ru: "Загран < 6 мес.", en: "Passport <6m" };
    }
    if (v.type === "free") {
      return { level: "ok", ru: "Можно лететь", en: "Ready to fly" };
    }
    if (v.type === "schengen") {
      if (sExp && sExp >= end) return { level: "ok", ru: "Есть Шенген", en: "Schengen OK" };
      var dStart = ev.dates && ev.dates.start ? daysUntil(ev.dates.start) : null;
      if (dStart != null && dStart < 28) return { level: "warn", ru: "Мало времени на визу", en: "Tight visa window" };
      return { level: "need", ru: "Нужен Шенген", en: "Schengen needed" };
    }
    return null;
  }

  function visaBadgeForEvent(ev) {
    var r = evalEventRadar(ev);
    if (!r) return "";
    return '<span class="ev-radar is-' + r.level + '">' + esc(bi(r.ru, r.en)) + '</span>';
  }

  /* ---------- Header Button ---------- */
  function syncHeaderBtn() {
    var btn = document.getElementById("b-prof");
    if (!btn) return;
    var active = UI.getRoute().page === "profile";
    btn.classList.toggle("on", active);
    btn.classList.toggle("signed", isSignedIn());
    if (isSignedIn()) {
      btn.setAttribute("aria-label", bi("Личный кабинет: ", "Profile: ") + memberName());
      btn.innerHTML = avatarHtml("pb-av") + '<span class="pb-txt">' + esc(shortName()) + '</span>' +
        '<i class="pb-dot' + (state.auth.mode === "telegram" ? " is-tg" : "") + '" aria-hidden="true"></i>';
    } else {
      btn.setAttribute("aria-label", bi("Войти через Telegram", "Sign in with Telegram"));
      btn.innerHTML = tgSvg + '<span class="pb-txt">' + esc(bi("Войти", "Sign in")) + '</span>';
    }
  }

  /* ---------- Telegram Auth Modal & Backend ---------- */
  function checkTgBackend() {
    if (tgStatus.checked || location.protocol === "file:") return Promise.resolve(tgStatus);
    return fetch("/.netlify/functions/auth-telegram", { signal: AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d) tgStatus = { checked: true, configured: !!d.configured, botUsername: d.botUsername || "", cloudSync: !!d.cloudSync };
        return tgStatus;
      })
      .catch(function () { tgStatus.checked = true; return tgStatus; });
  }

  function applyTelegramLogin(user, token, mode) {
    state.auth = {
      mode: mode,
      id: Number(user.id) || Math.floor(100000 + Math.random() * 899999),
      firstName: String(user.first_name || "").slice(0, 60),
      lastName: String(user.last_name || "").slice(0, 60),
      username: String(user.username || "").replace(/^@+/, "").slice(0, 40),
      photoUrl: String(user.photo_url || "").slice(0, 400),
      token: token || "",
      verifiedAt: new Date().toISOString()
    };
    if (!state.bio.displayName) {
      state.bio.displayName = [state.auth.firstName, state.auth.lastName].filter(Boolean).join(" ").trim();
    }
    if (user.committee) state.bio.committee = user.committee;
    state.bio.avatarPreset = state.auth.photoUrl ? "photo" : (state.bio.customPhoto ? "photo" : "initials");
    saveState();
    syncHeaderBtn();
    var dlg = document.getElementById("tgd");
    if (dlg && dlg.open) dlg.close();
    if (mode === "telegram" && token) {
      pullCloudProfile().then(function () {
        if (UI.getRoute().page === "profile") UI.renderNow();
      });
    }
    if (location.hash !== "#/profile") location.hash = "#/profile";
    else UI.renderNow();
  }

  window.onEstiemTelegramAuth = function (tgUser) {
    if (!tgUser || !tgUser.hash) return;
    fetch("/.netlify/functions/auth-telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tgUser)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.user) {
          applyTelegramLogin(d.user, d.token, "telegram");
        } else {
          alert(bi("Не удалось проверить подпись Telegram. Попробуйте ещё раз.", "Could not verify Telegram signature. Please try again."));
        }
      })
      .catch(function () {
        alert(bi("Ошибка соединения при входе через Telegram.", "Connection error during Telegram sign-in."));
      });
  };

  function openTgModal() {
    var d = document.getElementById("tgd");
    if (!d) return;
    d.innerHTML =
      '<div class="tgd-card">' +
        '<div class="tgd-head">' +
          '<div class="tgd-brand">' + tgSvg + '<strong>' + esc(bi("Вход через Telegram", "Sign in with Telegram")) + '</strong></div>' +
          '<button type="button" class="tgd-x" data-tgd-x aria-label="' + esc(bi("Закрыть", "Close")) + '">×</button>' +
        '</div>' +
        '<div class="tgd-body">' +
          '<p class="tgd-lead">' + esc(bi(
            "Единый профиль ESTIEM LG SPb: поездки, визовый радар, чек-листы, копилка мотивационных писем и цифровая ID-карта.",
            "Your unified ESTIEM LG SPb profile: trips, visa radar, checklists, motivation vault and digital member ID."
          )) + '</p>' +
          '<div id="tgd-widget" class="tgd-widget"></div>' +
          '<form id="tgd-local" class="tgd-form">' +
            '<div class="tgd-sep"><span>' + esc(bi("Быстрый Telegram-вход (локальный режим)", "Quick Telegram Sign-In (local mode)")) + '</span></div>' +
            '<label><span>Telegram @username</span><input type="text" name="username" required maxlength="32" placeholder="@your_username" value="' + esc(state.auth.username ? "@" + state.auth.username : "") + '"></label>' +
            '<label><span>' + esc(bi("Имя и фамилия", "Full name")) + '</span><input type="text" name="name" required maxlength="60" placeholder="' + esc(bi("Алексей Смирнов", "Alex Smirnov")) + '" value="' + esc(memberName() !== bi("Участник LG SPb", "LG SPb Member") ? memberName() : "") + '"></label>' +
            '<label><span>' + esc(bi("Комитет", "Committee")) + '</span><select name="committee">' +
              '<option value="">' + esc(bi("Пока не выбран", "Not selected")) + '</option>' +
              '<option value="cr"' + (state.bio.committee === "cr" ? " selected" : "") + '>CR · Corporate Relations</option>' +
              '<option value="hr"' + (state.bio.committee === "hr" ? " selected" : "") + '>HR · Human Resources</option>' +
              '<option value="media"' + (state.bio.committee === "media" ? " selected" : "") + '>Media · Design & SMM</option>' +
            '</select></label>' +
            '<button type="submit" class="btn pri tgd-go">' + tgSvg + '<span>' + esc(bi("Войти и открыть кабинет", "Continue to Profile")) + '</span></button>' +
            '<small class="tgd-note">' + esc(bi(
              "Официальный виджет @BotFather подключается автоматически на Netlify при задании TELEGRAM_BOT_TOKEN и TELEGRAM_BOT_USERNAME.",
              "Official @BotFather widget activates automatically on Netlify once TELEGRAM_BOT_TOKEN and TELEGRAM_BOT_USERNAME are configured."
            )) + '</small>' +
          '</form>' +
        '</div>' +
      '</div>';
    if (!d.open) d.showModal();
    checkTgBackend().then(function (st) {
      var box = document.getElementById("tgd-widget");
      if (!box) return;
      if (st.configured && st.botUsername) {
        box.innerHTML = "";
        var sc = document.createElement("script");
        sc.async = true;
        sc.src = "https://telegram.org/js/telegram-widget.js?22";
        sc.setAttribute("data-telegram-login", st.botUsername);
        sc.setAttribute("data-size", "large");
        sc.setAttribute("data-radius", "12");
        sc.setAttribute("data-onauth", "onEstiemTelegramAuth(user)");
        sc.setAttribute("data-request-access", "write");
        box.appendChild(sc);
      }
    });
  }

  /* ---------- Cloud Sync ---------- */
  function buildFullBundle() {
    var play = window.ESTIEM_PLAY;
    return {
      v: 1,
      bio: Object.assign({}, state.bio, { customPhoto: "" }),
      docs: state.docs,
      drafts: state.drafts,
      shareTrips: !!state.shareTrips,
      book: UI.getBook ? UI.getBook() : { events: {}, stamps: [], history: {}, compare: [] },
      siteStamps: play && play.getStampStore ? play.getStampStore() : {},
      checklists: play && play.getCheckStore ? play.getCheckStore() : {}
    };
  }

  function applyBundle(bundle) {
    if (!bundle || typeof bundle !== "object") return false;
    if (bundle.bio && typeof bundle.bio === "object") {
      state.bio = Object.assign(state.bio, bundle.bio, { customPhoto: state.bio.customPhoto || bundle.bio.customPhoto || "" });
    }
    if (bundle.docs && typeof bundle.docs === "object") state.docs = Object.assign(state.docs, bundle.docs);
    if (Array.isArray(bundle.drafts)) state.drafts = bundle.drafts.slice(0, 20);
    if (typeof bundle.shareTrips === "boolean") state.shareTrips = bundle.shareTrips;
    if (bundle.book && UI.setBook) {
      var cur = UI.getBook();
      UI.setBook({
        events: Object.assign({}, cur.events, bundle.book.events || {}),
        stamps: Array.from(new Set([].concat(cur.stamps || [], bundle.book.stamps || []))),
        history: Object.assign({}, cur.history, bundle.book.history || {}),
        compare: Array.isArray(bundle.book.compare) ? bundle.book.compare.slice(0, 4) : (cur.compare || [])
      });
    }
    var play = window.ESTIEM_PLAY;
    if (play && bundle.siteStamps && play.setStampStore) {
      play.setStampStore(Object.assign({}, play.getStampStore(), bundle.siteStamps));
    }
    if (play && bundle.checklists && play.setCheckStore) {
      play.setCheckStore(Object.assign({}, play.getCheckStore(), bundle.checklists));
    }
    saveState();
    return true;
  }

  function pushCloudProfile() {
    if (state.auth.mode !== "telegram" || !state.auth.token || location.protocol === "file:") {
      syncMsg = bi("В локальном режиме синхронизация идёт через бэкап / ссылку.", "In local mode, sync via backup JSON or transfer link.");
      if (UI.getRoute().page === "profile") UI.renderNow();
      return Promise.resolve(false);
    }
    return fetch("/.netlify/functions/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.auth.token },
      body: JSON.stringify(buildFullBundle())
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) {
          state.lastSync = d.updatedAt || new Date().toISOString();
          saveState();
          syncMsg = bi("Синхронизировано с облаком ✓", "Synced to cloud ✓");
        } else {
          syncMsg = bi("Облако ещё не настроено (Supabase env vars).", "Cloud sync is not configured yet.");
        }
        if (UI.getRoute().page === "profile") UI.renderNow();
        return !!(d && d.ok);
      })
      .catch(function () {
        syncMsg = bi("Нет соединения с сервером.", "Could not reach sync server.");
        if (UI.getRoute().page === "profile") UI.renderNow();
        return false;
      });
  }

  function pullCloudProfile() {
    if (state.auth.mode !== "telegram" || !state.auth.token || location.protocol === "file:") return Promise.resolve(false);
    return fetch("/.netlify/functions/profile", {
      headers: { Authorization: "Bearer " + state.auth.token }
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.ok && d.profile) {
          applyBundle(d.profile);
          state.lastSync = d.updatedAt || new Date().toISOString();
          saveState();
          syncMsg = bi("Данные загружены из облака ✓", "Loaded from cloud ✓");
          return true;
        }
        return false;
      })
      .catch(function () { return false; });
  }

  /* ---------- Transfer Link + Deterministic SVG Matrix ---------- */
  function buildTransferUrl() {
    var payload = {
      b: {
        displayName: state.bio.displayName,
        committee: state.bio.committee,
        role: state.bio.role,
        year: state.bio.year,
        faculty: state.bio.faculty
      },
      u: state.auth.username,
      d: state.docs,
      s: (UI.getBook ? UI.getBook().stamps : []).slice(0, 40),
      a: window.ESTIEM_PLAY && window.ESTIEM_PLAY.getStampStore ? window.ESTIEM_PLAY.getStampStore() : {}
    };
    var json = JSON.stringify(payload);
    var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    var base = location.href.split("#")[0];
    return base + "#/profile?import=" + b64;
  }

  function renderQrPreviewSvg(seedStr) {
    var n = 21, cells = [];
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    function finder(x0, y0) {
      for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
        var edge = x === 0 || y === 0 || x === 6 || y === 6;
        var core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || core) cells.push('<rect x="' + (x0 + x) + '" y="' + (y0 + y) + '" width="1" height="1"/>');
      }
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
      if (inF) continue;
      h = Math.imul(h ^ (x * 37 + y * 17 + 13), 2654435761) >>> 0;
      if ((h & 3) < 2) cells.push('<rect x="' + x + '" y="' + y + '" width="1" height="1"/>');
    }
    return '<svg class="pf-qr" viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/>' +
      '<g fill="#10291f">' + cells.join("") + '</g></svg>';
  }

  function checkImportParam() {
    var m = (location.hash || "").match(/[?&]import=([A-Za-z0-9_-]+)/);
    if (!m) return;
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      var json = decodeURIComponent(escape(atob(b64)));
      var data = JSON.parse(json);
      if (data && typeof data === "object") pendingImport = data;
    } catch (e) {}
  }

  /* ---------- Stories 1080×1920 PNG Generator ---------- */
  function generateStoriesDataUrl() {
    var st = getStats();
    var cv = document.createElement("canvas");
    cv.width = 1080;
    cv.height = 1920;
    var cx = cv.getContext("2d");

    // Deep emerald gradient background
    var grad = cx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#0b241a");
    grad.addColorStop(0.52, "#133f2e");
    grad.addColorStop(1, "#091b14");
    cx.fillStyle = grad;
    cx.fillRect(0, 0, 1080, 1920);

    // Subtle lime rings
    cx.strokeStyle = "rgba(198, 238, 82, 0.14)";
    cx.lineWidth = 3;
    for (var r = 240; r <= 760; r += 130) {
      cx.beginPath();
      cx.arc(980, 260, r, 0, Math.PI * 2);
      cx.stroke();
    }

    // Header brand
    cx.fillStyle = "#c6ee52";
    cx.font = "700 32px sans-serif";
    cx.fillText("ESTIEM LG SAINT PETERSBURG", 90, 150);
    cx.fillStyle = "rgba(255,255,255,0.72)";
    cx.font = "500 28px sans-serif";
    cx.fillText("EST. 1990 · FOUR SEAS · DIGITAL PASSPORT", 90, 198);

    // Main ID card surface
    cx.fillStyle = "rgba(255,255,255,0.08)";
    cx.strokeStyle = "rgba(198, 238, 82, 0.45)";
    cx.lineWidth = 4;
    roundRect(cx, 84, 300, 912, 640, 44);
    cx.fill();
    cx.stroke();

    // Avatar circle
    cx.fillStyle = "#c6ee52";
    cx.beginPath();
    cx.arc(210, 445, 76, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = "#10291f";
    cx.font = "800 54px sans-serif";
    cx.textAlign = "center";
    cx.fillText(initials(), 210, 464);
    cx.textAlign = "left";

    // Member Name + handle
    cx.fillStyle = "#ffffff";
    cx.font = "800 58px sans-serif";
    cx.fillText(memberName().slice(0, 20), 320, 440);
    cx.fillStyle = "#9de6bd";
    cx.font = "600 34px sans-serif";
    cx.fillText((state.auth.username ? "@" + state.auth.username + " · " : "") + memberCode(), 320, 492);

    // Committee & Role pill
    cx.fillStyle = "#c6ee52";
    roundRect(cx, 134, 575, 420, 68, 34);
    cx.fill();
    cx.fillStyle = "#10291f";
    cx.font = "700 30px sans-serif";
    cx.fillText(committeeLabel(state.bio.committee), 170, 620);

    cx.fillStyle = "rgba(255,255,255,0.85)";
    cx.font = "600 32px sans-serif";
    cx.fillText(roleLabel(state.bio.role) + " · " + state.bio.year, 138, 710);

    // Rank bar
    cx.fillStyle = "#c6ee52";
    cx.font = "700 30px sans-serif";
    cx.fillText(bi("РАНГ: ", "RANK: ") + bi(st.rank.ru, st.rank.en).toUpperCase() + "  (" + st.xp + " XP)", 138, 800);
    cx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(cx, 138, 828, 804, 24, 12);
    cx.fill();
    cx.fillStyle = "#c6ee52";
    roundRect(cx, 138, 828, Math.max(40, Math.round(804 * (st.rankPct / 100))), 24, 12);
    cx.fill();

    // 4 Stat Tiles
    var stats = [
      [bi("СТРАН", "COUNTRIES"), String(st.countriesCount)],
      [bi("ШТАМПЫ LG", "LG STAMPS"), String(st.visits.length)],
      [bi("КИЛОМЕТРЫ", "KILOMETRES"), "≈ " + st.km.toLocaleString("ru-RU")],
      [bi("АЧИВКИ", "BADGES"), st.siteGot + " / " + st.siteTotal]
    ];
    for (var i = 0; i < 4; i++) {
      var bx = 84 + (i % 2) * 470;
      var by = 1010 + Math.floor(i / 2) * 230;
      cx.fillStyle = "rgba(255,255,255,0.07)";
      cx.strokeStyle = "rgba(255,255,255,0.18)";
      cx.lineWidth = 2;
      roundRect(cx, bx, by, 442, 196, 32);
      cx.fill();
      cx.stroke();
      cx.fillStyle = "#9de6bd";
      cx.font = "700 26px sans-serif";
      cx.fillText(stats[i][0], bx + 38, by + 68);
      cx.fillStyle = "#ffffff";
      cx.font = "800 72px sans-serif";
      cx.fillText(stats[i][1], bx + 38, by + 150);
    }

    // Stamps row
    cx.fillStyle = "rgba(255,255,255,0.7)";
    cx.font = "700 28px sans-serif";
    cx.fillText(bi("ШТАМПЫ В ПАСПОРТЕ", "PASSPORT STAMPS"), 90, 1545);
    var stampNames = st.visits.slice(0, 6).map(function (v) { return v.name; });
    if (!stampNames.length) stampNames = ["Saint Petersburg", "Europe Awaits"];
    var sx = 90;
    stampNames.forEach(function (nm) {
      var tw = Math.min(340, nm.length * 19 + 64);
      if (sx + tw > 990) return;
      cx.fillStyle = "rgba(198,238,82,0.16)";
      cx.strokeStyle = "#c6ee52";
      cx.lineWidth = 2;
      roundRect(cx, sx, 1580, tw, 66, 33);
      cx.fill();
      cx.stroke();
      cx.fillStyle = "#e8ffad";
      cx.font = "700 26px sans-serif";
      cx.fillText(nm, sx + 30, 1622);
      sx += tw + 18;
    });

    // Footer CTA
    cx.fillStyle = "rgba(255,255,255,0.6)";
    cx.font = "600 28px sans-serif";
    cx.fillText("Building bridges beyond borders · estiem.org", 90, 1810);
    cx.fillStyle = "#c6ee52";
    cx.font = "700 28px sans-serif";
    cx.fillText("СПбГЭУ · LG SPb", 760, 1810);

    return cv.toDataURL("image/png");
  }

  function roundRect(cx, x, y, w, h, r) {
    cx.beginPath();
    cx.moveTo(x + r, y);
    cx.arcTo(x + w, y, x + w, y + h, r);
    cx.arcTo(x + w, y + h, x, y + h, r);
    cx.arcTo(x, y + h, x, y, r);
    cx.arcTo(x, y, x + w, y, r);
    cx.closePath();
  }

  /* ---------- Draft Vault API (called by Nerpa too) ---------- */
  function saveDraft(draft) {
    if (!draft || !draft.text) return false;
    var item = {
      id: "dr-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 5),
      eventId: String(draft.eventId || ""),
      title: String(draft.title || "Motivation Letter").slice(0, 120),
      text: String(draft.text).slice(0, 3000),
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    state.drafts.unshift(item);
    state.drafts = state.drafts.slice(0, 20);
    saveState();
    return true;
  }

  /* ---------- Unified Calendar Reminders (.ics) ---------- */
  function exportAllReminders() {
    var S = UI.getSite();
    var st = getStats();
    var entries = [];
    var today = UI.todayISO ? UI.todayISO() : new Date().toISOString().slice(0, 10);

    st.savedEvents.forEach(function (ev) {
      if (ev.deadline && ev.deadline >= today) {
        entries.push({
          date: UI.addDays(ev.deadline, -3) >= today ? UI.addDays(ev.deadline, -3) : ev.deadline,
          title: "ESTIEM: " + bi("Дедлайн заявки — ", "Deadline — ") + L(ev.title),
          desc: ev.link || "https://my.estiem.org/events"
        });
      }
      if (ev.dates && ev.dates.start && ev.dates.start >= today) {
        entries.push({
          date: ev.dates.start,
          endDate: ev.dates.end || ev.dates.start,
          title: L(ev.title),
          desc: ev.link || ""
        });
      }
    });

    if (state.docs.passportExp && state.docs.passportExp >= today) {
      var warn = UI.addDays(state.docs.passportExp, -180);
      if (warn >= today) {
        entries.push({ date: warn, title: "ESTIEM: " + bi("До конца загранпаспорта 6 мес.", "Passport expires in 6 months") });
      }
    }
    if (state.docs.schengenExp && state.docs.schengenExp >= today) {
      var sw = UI.addDays(state.docs.schengenExp, -30);
      if (sw >= today) {
        entries.push({ date: sw, title: "ESTIEM: " + bi("До конца Шенгена 30 дней", "Schengen expires in 30 days") });
      }
    }

    var sched = UI.getSchedule ? UI.getSchedule() : [];
    sched.filter(function (s) { return s.start >= today; }).slice(0, 8).forEach(function (s) {
      entries.push({ date: s.start, title: "LG SPb: " + L(s.title) });
    });

    if (UI.downloadRemindersIcs) {
      UI.downloadRemindersIcs(entries, "estiem-my-reminders.ics");
    }
  }

  /* ---------- Render Sub-tabs ---------- */
  function findNextMilestone(savedEvents) {
    var today = UI.todayISO ? UI.todayISO() : new Date().toISOString().slice(0, 10);
    var pool = savedEvents && savedEvents.length ? savedEvents : (UI.getUpcomingTrips ? UI.getUpcomingTrips() : []);
    var best = null;
    pool.forEach(function (ev) {
      if (ev.deadline && ev.deadline >= today) {
        if (!best || ev.deadline < best.date) best = { date: ev.deadline, kind: "deadline", ev: ev };
      }
      if (ev.dates && ev.dates.start && ev.dates.start >= today) {
        if (!best || ev.dates.start < best.date) best = { date: ev.dates.start, kind: "start", ev: ev };
      }
    });
    return best;
  }

  function renderOverview(st, next) {
    var badgeSub = st.siteGot >= st.siteTotal
      ? bi("Все разблокированы", "All unlocked")
      : bi("Открыто " + st.siteGot + " из " + st.siteTotal, "Unlocked " + st.siteGot + " of " + st.siteTotal);

    var kpis =
      '<div class="pf-kpis">' +
        '<div class="pf-kpi"><div class="pf-kpi-t"><span>' + esc(bi("Поездки", "Trips")) + '</span><b>' + st.savedCount + '</b><small>' + esc(bi("Поездок сохранено", "Trips saved")) + '</small></div><span class="pf-kpi-ic">' + IC.plane + '</span></div>' +
        '<div class="pf-kpi"><div class="pf-kpi-t"><span>' + esc(bi("Штампы LG", "LG stamps")) + '</span><b>' + st.visits.length + '</b><small>' + esc(bi("Получено штампов", "Stamps collected")) + '</small></div><span class="pf-kpi-ic">' + IC.pass + '</span></div>' +
        '<div class="pf-kpi"><div class="pf-kpi-t"><span>' + esc(bi("Ачивки сайта", "Site badges")) + '</span><b>' + st.siteGot + ' / ' + st.siteTotal + '</b><small>' + esc(badgeSub) + '</small></div><span class="pf-kpi-ic is-ring">' + trophyRingSvg(st.siteGot, st.siteTotal) + '</span></div>' +
        '<div class="pf-kpi"><div class="pf-kpi-t"><span>' + esc(bi("Чек-листы", "Checklists")) + '</span><b>' + st.clDone + '</b><small>' + esc(bi("Шагов выполнено", "Steps done")) + '</small></div><span class="pf-kpi-ic">' + IC.check + '</span></div>' +
      '</div>';

    var editor =
      '<form class="pf-card pf-form" id="pf-bio-form">' +
        '<h3>' + esc(bi("Анкета эстимера", "Member profile")) + '</h3>' +
        '<div class="pf-av-row">' +
          avatarHtml("pf-av-lg") +
          '<div class="pf-av-ctrl">' +
            '<div class="pf-seg">' +
              '<button type="button" data-pf-av="photo" aria-pressed="' + (state.bio.avatarPreset === "photo") + '">' + esc(bi("Фото", "Photo")) + '</button>' +
              '<button type="button" data-pf-av="seal" aria-pressed="' + (state.bio.avatarPreset === "seal") + '">' + esc(bi("Нерпа", "Nerpa")) + '</button>' +
              '<button type="button" data-pf-av="initials" aria-pressed="' + (state.bio.avatarPreset === "initials") + '">' + esc(bi("Инициалы", "Initials")) + '</button>' +
            '</div>' +
            '<label class="pf-up-btn">' + IC.upload + '<span>' + esc(bi("Загрузить фото", "Upload photo")) + '</span><input type="file" id="pf-photo-file" accept="image/*" hidden></label>' +
          '</div>' +
        '</div>' +
        '<div class="pf-grid2">' +
          '<label><span>' + esc(bi("Имя", "Name")) + '</span><input type="text" name="displayName" maxlength="60" value="' + esc(state.bio.displayName) + '" placeholder="' + esc(memberName()) + '"></label>' +
          '<label><span>Telegram @username</span><input type="text" name="username" maxlength="32" value="' + esc(state.auth.username ? "@" + state.auth.username : "") + '" placeholder="@username"></label>' +
          '<label><span>' + esc(bi("Комитет", "Committee")) + '</span><select name="committee">' +
            '<option value="">' + esc(bi("Не выбран", "None")) + '</option>' +
            '<option value="cr"' + (state.bio.committee === "cr" ? " selected" : "") + '>CR · Corporate Relations</option>' +
            '<option value="hr"' + (state.bio.committee === "hr" ? " selected" : "") + '>HR · Human Resources</option>' +
            '<option value="media"' + (state.bio.committee === "media" ? " selected" : "") + '>Media · Design & SMM</option>' +
          '</select></label>' +
          '<label><span>' + esc(bi("Статус", "Status")) + '</span><select name="role">' +
            '<option value="candidate"' + (state.bio.role === "candidate" ? " selected" : "") + '>' + esc(bi("Новичок", "Candidate")) + '</option>' +
            '<option value="member"' + (state.bio.role === "member" ? " selected" : "") + '>' + esc(bi("Участник", "Member")) + '</option>' +
            '<option value="board"' + (state.bio.role === "board" ? " selected" : "") + '>Local Board</option>' +
            '<option value="alumni"' + (state.bio.role === "alumni" ? " selected" : "") + '>' + esc(bi("Выпускник", "Alumni")) + '</option>' +
          '</select></label>' +
          '<label><span>' + esc(bi("Год вступления", "Joined year")) + '</span><input type="number" name="year" min="1993" max="2035" value="' + esc(state.bio.year) + '"></label>' +
          '<label><span>' + esc(bi("Факультет / курс", "Faculty / year")) + '</span><input type="text" name="faculty" maxlength="80" value="' + esc(state.bio.faculty) + '" placeholder="' + esc(bi("СПбГЭУ, ФЭиФ", "SPbSUE")) + '"></label>' +
        '</div>' +
        '<div class="pf-form-ft"><button type="submit" class="pf-save-btn">' + esc(bi("Сохранить изменения", "Save changes")) + '</button>' +
        (isSignedIn() ? '<button type="button" class="pf-logout-btn" data-pf-logout>' + esc(bi("Выйти", "Sign out")) + '</button>' : '') + '</div>' +
      '</form>';

    var play = window.ESTIEM_PLAY;
    var sfxOn = play && play.getSfx ? play.getSfx() : false;
    var curLang = UI.getLang();
    var nearEv = next ? next.ev : (UI.getUpcomingTrips && UI.getUpcomingTrips()[0]);
    var prefs =
      '<div class="pf-card pf-prefs">' +
        '<h3>' + esc(bi("Предпочтения & Настройки", "Preferences & Settings")) + '</h3>' +
        '<div class="pf-sw-list">' +
          '<label class="pf-sw"><span><b>' + esc(bi("Тёмная тема (Дворцовый мост)", "Dark mode (Palace Bridge)")) + '</b><small>' + esc(bi("Переключает ночь над Невой", "Raises the Neva bridge")) + '</small></span><span class="pf-toggle"><input type="checkbox" data-pf-pref="dark"' + (UI.isDark() ? " checked" : "") + '><i></i></span></label>' +
          '<label class="pf-sw"><span><b>' + esc(bi("Звук табло Пулково", "Pulkovo board SFX")) + '</b><small>' + esc(bi("Щелчки перелистывания и штампов", "Mechanical flap & stamp audio")) + '</small></span><span class="pf-toggle"><input type="checkbox" data-pf-pref="sfx"' + (sfxOn ? " checked" : "") + '><i></i></span></label>' +
          '<div class="pf-sw"><span><b>' + esc(bi("Язык интерфейса", "Interface language")) + '</b><small>' + esc(bi("Текущий: Русский", "Current: English")) + '</small></span><div class="pf-lang-seg"><button type="button" data-pf-setlang="ru" aria-pressed="' + (curLang === "ru") + '">RU</button><button type="button" data-pf-setlang="en" aria-pressed="' + (curLang === "en") + '">EN</button></div></div>' +
          '<label class="pf-sw"><span><b>' + esc(bi("Показывать попутчикам LG SPb", "Show to LG SPb companions")) + '</b><small>' + esc(bi("Только имя, @username и выбранные ивенты при облачном входе", "Opt-in only for cloud-synced events")) + '</small></span><span class="pf-toggle"><input type="checkbox" data-pf-pref="shareTrips"' + (state.shareTrips ? " checked" : "") + '><i></i></span></label>' +
        '</div>' +
        '<div class="pf-pref-foot">' +
          '<div class="pf-pf-tile">' +
            '<span>' + IC.tick + esc(bi("Поездок сохранено: ", "Saved trips: ")) + '<b>' + st.savedCount + '</b></span>' +
            '<span>' + IC.tick + esc(bi("Шагов выполнено: ", "Steps done: ")) + '<b>' + st.clDone + '</b></span>' +
          '</div>' +
          (nearEv
            ? '<button type="button" class="pf-pf-tile is-link" data-info="' + esc(nearEv.id) + '"><small>' + esc(bi("Ближайшая поездка", "Next trip")) + '</small><strong>' + esc(L(nearEv.title)) + '</strong></button>'
            : '<div class="pf-pf-tile"><small>' + esc(bi("Ближайшая поездка", "Next trip")) + '</small><strong>' + esc(bi("Выбери в Путешествиях", "Pick in Travel")) + '</strong></div>') +
        '</div>' +
      '</div>';

    return kpis + '<div class="pf-bento">' + editor + prefs + '</div>';
  }

  function renderTripsTab(st) {
    var play = window.ESTIEM_PLAY;
    var ai = window.ESTIEM_NERPA_AI;
    var S = UI.getSite();
    var checks = play && play.getCheckStore ? play.getCheckStore() : {};
    var clIds = Object.keys(checks);

    var clHtml = clIds.map(function (evId) {
      var ev = UI.eventBy ? UI.eventBy(evId) : null;
      var cl = ev && ai && ai.buildChecklist ? ai.buildChecklist(ev, S) : null;
      if (!cl) return "";
      var evState = checks[evId] || {};
      var done = cl.items.filter(function (it) { return !!evState[it.id]; }).length;
      var pct = Math.round((done / Math.max(1, cl.items.length)) * 100);
      return '<div class="pf-cl-card">' +
        '<div class="pf-cl-top">' +
          '<div><strong>' + esc(cl.title) + '</strong><small>' + esc([cl.city, cl.dates].filter(Boolean).join(" · ")) + '</small></div>' +
          '<span class="pf-cl-pill' + (done === cl.items.length ? " is-done" : "") + '">' + done + ' / ' + cl.items.length + '</span>' +
        '</div>' +
        '<div class="pf-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="pf-cl-items">' + cl.items.map(function (it) {
          var on = !!evState[it.id];
          return '<label class="pf-cl-row' + (on ? " done" : "") + '">' +
            '<input type="checkbox" data-pf-cl="' + esc(evId) + '" data-pf-cid="' + esc(it.id) + '"' + (on ? " checked" : "") + '>' +
            '<span class="pf-cl-lbl">' + esc(it.label) + '</span>' +
            (it.due ? '<em>' + esc(it.due) + '</em>' : '') +
          '</label>';
        }).join("") + '</div>' +
      '</div>';
    }).join("");

    var pool = st.savedEvents.length ? st.savedEvents : (UI.getUpcomingTrips ? UI.getUpcomingTrips().slice(0, 8) : []);
    var addClSelect = pool.filter(function (e) { return !checks[e.id]; });

    return '<div class="pf-card pf-cl-hub">' +
        '<div class="pf-hub-h">' +
          '<div class="pf-hub-title"><span class="pf-h-ico">' + IC.check + '</span><div><h3>' + esc(bi("Чек-листы подготовки", "Trip prep checklists")) + '</h3><p>' + esc(bi("Синхронизированы с чатом Нерпы — отмечай шаги прямо здесь.", "Synced live with Nerpa chat.")) + '</p></div></div>' +
          '<button type="button" class="pf-pill-pri" data-pf-ics-all>' + IC.cal + '<span>' + esc(bi("Все напоминания (.ics)", "All reminders (.ics)")) + '</span></button>' +
        '</div>' +
        (clHtml
          ? '<div class="pf-cl-grid">' + clHtml + '</div>'
          : '<div class="pf-empty-box"><p>' + esc(bi("Пока нет активных чек-листов. Выбери поездку ниже или попроси Нерпу собрать план подготовки.", "No checklists yet. Pick a trip below or ask Nerpa to build a prep plan.")) + '</p></div>') +
        (addClSelect.length
          ? '<div class="pf-cl-add"><select id="pf-cl-pick"><option value="">' + esc(bi("Создать чек-лист для поездки…", "Create checklist for a trip…")) + '</option>' + addClSelect.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(L(e.title)) + '</option>'; }).join("") + '</select><button type="button" class="pf-pill-btn" data-pf-cl-add>＋ ' + esc(bi("Добавить", "Add")) + '</button></div>'
          : '') +
      '</div>' +
      '<div class="pf-my-wrap is-trips-only">' + (UI.getMyTripsHtml ? UI.getMyTripsHtml() : "") + '</div>';
  }

  function renderDocsTab() {
    var pMon = monthsUntil(state.docs.passportExp);
    var sDays = daysUntil(state.docs.schengenExp);
    var passMsg = !state.docs.passportExp
      ? bi("Укажи дату окончания загранпаспорта — радар проверит каждую поездку.", "Enter your passport expiry date to check every trip.")
      : pMon < 0 ? bi("Срок действия загранпаспорта истёк!", "Your passport has expired!")
      : pMon < 6 ? bi("Осталось меньше 6 мес. (" + pMon + " мес.) — пора менять для Шенгена.", "Less than 6 months left (" + pMon + "m) — renew before Schengen.")
      : bi("Загран в порядке: ещё ~" + pMon + " мес.", "Passport valid: ~" + pMon + " months left.");

    var schMsg = !state.docs.schengenExp
      ? bi("Шенген не указан — сначала подсветим безвизовые направления.", "No Schengen added — visa-free hubs highlighted first.")
      : sDays < 0 ? bi("Шенгенская виза истекла.", "Schengen visa has expired.")
      : bi("Шенген активен ещё " + sDays + " дн.", "Schengen valid for " + sDays + " more days.");

    var trips = UI.getUpcomingTrips ? UI.getUpcomingTrips() : [];
    var ready = trips.filter(function (e) { var r = evalEventRadar(e); return r && r.level === "ok"; }).slice(0, 6);

    var draftsHtml = state.drafts.map(function (d, i) {
      var words = String(d.text || "").trim() ? String(d.text).trim().split(/\s+/).length : 0;
      return '<div class="pf-draft">' +
        '<div class="pf-draft-top">' +
          '<div><strong>' + esc(d.title) + '</strong><small>' + esc((d.updatedAt || "") + (words ? " · " + words + " " + bi("слов", "words") : "")) + '</small></div>' +
          '<div class="pf-draft-act">' +
            '<button type="button" class="pf-pill-sm" data-pf-copy-draft="' + i + '">' + IC.copy + '<span>' + esc(bi("Копия", "Copy")) + '</span></button>' +
            '<button type="button" class="pf-pill-sm is-danger" data-pf-del-draft="' + i + '" aria-label="' + esc(bi("Удалить", "Delete")) + '">' + IC.trash + '</button>' +
          '</div>' +
        '</div>' +
        '<textarea data-pf-edit-draft="' + i + '" rows="5">' + esc(d.text) + '</textarea>' +
      '</div>';
    }).join("");

    return '<div class="pf-bento">' +
      '<div class="pf-card pf-radar-card">' +
        '<div class="pf-hub-h">' +
          '<div class="pf-hub-title"><span class="pf-h-ico">' + IC.shield + '</span><div><h3>' + esc(bi("Визовый и паспортный радар", "Visa & passport radar")) + '</h3><p>' + esc(bi("Проверка сроков действия под все события ESTIEM.", "Checks document validity across all ESTIEM events.")) + '</p></div></div>' +
          '<span class="pf-priv-pill">' + esc(bi("Локально", "Local only")) + '</span>' +
        '</div>' +
        '<div class="pf-grid2">' +
          '<label><span>' + esc(bi("Загранпаспорт до", "Passport valid until")) + '</span><input type="date" id="pf-pass-exp" value="' + esc(state.docs.passportExp) + '"></label>' +
          '<label><span>' + esc(bi("Шенген до (если есть)", "Schengen valid until")) + '</span><input type="date" id="pf-sch-exp" value="' + esc(state.docs.schengenExp) + '"></label>' +
        '</div>' +
        '<div class="pf-r-alerts">' +
          '<div class="pf-alert ' + (!state.docs.passportExp ? "" : pMon < 0 ? "bad" : pMon < 6 ? "warn" : "ok") + '"><i class="pf-dot"></i><span>' + esc(passMsg) + '</span></div>' +
          '<div class="pf-alert ' + (!state.docs.schengenExp ? "" : sDays < 0 ? "bad" : "ok") + '"><i class="pf-dot"></i><span>' + esc(schMsg) + '</span></div>' +
        '</div>' +
        (ready.length
          ? '<div class="pf-ready"><div class="pf-ready-h"><h4>' + esc(bi("Куда можно лететь прямо сейчас", "Ready to fly right now")) + '</h4><a href="#/travel">' + esc(bi("Весь каталог →", "All trips →")) + '</a></div><div class="pf-ready-list">' +
            ready.map(function (ev) {
              var c = ev.city ? UI.getSite().cities[ev.city] : null;
              return '<button type="button" class="pf-ready-pill" data-info="' + esc(ev.id) + '">' + (c ? UI.flag(c.flag) + " " : "") + '<span>' + esc(L(ev.title)) + '</span></button>';
            }).join("") + '</div></div>'
          : '') +
      '</div>' +
      '<div class="pf-card pf-vault-card">' +
        '<div class="pf-hub-h">' +
          '<div class="pf-hub-title"><span class="pf-h-ico">' + IC.mail + '</span><div><h3>' + esc(bi("Копилка мотивационных писем", "Motivation letter vault")) + '</h3><p>' + esc(bi("Сохраняй черновики из Нерпы и редактируй под заявки.", "Save drafts from Nerpa and tailor for new events.")) + '</p></div></div>' +
          '<div class="pf-vault-btns">' +
            '<button type="button" class="pf-pill-btn" data-pf-nerpa-mot>' + IC.spark + '<span>' + esc(bi("Нерпа", "Nerpa")) + '</span></button>' +
            '<button type="button" class="pf-pill-btn" data-pf-new-draft>＋ ' + esc(bi("Новый", "New")) + '</button>' +
          '</div>' +
        '</div>' +
        (draftsHtml
          ? '<div class="pf-draft-list">' + draftsHtml + '</div>'
          : '<div class="pf-empty-box"><p>' + esc(bi("Здесь будут храниться твои мотивационные письма на английском.", "Your English motivation letter drafts will live here.")) + '</p><button type="button" class="pf-pill-pri" data-pf-nerpa-mot>' + IC.spark + '<span>' + esc(bi("Собрать письмо с Нерпой", "Draft with Nerpa")) + '</span></button></div>') +
      '</div>' +
    '</div>';
  }

  function renderPassportTab(st) {
    var badges = st.stampDefs.map(function (s) {
      var date = st.siteStamps[s.id];
      return '<div class="pf-badge' + (date ? " got" : "") + '" style="--bc:' + s.color + '">' +
        '<div class="pf-badge-top"><span>' + esc(s.code) + '</span>' + (date ? '<em class="pf-b-ok">' + IC.tick + '</em>' : '') + '</div>' +
        '<b>' + esc(bi(s.ru, s.en)) + '</b>' +
        '<small>' + esc(date || bi(s.hintRu, s.hintEn)) + '</small>' +
      '</div>';
    }).join("");

    var tUrl = buildTransferUrl();

    return '<div class="pf-bento">' +
      '<div class="pf-card">' +
        '<div class="pf-hub-h">' +
          '<div class="pf-hub-title"><div><h3>' + esc(bi("Ачивки сайта", "Site achievements")) + '</h3><p>' + esc(bi("Коллекционные чернильные штампы за активность на сайте.", "Collectible ink stamps earned across the site.")) + '</p></div></div>' +
          '<span class="pf-kpi-ic is-ring">' + trophyRingSvg(st.siteGot, st.siteTotal) + '</span>' +
        '</div>' +
        '<div class="pf-badges">' + badges + '</div>' +
      '</div>' +
      '<div class="pf-card">' +
        '<div class="pf-hub-h">' +
          '<div class="pf-hub-title"><span class="pf-h-ico">' + IC.cloud + '</span><div><h3>' + esc(bi("Синхронизация и перенос", "Sync & phone transfer")) + '</h3><p>' + esc(state.auth.mode === "telegram"
            ? bi("Telegram подтверждён · облачная синхронизация готова.", "Telegram verified · cloud sync ready.")
            : bi("Локальный режим · переноси профиль ссылкой или JSON.", "Local mode · transfer via link or JSON backup.")) + '</p></div></div>' +
        '</div>' +
        (syncMsg ? '<div class="pf-sync-msg">' + esc(syncMsg) + '</div>' : '') +
        '<div class="pf-sync-btns">' +
          '<button type="button" class="pf-save-btn" data-pf-sync>' + esc(bi("Синхронизировать", "Sync now")) + '</button>' +
          '<button type="button" class="pf-pill-btn" data-pf-export>' + IC.dl + '<span>JSON</span></button>' +
          '<button type="button" class="pf-pill-btn" data-pf-import-btn>' + IC.upload + '<span>' + esc(bi("Загрузить", "Import")) + '</span></button>' +
          '<input type="file" id="pf-import-file" accept="application/json" hidden>' +
        '</div>' +
        '<div class="pf-transfer">' +
          renderQrPreviewSvg(tUrl) +
          '<div class="pf-tr-body"><strong>' + esc(bi("Перенос на телефон", "Phone transfer link")) + '</strong>' +
          '<p>' + esc(bi("Открой ссылку на телефоне — приедут профиль, радар документов, штампы LG и ачивки.", "Open on your phone to bring profile, visa radar, LG stamps and badges.")) + '</p>' +
          '<button type="button" class="pf-pill-btn" data-pf-copy-link>' + IC.copy + '<span>' + esc(bi("Скопировать ссылку", "Copy transfer link")) + '</span></button></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="pf-my-wrap is-passport-only">' + (UI.getMyTripsHtml ? UI.getMyTripsHtml() : "") + '</div>';
  }

  /* ---------- Main Page Renderer ---------- */
  function renderPage() {
    checkImportParam();
    var st = getStats();
    var next = findNextMilestone(st.savedEvents);
    var nextHtml = "";
    if (next) {
      var d = daysUntil(next.date);
      var whenTxt = d <= 0 ? bi("сегодня", "today") : bi("через " + d + " дн.", "in " + d + "d");
      nextHtml = '<button type="button" class="pf-next" data-info="' + esc(next.ev.id) + '">' +
        '<span>' + esc(next.kind === "deadline" ? bi("Ближайший дедлайн:", "Next deadline:") : bi("Ближайшая поездка:", "Next trip:")) + '</span> ' +
        '<b>' + esc(L(next.ev.title)) + '</b> ' +
        '<em class="' + (d <= 3 ? "is-urgent" : "") + '">' + esc(whenTxt) + (d <= 3 ? " ⚠️" : "") + '</em>' +
      '</button>';
    }

    var importBanner = pendingImport
      ? '<div class="pf-imp-banner"><span>📦 ' + esc(bi("Найдены данные переноса профиля", "Profile transfer data found")) + '</span><div><button type="button" class="btn pri" data-pf-apply-imp>' + esc(bi("Импортировать", "Import")) + '</button><button type="button" class="btn line" data-pf-drop-imp>×</button></div></div>'
      : "";

    var tabs = [
      ["overview", bi("Обзор", "Overview")],
      ["trips", bi("Поездки и чек-листы", "Trips & checklists")],
      ["docs", bi("Документы и письма", "Docs & letters")],
      ["passport", bi("Паспорт и перенос", "Passport & sync")]
    ];

    var xpLeft = st.rank === st.nextRank ? 0 : Math.max(0, st.nextRank.min - st.xp);
    var authTag = state.auth.mode === "telegram" ? "Telegram" : "Local";
    var rankTitle = bi(st.rank.ru, st.rank.en);

    var idCard =
      '<div class="pf-id-card" id="pf-id-card">' +
        '<div class="pf-id-glare" aria-hidden="true"></div>' +
        '<div class="pf-id-top"><span>ESTIEM · LG SAINT PETERSBURG</span><b>' + esc(memberCode()) + '</b></div>' +
        '<div class="pf-id-mid">' +
          avatarHtml("pf-id-av") +
          '<div><strong>' + esc(memberName()) + '</strong>' +
          '<small>' + esc(state.auth.username ? "@" + state.auth.username : bi("Гость", "Guest")) +
          (state.auth.mode === "telegram" ? ' · <i class="pf-ver">✓ TG</i>' : state.auth.mode === "local" ? ' · <i class="pf-loc">LOCAL</i>' : '') + '</small>' +
          '<div class="pf-id-pills"><span>' + esc(committeeLabel(state.bio.committee)) + '</span><span>' + esc(roleLabel(state.bio.role) + " · " + state.bio.year) + '</span></div></div>' +
        '</div>' +
        '<div class="pf-id-stats">' +
          '<div><small>' + IC.globe + esc(bi("Страны", "Countries")) + '</small><b>' + st.countriesCount + '</b></div>' +
          '<div><small>' + IC.org + 'LG</small><b>' + st.visits.length + '</b></div>' +
          '<div><small>' + IC.dist + esc(bi("Дистанция", "Distance")) + '</small><b>≈ ' + st.km.toLocaleString("ru-RU") + ' ' + esc(bi("км", "km")) + '</b></div>' +
          '<div><small>' + IC.medal + esc(bi("Ранг", "Rank")) + '</small><b>' + esc(rankTitle) + '</b></div>' +
        '</div>' +
      '</div>';

    var bodyHtml = activeTab === "trips" ? renderTripsTab(st)
      : activeTab === "docs" ? renderDocsTab()
      : activeTab === "passport" ? renderPassportTab(st)
      : renderOverview(st, next);

    return '<section class="pf-page"><div class="wrap">' +
      importBanner +
      '<div class="pf-hero">' +
        '<div class="pf-hero-l">' +
          '<h1>' + esc(isSignedIn() ? bi("Привет, ", "Hi, ") + shortName() + "! 👋" : bi("Личный кабинет 👋", "Personal Account 👋")) + '</h1>' +
          '<p class="pf-sub">' + esc(rankTitle + " · " + authTag + " " + memberCode()) + '</p>' +
          '<div class="pf-rank-box">' +
            '<div class="pf-rank-top"><b>' + st.xp + ' XP</b>' + (st.rank !== st.nextRank ? ' <span>/ ' + st.nextRank.min + ' XP</span>' : '') + '</div>' +
            '<div class="pf-bar"><i style="width:' + st.rankPct + '%"></i></div>' +
            '<small class="pf-xp-left">' + esc(xpLeft > 0 ? bi("Осталось " + xpLeft + " XP до нового уровня", xpLeft + " XP to next rank") : bi("Максимальный уровень достигнут!", "Max rank achieved!")) + '</small>' +
          '</div>' +
          '<div class="pf-hero-btns">' +
            (!isSignedIn() ? '<button type="button" class="pf-tg-cta" data-pf-login>' + tgSvg + '<span>' + esc(bi("Войти через Telegram", "Sign in with Telegram")) + '</span></button>' : '') +
            '<button type="button" class="pf-stories-btn" data-pf-stories>' + IC.cam + '<span>' + esc(bi("Скачать карточку для Stories", "Download Stories Card")) + '</span></button>' +
          '</div>' +
          nextHtml +
        '</div>' +
        '<div class="pf-hero-r">' + idCard + '</div>' +
      '</div>' +
      '<div class="pf-tabs-wrap"><nav class="pf-tabs" role="tablist">' +
        tabs.map(function (t) {
          return '<button type="button" role="tab" aria-selected="' + (activeTab === t[0]) + '" data-pf-tab="' + t[0] + '">' + esc(t[1]) + '</button>';
        }).join("") +
      '</nav></div>' +
      '<div class="pf-body">' + bodyHtml + '</div>' +
    '</div></section>';
  }

  function afterRender() {
    var card = document.getElementById("pf-id-card");
    if (!card || UI.isReduced()) return;
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--rx", ((0.5 - py) * 10).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((px - 0.5) * 12).toFixed(2) + "deg");
      card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- Event Delegation ---------- */
  document.addEventListener("click", function (e) {
    if (e.target.closest("#b-prof") && !isSignedIn()) {
      e.preventDefault();
      openTgModal();
      return;
    }
    if (e.target.closest("[data-pf-login]")) { openTgModal(); return; }
    var tgd = document.getElementById("tgd");
    if (tgd && (e.target.closest("[data-tgd-x]") || e.target === tgd)) { tgd.close(); return; }

    var tab = e.target.closest("[data-pf-tab]");
    if (tab) { activeTab = tab.dataset.pfTab; UI.renderNow(); return; }

    var av = e.target.closest("[data-pf-av]");
    if (av) { state.bio.avatarPreset = av.dataset.pfAv; saveState(); syncHeaderBtn(); UI.renderNow(); return; }

    if (e.target.closest("[data-pf-logout]")) {
      state.auth = defaultState().auth;
      saveState(); syncHeaderBtn(); UI.renderNow();
      return;
    }
    if (e.target.closest("[data-pf-stories]")) {
      var url = generateStoriesDataUrl();
      var a = document.createElement("a");
      a.href = url;
      a.download = "estiem-spb-passport-" + (state.auth.username || "member") + ".png";
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); }, 500);
      return;
    }
    var sl = e.target.closest("[data-pf-setlang]");
    if (sl) {
      if (UI.setLang) UI.setLang(sl.dataset.pfSetlang);
      return;
    }
    if (e.target.closest("[data-pf-lang]")) {
      if (UI.setLang) UI.setLang(UI.getLang() === "ru" ? "en" : "ru");
      return;
    }
    if (e.target.closest("[data-pf-ics-all]")) { exportAllReminders(); return; }
    if (e.target.closest("[data-pf-cl-add]")) {
      var sel = document.getElementById("pf-cl-pick");
      if (sel && sel.value && window.ESTIEM_PLAY && window.ESTIEM_PLAY.getCheckStore) {
        var cs = window.ESTIEM_PLAY.getCheckStore();
        cs[sel.value] = cs[sel.value] || {};
        window.ESTIEM_PLAY.setCheckStore(cs);
        UI.renderNow();
      }
      return;
    }
    if (e.target.closest("[data-pf-nerpa-mot]")) {
      if (window.ESTIEM_PLAY && window.ESTIEM_PLAY.openAssistant) {
        window.ESTIEM_PLAY.openAssistant(bi("Напиши мотивационное письмо", "Write a motivation letter"));
      }
      return;
    }
    if (e.target.closest("[data-pf-new-draft]")) {
      saveDraft({ title: bi("Новый черновик", "New draft"), text: "Dear Organising Committee,\n\nI am writing to apply for...\n\nBest regards,\n" + memberName() });
      UI.renderNow();
      return;
    }
    var cd = e.target.closest("[data-pf-copy-draft]");
    if (cd) {
      var dr = state.drafts[+cd.dataset.pfCopyDraft];
      if (dr && navigator.clipboard) navigator.clipboard.writeText(dr.text).catch(function () {});
      cd.textContent = "✓";
      setTimeout(function () { cd.textContent = "📋 " + bi("Копия", "Copy"); }, 1400);
      return;
    }
    var dd = e.target.closest("[data-pf-del-draft]");
    if (dd) {
      state.drafts.splice(+dd.dataset.pfDelDraft, 1);
      saveState(); UI.renderNow();
      return;
    }
    if (e.target.closest("[data-pf-sync]")) { pushCloudProfile(); return; }
    if (e.target.closest("[data-pf-export]")) {
      var blob = new Blob([JSON.stringify(buildFullBundle(), null, 2)], { type: "application/json" });
      var u = URL.createObjectURL(blob), a2 = document.createElement("a");
      a2.href = u; a2.download = "estiem-profile-" + UI.todayISO() + ".json";
      document.body.appendChild(a2); a2.click();
      setTimeout(function () { URL.revokeObjectURL(u); a2.remove(); }, 1500);
      return;
    }
    if (e.target.closest("[data-pf-import-btn]")) {
      var f = document.getElementById("pf-import-file");
      if (f) f.click();
      return;
    }
    var cl = e.target.closest("[data-pf-copy-link]");
    if (cl) {
      var lnk = buildTransferUrl();
      if (navigator.clipboard) navigator.clipboard.writeText(lnk).catch(function () {});
      cl.textContent = "✓ " + bi("Ссылка скопирована", "Link copied");
      setTimeout(function () { cl.textContent = "📋 " + bi("Скопировать ссылку", "Copy transfer link"); }, 1800);
      return;
    }
    if (e.target.closest("[data-pf-apply-imp]") && pendingImport) {
      if (pendingImport.b) state.bio = Object.assign(state.bio, pendingImport.b);
      if (pendingImport.u) state.auth.username = String(pendingImport.u).replace(/^@+/, "");
      if (pendingImport.d) state.docs = Object.assign(state.docs, pendingImport.d);
      if (Array.isArray(pendingImport.s) && UI.getBook && UI.setBook) {
        var cur = UI.getBook();
        cur.stamps = Array.from(new Set([].concat(cur.stamps || [], pendingImport.s)));
        UI.setBook(cur);
      }
      if (pendingImport.a && window.ESTIEM_PLAY && window.ESTIEM_PLAY.setStampStore) {
        window.ESTIEM_PLAY.setStampStore(Object.assign({}, window.ESTIEM_PLAY.getStampStore(), pendingImport.a));
      }
      pendingImport = null;
      saveState(); syncHeaderBtn();
      history.replaceState(null, "", "#/profile");
      UI.renderNow();
      return;
    }
    if (e.target.closest("[data-pf-drop-imp]")) {
      pendingImport = null;
      history.replaceState(null, "", "#/profile");
      UI.renderNow();
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "tgd-local") {
      e.preventDefault();
      var fd = new FormData(e.target);
      var rawName = String(fd.get("name") || "").trim();
      var parts = rawName.split(/\s+/);
      applyTelegramLogin({
        id: Math.floor(100000 + Math.random() * 899999),
        first_name: parts[0] || "Member",
        last_name: parts.slice(1).join(" "),
        username: String(fd.get("username") || "").replace(/^@+/, "").trim(),
        committee: String(fd.get("committee") || "")
      }, "", "local");
      return;
    }
    if (e.target.id === "pf-bio-form") {
      e.preventDefault();
      var f2 = new FormData(e.target);
      state.bio.displayName = String(f2.get("displayName") || "").trim().slice(0, 60);
      state.auth.username = String(f2.get("username") || "").replace(/^@+/, "").trim().slice(0, 32);
      state.bio.committee = String(f2.get("committee") || "");
      state.bio.role = String(f2.get("role") || "member");
      state.bio.year = Math.min(2035, Math.max(1993, parseInt(f2.get("year"), 10) || 2026));
      state.bio.faculty = String(f2.get("faculty") || "").trim().slice(0, 80);
      saveState(); syncHeaderBtn(); UI.renderNow();
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "pf-pass-exp") { state.docs.passportExp = t.value; saveState(); UI.renderNow(); return; }
    if (t.id === "pf-sch-exp") { state.docs.schengenExp = t.value; saveState(); UI.renderNow(); return; }
    if (t.dataset && t.dataset.pfPref) {
      var k = t.dataset.pfPref;
      if (k === "dark" && UI.setDark) UI.setDark(t.checked);
      else if (k === "sfx" && window.ESTIEM_PLAY && window.ESTIEM_PLAY.setSfx) window.ESTIEM_PLAY.setSfx(t.checked);
      else if (k === "shareTrips") { state.shareTrips = !!t.checked; saveState(); }
      return;
    }
    if (t.dataset && t.dataset.pfCl && window.ESTIEM_PLAY && window.ESTIEM_PLAY.getCheckStore) {
      var cs = window.ESTIEM_PLAY.getCheckStore();
      if (!cs[t.dataset.pfCl]) cs[t.dataset.pfCl] = {};
      cs[t.dataset.pfCl][t.dataset.pfCid] = !!t.checked;
      window.ESTIEM_PLAY.setCheckStore(cs);
      UI.renderNow();
      return;
    }
    if (t.id === "pf-photo-file" && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement("canvas");
          c.width = 160; c.height = 160;
          var x = c.getContext("2d");
          var s = Math.min(img.width, img.height);
          x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160);
          state.bio.customPhoto = c.toDataURL("image/jpeg", 0.82);
          state.bio.avatarPreset = "photo";
          saveState(); syncHeaderBtn(); UI.renderNow();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(t.files[0]);
      return;
    }
    if (t.id === "pf-import-file" && t.files && t.files[0]) {
      t.files[0].text().then(function (txt) {
        try {
          applyBundle(JSON.parse(txt));
          syncMsg = bi("Бэкап импортирован ✓", "Backup imported ✓");
          syncHeaderBtn(); UI.renderNow();
        } catch (err) {
          alert(bi("Не удалось прочитать JSON-файл.", "Could not parse JSON backup."));
        }
      });
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.dataset && e.target.dataset.pfEditDraft !== undefined) {
      var idx = +e.target.dataset.pfEditDraft;
      if (state.drafts[idx]) {
        state.drafts[idx].text = e.target.value.slice(0, 3000);
        state.drafts[idx].updatedAt = new Date().toISOString().slice(0, 10);
        saveState();
      }
    }
  });

  window.ESTIEM_PROFILE = {
    renderPage: renderPage,
    afterRender: afterRender,
    syncHeaderBtn: syncHeaderBtn,
    openLogin: openTgModal,
    saveDraft: saveDraft,
    visaBadgeForEvent: visaBadgeForEvent,
    generateStoriesDataUrl: generateStoriesDataUrl,
    buildTransferUrl: buildTransferUrl,
    getState: function () { return state; }
  };

  syncHeaderBtn();
  if (UI.getRoute().page === "profile") UI.renderNow();
})();
