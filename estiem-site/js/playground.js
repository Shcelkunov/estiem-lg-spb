/* =====================================================================
   ESTIEM LG Saint Petersburg — Interactive Playground Layer
   1. Living SPb Palace Bridge (Day / White Nights)
   2. Interactive 3D Sticker Suitcase (drag + slap + persist)
   3. Pulkovo LED Mechanical Split-Flap Departure Board + optional SFX
   4. Draggable Polaroid Scrapbook Desk (drag + shuffle + tidy)
   5. Living Nerpa Mascot Companion + 6 Collectible Ink Passport Stamps
   ===================================================================== */
(function () {
  "use strict";

  var UI = window.ESTIEM_UI;
  if (!UI) return;

  function bi(ru, en) { return UI.getLang() === "ru" ? ru : en; }
  function esc(s) { return UI.esc(s); }
  function reduced() { return UI.isReduced(); }

  /* ---------- 1. Optional Synthesized Web Audio SFX (muted by default) ---------- */
  var Sfx = (function () {
    var ctx = null;
    var on = false;
    try { on = localStorage.getItem("lg-sfx") === "1"; } catch (e) {}

    function ensure() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(function () {});
      return ctx;
    }
    function flap() {
      if (!on) return;
      var c = ensure(); if (!c) return;
      var t = c.currentTime;
      var buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.022), c.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.25));
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1450; f.Q.value = 1.6;
      var g = c.createGain(); g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start(t);
    }
    function stamp() {
      if (!on) return;
      var c = ensure(); if (!c) return;
      var t = c.currentTime;
      var o = c.createOscillator(), g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(165, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.09);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.1);
    }
    function pop() {
      if (!on) return;
      var c = ensure(); if (!c) return;
      var t = c.currentTime;
      var o = c.createOscillator(), g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(660, t + 0.065);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.08);
    }
    function toggle() {
      on = !on;
      try { localStorage.setItem("lg-sfx", on ? "1" : "0"); } catch (e) {}
      if (on) flap();
      syncButtons();
      return on;
    }
    function syncButtons() {
      var b = document.getElementById("pf-sfx");
      if (!b) return;
      b.textContent = on ? "🔊" : "🔇";
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("on", on);
    }
    return { isOn: function () { return on; }, toggle: toggle, sync: syncButtons, flap: flap, stamp: stamp, pop: pop };
  })();

  /* ---------- 2. Collectible Ink Passport Stamps + Nerpa Companion ---------- */
  var STAMP_DEFS = [
    { id: "pulkovo",  code: "LED · 01", ru: "Пулково LED",    en: "Pulkovo LED",    hintRu: "Перелистни или открой рейс на табло", hintEn: "Flip or open a flight on the board", color: "#145c42", shape: "oval" },
    { id: "suitcase", code: "BAG · 02", ru: "Стикер-мастер",  en: "Sticker Pro",    hintRu: "Наклей или подвинь стикер на чемодане", hintEn: "Slap or drag a suitcase sticker", color: "#d95b2b", shape: "round" },
    { id: "bridge",   code: "NEVA · 03", ru: "Белые ночи",    en: "White Nights",   hintRu: "Разведи мосты (тёмная тема)", hintEn: "Raise the bridge (dark mode)", color: "#2b59b5", shape: "rect" },
    { id: "polaroid", code: "ZINE · 04", ru: "Скрапбук",      en: "Scrapbook",      hintRu: "Подвигай или перемешай полароиды", hintEn: "Drag or shuffle the Polaroids", color: "#8c3b9c", shape: "rect" },
    { id: "nerpa",    code: "SEAL · 05", ru: "Друг нерпы",    en: "Seal Friend",    hintRu: "Погладь нерпу 3 раза", hintEn: "Pet the Nerpa 3 times", color: "#0e7c7b", shape: "round" },
    { id: "explorer", code: "EU · 06",  ru: "Эстимер",        en: "ESTIEMer",       hintRu: "Загляни в Путешествия или Гид", hintEn: "Visit Travel or Guide", color: "#b06a00", shape: "oval" }
  ];

  var stampStore = {};
  var petCount = 0;
  try { stampStore = JSON.parse(localStorage.getItem("lg-stamps-v1") || "{}") || {}; } catch (e) { stampStore = {}; }
  try { petCount = +(localStorage.getItem("lg-nerpa-pets") || 0); } catch (e) { petCount = 0; }

  function saveStamps() {
    try { localStorage.setItem("lg-stamps-v1", JSON.stringify(stampStore)); } catch (e) {}
  }
  function unlockedCount() {
    return STAMP_DEFS.filter(function (s) { return !!stampStore[s.id]; }).length;
  }

  var toastTimer = 0;
  function showStampToast(def) {
    var box = document.getElementById("stamp-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "stamp-toast";
      box.className = "stamp-toast";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    box.innerHTML =
      '<span class="st-seal" style="--sc:' + def.color + '">' + esc(def.code) + '</span>' +
      '<div><small>' + esc(bi("Новый штамп в паспорт!", "New passport stamp!")) + '</small><strong>' + esc(bi(def.ru, def.en)) + '</strong></div>';
    box.classList.remove("show");
    void box.offsetWidth;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove("show"); }, 3000);
  }

  function unlockStamp(id) {
    if (stampStore[id]) return false;
    var def = STAMP_DEFS.filter(function (s) { return s.id === id; })[0];
    if (!def) return false;
    stampStore[id] = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
    saveStamps();
    Sfx.stamp();
    showStampToast(def);
    renderNerpa();
    return true;
  }

  /* ---------- Nerpa AI Assistant & Stamps Widget ---------- */
  var nerpaOpen = false;
  var nerpaMin = false;
  var nerpaTab = "chat";
  var nerpaBusy = false;
  var nerpaHatched = false;
  try { nerpaMin = localStorage.getItem("lg-nerpa-min") === "1"; } catch (e) {}
  try { nerpaHatched = sessionStorage.getItem("lg-nerpa-hatched") === "1"; } catch (e) {}
  var nerpaSayIdx = 0;
  var nerpaCustomMsg = "";
  var nerpaChat = [];
  var nerpaWizard = null;
  var nerpaQuickReplies = null;
  var nerpaSnapshots = {};
  var nerpaMiniToast = null;
  var nerpaCheckStore = {};
  try { nerpaCheckStore = JSON.parse(localStorage.getItem("lg-nerpa-check-v1") || "{}") || {}; } catch (e) { nerpaCheckStore = {}; }
  try {
    var savedChat = JSON.parse(sessionStorage.getItem("lg-nerpa-chat-v1") || "[]");
    if (Array.isArray(savedChat) && savedChat.length) nerpaChat = savedChat.slice(-18);
  } catch (e) {}

  function saveNerpaChat() {
    try {
      var trimmed = nerpaChat.slice(-18).map(function (m) {
        return {
          role: m.role,
          text: m.text,
          eventIds: m.eventIds || [],
          routes: m.routes || [],
          mode: m.mode || "local",
          actionLog: m.actionLog || [],
          undone: !!m.undone,
          draft: m.draft || null,
          checklist: m.checklist || null
        };
      });
      sessionStorage.setItem("lg-nerpa-chat-v1", JSON.stringify(trimmed));
    } catch (e) {}
  }

  function saveCheckStore() {
    try { localStorage.setItem("lg-nerpa-check-v1", JSON.stringify(nerpaCheckStore)); } catch (e) {}
  }

  function ensureWelcomeMsg() {
    if (nerpaChat.length) return;
    nerpaChat.push({
      role: "assistant",
      text: bi(
        "Привет! Я Нерпа-копайлот ESTIEM LG Saint Petersburg ✨ Могу сама фильтровать поездки, сравнивать лучшие, выделять страны на карте, разводить мосты, собирать чек-лист (.ics) и писать мотивационное письмо!",
        "Hi! I’m Nerpa Copilot for ESTIEM LG Saint Petersburg ✨ I can filter trips, auto-compare top options, highlight countries on the map, raise Palace Bridge, build prep checklists (.ics), and draft motivation letters!"
      ),
      eventIds: [],
      routes: [],
      mode: "local"
    });
  }

  function routeLabel(hash) {
    var map = {
      "#/travel": bi("Путешествия", "Travel"),
      "#/travel/compare": bi("Сравнение", "Compare"),
      "#/travel/mine": bi("Мой ESTIEM", "My ESTIEM"),
      "#/guide": bi("Гид и визы", "Guide & visas"),
      "#/committees": bi("Комитеты", "Committees"),
      "#/committees/cr": "CR",
      "#/committees/hr": "HR",
      "#/committees/media": "Media",
      "#/merch": bi("Мерч", "Merch"),
      "#/partners": bi("Партнёрам", "Partners"),
      "#/schedule": bi("Расписание", "Schedule")
    };
    return map[hash] || hash;
  }

  function getMiniToastEl() {
    var el = document.getElementById("np-mini-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "np-mini-toast";
      el.className = "np-mini-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      if ("popover" in el) el.setAttribute("popover", "manual");
      document.body.appendChild(el);
    }
    return el;
  }

  function syncMiniToast() {
    var el = document.getElementById("np-mini-toast");
    if (!nerpaMiniToast) {
      if (el) {
        try { if (el.matches(":popover-open")) el.hidePopover(); } catch (e) {}
        el.classList.remove("show");
      }
      return;
    }
    el = getMiniToastEl();
    var mIdx = nerpaMiniToast.msgIdx;
    el.innerHTML =
      '<div class="npm-txt"><strong>🦭 ' + esc(bi("Готово", "Done")) + '</strong><span>' + esc(nerpaMiniToast.summary) + '</span></div>' +
      '<div class="npm-btns">' +
        '<button type="button" class="np-undo-btn" data-np-undo="' + mIdx + '">↩ ' + esc(bi("Отменить", "Undo")) + '</button>' +
        '<button type="button" class="npm-chat" data-np-reopen>💬 ' + esc(bi("Чат", "Chat")) + '</button>' +
        '<button type="button" class="npm-x" data-np-toast-x aria-label="' + esc(bi("Закрыть", "Close")) + '">×</button>' +
      '</div>';
    el.classList.add("show");
    try {
      if ("showPopover" in el && !el.matches(":popover-open")) el.showPopover();
    } catch (e) {}
  }

  function runNerpaActions(actions, msgIdx) {
    if (!Array.isArray(actions) || !actions.length) return { log: [], openedModal: false };
    var snap = UI.snapshot ? UI.snapshot() : null;
    var log = [];
    var openedModal = false;

    actions.slice(0, 4).forEach(function (act) {
      if (!act || !act.type) return;
      if (act.type === "filter_travel" && UI.setTravelFilter) {
        UI.setTravelFilter(act);
        log.push(bi("Фильтр: ", "Filter: ") + (act.label || bi("подборка", "picks")));
      } else if (act.type === "clear_filter" && UI.clearTravelFilter) {
        UI.clearTravelFilter();
        log.push(bi("Фильтры сброшены", "Filters cleared"));
      } else if (act.type === "compare" && UI.setCompare && Array.isArray(act.eventIds)) {
        if (UI.setCompare(act.eventIds, act.goCompare !== false)) {
          log.push(act.label || bi("Сравнение: " + act.eventIds.length, "Compare: " + act.eventIds.length));
        }
      } else if (act.type === "fav" && UI.setFav && act.eventId) {
        if (UI.setFav(act.eventId, act.on !== false)) {
          log.push(bi("В избранном: ", "Saved: ") + (act.title || ""));
        }
      } else if (act.type === "open_calc" && UI.openCalc && act.eventId) {
        UI.openCalc(act.eventId);
        openedModal = true;
        log.push(bi("Калькулятор: ", "Calculator: ") + (act.title || ""));
      } else if (act.type === "open_info" && UI.openInfo && act.eventId) {
        UI.openInfo(act.eventId);
        openedModal = true;
        log.push(bi("Карточка: ", "Details: ") + (act.title || ""));
      } else if (act.type === "open_visa" && UI.openVisa && act.eventId) {
        var opened = UI.openVisa(act.eventId);
        if (opened) openedModal = true;
        log.push(bi("Виза: ", "Visa: ") + (act.title || ""));
      } else if (act.type === "map_country" && UI.selectMapCountry && act.countryCode) {
        UI.selectMapCountry(act.countryCode);
        log.push(bi("Карта: ", "Map: ") + (act.countryName || act.countryCode.toUpperCase()));
      } else if (act.type === "set_theme" && UI.setDark) {
        UI.setDark(!!act.dark);
        log.push(act.dark ? bi("Ночная тема (мосты)", "Dark mode (bridge)") : bi("Светлая тема", "Light mode"));
      } else if (act.type === "navigate" && act.hash) {
        if (location.hash !== act.hash) location.hash = act.hash;
        log.push(bi("Открыт раздел: ", "Opened: ") + (act.label || routeLabel(act.hash)));
      }
    });

    if (log.length && snap) {
      nerpaSnapshots[msgIdx] = snap;
    }
    return { log: log, openedModal: openedModal };
  }

  function undoNerpaAction(msgIdx) {
    var snap = nerpaSnapshots[msgIdx];
    var m = nerpaChat[msgIdx];
    if (!snap || !UI.restoreSnapshot) return;
    UI.restoreSnapshot(snap);
    delete nerpaSnapshots[msgIdx];
    if (m) m.undone = true;
    saveNerpaChat();
    if (nerpaMiniToast && nerpaMiniToast.msgIdx === msgIdx) {
      nerpaMiniToast = null;
      syncMiniToast();
      nerpaOpen = true;
    }
    Sfx.pop();
    renderNerpa();
  }

  function getActiveChips() {
    if (nerpaQuickReplies && nerpaQuickReplies.length) return nerpaQuickReplies;
    var aiMod = window.ESTIEM_NERPA_AI;
    if (aiMod && aiMod.getContextChips && UI.getContext) return aiMod.getContextChips(UI.getContext());
    return aiMod && aiMod.getWelcomeChips ? aiMod.getWelcomeChips() : [];
  }

  function updateChipsOnly() {
    var box = document.getElementById("np-chips");
    if (!box) return;
    var chips = getActiveChips();
    box.innerHTML = chips.map(function (c) {
      var lbl = bi(c.ru, c.en);
      return '<button type="button" class="np-chip" data-np-ask="' + esc(lbl) + '">' + esc(lbl) + '</button>';
    }).join("");
  }

  function renderDraftBox(draft, msgIdx) {
    if (!draft || !draft.text) return "";
    return '<div class="np-draft-box">' +
      '<div class="np-draft-h"><strong>✉ ' + esc(draft.title || "Motivation Letter") + '</strong><span>EN</span></div>' +
      '<pre class="np-draft-txt">' + esc(draft.text) + '</pre>' +
      '<div class="np-draft-btns">' +
        '<button type="button" data-np-copy="' + msgIdx + '">📋 ' + esc(bi("Скопировать", "Copy")) + '</button>' +
        '<button type="button" class="np-draft-save" data-np-save-draft="' + msgIdx + '">💾 ' + esc(bi("В кабинет", "Save")) + '</button>' +
        (draft.portalUrl ? '<a href="' + esc(draft.portalUrl) + '" target="_blank" rel="noopener">my.estiem.org ↗</a>' : '') +
      '</div>' +
    '</div>';
  }

  function renderChecklist(cl, msgIdx) {
    if (!cl || !Array.isArray(cl.items) || !cl.items.length) return "";
    var evKey = cl.eventId || "default";
    var state = nerpaCheckStore[evKey] || {};
    var doneCount = cl.items.filter(function (it) { return !!state[it.id]; }).length;
    var pct = Math.round((doneCount / cl.items.length) * 100);
    var rows = cl.items.map(function (it) {
      var checked = !!state[it.id];
      return '<label class="np-cl-item' + (checked ? " done" : "") + '">' +
        '<input type="checkbox" data-np-cl="' + esc(evKey) + '" data-np-cid="' + esc(it.id) + '"' + (checked ? " checked" : "") + '>' +
        '<span><b>' + esc(it.label) + '</b>' + (it.due ? '<small>' + esc(it.due) + '</small>' : "") + '</span>' +
      '</label>';
    }).join("");
    return '<div class="np-checklist">' +
      '<div class="np-cl-h"><strong>✓ ' + esc(cl.title || "") + '</strong><span>' + doneCount + '/' + cl.items.length + '</span></div>' +
      '<div class="np-cl-prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="np-cl-list">' + rows + '</div>' +
      (cl.icsEvents && cl.icsEvents.length ? '<button type="button" class="np-cl-ics" data-np-ics="' + msgIdx + '">📅 ' + esc(bi("Напоминания (.ics)", "Reminders (.ics)")) + '</button>' : '') +
    '</div>';
  }

  function nerpaLines(page) {
    var dark = UI.isDark();
    var bank = {
      home: [
        bi("Переключи тему на тёмную — и Дворцовый мост сам разведётся над Невой!", "Switch to dark mode and watch Palace Bridge open over the Neva!"),
        dark
          ? bi("Белые ночи над Невой! Дворцовый разведён — самое время планировать поездку в Европу.", "White Nights over the Neva! The bridge is open — best time to plan a European trip.")
          : bi("Я нерпа из Финского залива. Погладь меня 3 раза — поставлю чернильный штамп!", "I’m a Neva Bay Nerpa. Pet me 3 times for an ink passport stamp!")
      ],
      travel: [bi("Через Стамбул и Белград чаще всего дешевле всего — жми «Рассчитать»!", "Istanbul & Belgrade are usually cheapest — hit “Calculate”!")],
      guide: [bi("Полистай 26 настоящих паспортов сети чуть ниже — там почти вся Европа!", "Swipe through all 26 real network passports just below!")],
      partners: [bi("Кейс-чемпионаты, лекции, стажировки — CR-команда отвечает быстро в Telegram!", "Case comps, lectures, internships — our CR team replies fast on Telegram!")],
      committees: [bi("CR, HR или Media — у каждого комитета внутри интерактивная папка!", "CR, HR or Media — click any committee to open its interactive folder!")],
      merch: [bi("Мерч с нерпой — официально лучший сувенир из Петербурга.", "Nerpa merch is officially the best souvenir from St Petersburg.")],
      schedule: [bi("Можно подписаться на календарь встреч в 1 клик — всё синхронизируется само!", "Subscribe to the club calendar in 1 click so you never miss a meetup!")]
    };
    return bank[page] || bank.home;
  }

  function burstSparkles(anchor) {
    if (reduced() || !anchor) return;
    var r = anchor.getBoundingClientRect();
    var icons = ["✦", "♥", "★", "✈"];
    for (var i = 0; i < 6; i++) {
      var sp = document.createElement("span");
      sp.className = "nerpa-sp";
      sp.textContent = icons[i % icons.length];
      sp.style.left = (r.left + r.width / 2) + "px";
      sp.style.top = (r.top + r.height / 2) + "px";
      sp.style.setProperty("--dx", ((Math.random() - 0.5) * 90).toFixed(0) + "px");
      sp.style.setProperty("--dy", (-35 - Math.random() * 55).toFixed(0) + "px");
      document.body.appendChild(sp);
      setTimeout((function (n) { return function () { n.remove(); }; })(sp), 750);
    }
  }

  function renderTripCard(evId) {
    var S = UI.getSite();
    var ev = S.events.filter(function (x) { return x.id === evId; })[0];
    if (!ev) return "";
    var c = ev.city ? S.cities[ev.city] : null;
    var est = UI.estimate ? UI.estimate(ev) : null;
    var hasVisa = !!(c && S.visa && S.visa.countries[c.country.en]);
    return '<div class="np-trip-card">' +
      '<div class="npt-top">' +
        '<b>' + (c ? UI.flag(c.flag) + " " + esc(UI.L(c.name)) : "") + (c && c.iata ? ' <span>LED→' + esc(c.iata) + '</span>' : '') + '</b>' +
        (est ? '<em class="npt-price">≈ ' + esc(UI.rub(est.total)) + '</em>' : '') +
      '</div>' +
      '<small>' + esc(UI.L(ev.title)) + ' · ' + esc(UI.evDatesText(ev)) + '</small>' +
      '<div class="npt-btns">' +
        '<button type="button" data-np-calc="' + esc(ev.id) + '">✈ ' + esc(bi("Маршрут", "Route")) + '</button>' +
        '<button type="button" data-np-info="' + esc(ev.id) + '">📋 ' + esc(bi("Детали", "Details")) + '</button>' +
        '<button type="button" data-np-visa="' + esc(ev.id) + '">🛂 ' + esc(hasVisa ? bi("Виза", "Visa") : bi("Гид", "Guide")) + '</button>' +
      '</div>' +
    '</div>';
  }

  function renderNerpa() {
    var page = UI.getRoute().page;
    var host = document.getElementById("nerpa-widget");
    // Hide floating mascot on Home before Nerpa pops out of the shaking suitcase!
    if (page === "wrapped" || (page === "home" && !nerpaHatched)) {
      if (host) host.style.display = "none";
      return;
    }
    if (!host) {
      host = document.createElement("aside");
      host.id = "nerpa-widget";
      host.className = "nerpa-wrap";
      host.setAttribute("aria-label", bi("ИИ-ассистент Нерпа и паспорт штампов", "Nerpa AI assistant and stamp passport"));
      document.body.appendChild(host);
    }
    host.style.display = "";
    host.classList.toggle("is-open", nerpaOpen);
    host.classList.toggle("is-min", nerpaMin && !nerpaOpen);

    ensureWelcomeMsg();
    var count = unlockedCount();
    var lines = nerpaLines(page);
    var speech = nerpaCustomMsg || lines[nerpaSayIdx % lines.length];

    var stampsHtml = STAMP_DEFS.map(function (s) {
      var date = stampStore[s.id];
      return '<div class="np-st np-' + s.shape + (date ? " got" : "") + '" style="--sc:' + s.color + '" title="' + esc(bi(s.hintRu, s.hintEn)) + '">' +
        '<span class="np-code">' + esc(s.code) + '</span>' +
        '<b>' + esc(bi(s.ru, s.en)) + '</b>' +
        '<small>' + (date ? esc(date) : esc(bi(s.hintRu, s.hintEn))) + '</small>' +
      '</div>';
    }).join("");

    var chatHtml = nerpaChat.map(function (m, idx) {
      var cards = (m.eventIds || []).map(renderTripCard).join("");
      var links = (m.routes || []).map(function (h) {
        return '<a class="np-route-pill" href="' + esc(h) + '">' + esc(routeLabel(h)) + ' →</a>';
      }).join("");
      var actBar = "";
      if (Array.isArray(m.actionLog) && m.actionLog.length) {
        var canUndo = !!nerpaSnapshots[idx] && !m.undone;
        actBar = '<div class="np-act-bar' + (m.undone ? ' is-undone' : '') + '">' +
          '<div class="np-act-pills">' + m.actionLog.map(function (s) { return '<span>✓ ' + esc(s) + '</span>'; }).join("") + '</div>' +
          (canUndo
            ? '<button type="button" class="np-undo-btn" data-np-undo="' + idx + '">↩ ' + esc(bi("Отменить", "Undo")) + '</button>'
            : '<em class="np-undone-lbl">' + esc(m.undone ? bi("Отменено", "Undone") : bi("Выполнено", "Applied")) + '</em>') +
        '</div>';
      }
      var draftHtml = m.draft ? renderDraftBox(m.draft, idx) : "";
      var clHtml = m.checklist ? renderChecklist(m.checklist, idx) : "";
      var textHtml = esc(m.text).replace(/\n/g, "<br>");
      return '<div class="np-msg ' + (m.role === "user" ? "is-user" : "is-bot") + '">' +
        '<p>' + textHtml + '</p>' +
        actBar +
        draftHtml +
        clHtml +
        (cards ? '<div class="np-trip-list">' + cards + '</div>' : "") +
        (links ? '<div class="np-route-list">' + links + '</div>' : "") +
        (m.role === "assistant" && m.mode === "ai" ? '<span class="np-mode">AI</span>' : "") +
      '</div>';
    }).join("");

    var chips = getActiveChips();
    var chipsHtml = chips.map(function (c) {
      var lbl = bi(c.ru, c.en);
      return '<button type="button" class="np-chip" data-np-ask="' + esc(lbl) + '">' + esc(lbl) + '</button>';
    }).join("");

    host.innerHTML =
      (nerpaOpen
        ? '<div class="np-drawer np-ai-drawer">' +
            '<div class="np-dhead">' +
              '<div class="np-id">' +
                '<img src="img/brand/seal.png" alt="" class="np-head-ico">' +
                '<div><small>ESTIEM SPB · AI COPILOT</small><strong>' + esc(bi("Нерпа-ассистент", "Nerpa Assistant")) + '</strong></div>' +
              '</div>' +
              '<div class="np-hbtns">' +
                '<button type="button" class="np-clear" data-np="clear" title="' + esc(bi("Очистить чат", "Clear chat")) + '" aria-label="' + esc(bi("Очистить чат", "Clear chat")) + '">↺</button>' +
                '<button type="button" class="np-close" data-np="close" aria-label="' + esc(bi("Свернуть", "Close")) + '">×</button>' +
              '</div>' +
            '</div>' +
            '<div class="np-tabs" role="tablist">' +
              '<button type="button" role="tab" aria-selected="' + (nerpaTab === "chat") + '" data-np-tab="chat">💬 ' + esc(bi("Ассистент", "Assistant")) + '</button>' +
              '<button type="button" role="tab" aria-selected="' + (nerpaTab === "passport") + '" data-np-tab="passport">🛂 ' + esc(bi("Паспорт", "Passport")) + ' (' + count + '/' + STAMP_DEFS.length + ')</button>' +
            '</div>' +
            (nerpaTab === "chat"
              ? '<div class="np-chat" id="np-chat">' + chatHtml + (nerpaBusy ? '<div class="np-msg is-bot is-typing"><p>' + esc(bi("Нерпа думает…", "Nerpa is thinking…")) + '</p></div>' : "") + '</div>' +
                '<div class="np-chips" id="np-chips">' + chipsHtml + '</div>' +
                '<form class="np-form" id="np-form">' +
                  '<input type="text" id="np-input" maxlength="400" autocomplete="off" placeholder="' + esc(bi("Напиши задачу или вопрос…", "Type a task or question…")) + '">' +
                  '<button type="submit" aria-label="' + esc(bi("Отправить", "Send")) + '"' + (nerpaBusy ? " disabled" : "") + '>↑</button>' +
                '</form>'
              : '<div class="np-bubble">' + esc(speech) + '</div>' +
                '<div class="np-actions">' +
                  '<button type="button" class="np-pet" data-np="pet">♡ ' + esc(bi("Погладить нерпу", "Pet the Nerpa")) + (petCount ? " (" + petCount + ")" : "") + '</button>' +
                  '<button type="button" class="np-next" data-np="next">' + esc(bi("Ещё факт", "Another tip")) + ' →</button>' +
                '</div>' +
                '<div class="np-grid">' + stampsHtml + '</div>' +
                (count === STAMP_DEFS.length ? '<div class="np-win">🎉 ' + esc(bi("Все 6 штампов собраны! Ты настоящий эстимер!", "All 6 stamps collected! True ESTIEMer!")) + '</div>' : "")) +
          '</div>'
        : "") +
      '<div class="np-fab-row">' +
        (!nerpaOpen && !nerpaMin ? '<button type="button" class="np-hide" data-np="min" title="' + esc(bi("Уменьшить нерпу", "Minimize")) + '">×</button>' : "") +
        '<button type="button" class="np-mascot-btn" data-np="toggle" aria-expanded="' + nerpaOpen + '" title="' + esc(bi("ИИ-ассистент Нерпа — спроси про поездки и ESTIEM", "Nerpa AI Assistant — ask about trips and ESTIEM")) + '">' +
          '<img src="img/brand/seal.png" alt="ESTIEM Nerpa" draggable="false">' +
          '<span class="np-ai-pill">AI ✨</span>' +
        '</button>' +
      '</div>';

    if (nerpaOpen && nerpaTab === "chat") {
      var chatBox = document.getElementById("np-chat");
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }
  }

  async function askNerpa(text) {
    var q = (text || "").trim();
    if (!q || nerpaBusy) return;
    ensureWelcomeMsg();
    nerpaOpen = true;
    nerpaTab = "chat";
    nerpaMin = false;
    nerpaMiniToast = null;
    syncMiniToast();
    nerpaChat.push({ role: "user", text: q });
    saveNerpaChat();
    nerpaBusy = true;
    renderNerpa();
    Sfx.pop();

    var ai = window.ESTIEM_NERPA_AI;
    var ctx = UI.getContext ? UI.getContext() : {};
    var res = ai ? await ai.ask(q, nerpaChat.slice(0, -1), ctx, nerpaWizard) : {
      reply: bi("Ассистент ещё загружается, попробуй через секунду!", "Assistant is still loading, try again in a second!"),
      eventIds: [], routes: [], actions: [], mode: "local"
    };
    nerpaBusy = false;
    nerpaWizard = ("wizard" in res) ? res.wizard : null;
    nerpaQuickReplies = Array.isArray(res.quickReplies) && res.quickReplies.length ? res.quickReplies : null;

    var msgIdx = nerpaChat.length;
    var exec = runNerpaActions(res.actions || [], msgIdx);

    nerpaChat.push({
      role: "assistant",
      text: res.reply,
      eventIds: res.eventIds || [],
      routes: res.routes || [],
      mode: res.mode || "local",
      actionLog: exec.log,
      undone: false,
      draft: res.draft || null,
      checklist: res.checklist || null
    });
    saveNerpaChat();

    if (exec.openedModal) {
      nerpaOpen = false;
      nerpaMiniToast = { summary: exec.log.join(" · "), msgIdx: msgIdx };
      renderNerpa();
      syncMiniToast();
    } else {
      renderNerpa();
    }
    Sfx.flap();
  }

  document.addEventListener("submit", function (e) {
    if (!e.target || e.target.id !== "np-form") return;
    e.preventDefault();
    var inp = document.getElementById("np-input");
    if (!inp) return;
    var val = inp.value.trim();
    if (!val) return;
    inp.value = "";
    askNerpa(val);
  });

  document.addEventListener("change", function (e) {
    var cb = e.target;
    if (!cb || !cb.matches || !cb.matches("[data-np-cl]")) return;
    var evKey = cb.dataset.npCl;
    var cid = cb.dataset.npCid;
    if (!nerpaCheckStore[evKey]) nerpaCheckStore[evKey] = {};
    nerpaCheckStore[evKey][cid] = !!cb.checked;
    saveCheckStore();
    var box = cb.closest(".np-checklist");
    if (box) {
      var lbl = cb.closest(".np-cl-item");
      if (lbl) lbl.classList.toggle("done", !!cb.checked);
      var all = box.querySelectorAll("[data-np-cl]");
      var done = box.querySelectorAll("[data-np-cl]:checked").length;
      var cnt = box.querySelector(".np-cl-h span");
      var bar = box.querySelector(".np-cl-prog i");
      if (cnt) cnt.textContent = done + "/" + all.length;
      if (bar) bar.style.width = Math.round((done / Math.max(all.length, 1)) * 100) + "%";
    }
    Sfx.pop();
  });

  document.addEventListener("click", function (e) {
    var undoBtn = e.target.closest && e.target.closest("[data-np-undo]");
    if (undoBtn) { undoNerpaAction(+undoBtn.dataset.npUndo); return; }
    if (e.target.closest && e.target.closest("[data-np-reopen]")) {
      nerpaMiniToast = null;
      syncMiniToast();
      nerpaOpen = true;
      nerpaTab = "chat";
      renderNerpa();
      return;
    }
    if (e.target.closest && e.target.closest("[data-np-toast-x]")) {
      nerpaMiniToast = null;
      syncMiniToast();
      return;
    }
    var copyBtn = e.target.closest && e.target.closest("[data-np-copy]");
    if (copyBtn) {
      var cm = nerpaChat[+copyBtn.dataset.npCopy];
      if (cm && cm.draft && cm.draft.text) {
        var doneTxt = "✓ " + bi("Скопировано", "Copied");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cm.draft.text).catch(function () {});
        }
        copyBtn.textContent = doneTxt;
        setTimeout(function () { copyBtn.textContent = "📋 " + bi("Скопировать", "Copy"); }, 1800);
        Sfx.pop();
      }
      return;
    }
    var saveDraftBtn = e.target.closest && e.target.closest("[data-np-save-draft]");
    if (saveDraftBtn) {
      var sm = nerpaChat[+saveDraftBtn.dataset.npSaveDraft];
      if (sm && sm.draft && window.ESTIEM_PROFILE && window.ESTIEM_PROFILE.saveDraft) {
        window.ESTIEM_PROFILE.saveDraft(sm.draft);
        saveDraftBtn.textContent = "✓ " + bi("Сохранено", "Saved");
        setTimeout(function () { saveDraftBtn.textContent = "💾 " + bi("В кабинет", "Save"); }, 1800);
        Sfx.stamp();
      }
      return;
    }
    var icsBtn = e.target.closest && e.target.closest("[data-np-ics]");
    if (icsBtn) {
      var im = nerpaChat[+icsBtn.dataset.npIcs];
      if (im && im.checklist && im.checklist.icsEvents && UI.downloadRemindersIcs) {
        UI.downloadRemindersIcs(im.checklist.icsEvents, "estiem-checklist-" + (im.checklist.eventId || "trip") + ".ics");
        Sfx.stamp();
      }
      return;
    }
    var tBtn = e.target.closest && e.target.closest("[data-np-tab]");
    if (tBtn) { nerpaTab = tBtn.dataset.npTab; Sfx.pop(); renderNerpa(); return; }
    var aBtn = e.target.closest && e.target.closest("[data-np-ask]");
    if (aBtn) { askNerpa(aBtn.dataset.npAsk); return; }
    var cBtn = e.target.closest && e.target.closest("[data-np-calc]");
    if (cBtn) { if (UI.openCalc) UI.openCalc(cBtn.dataset.npCalc); return; }
    var iBtn = e.target.closest && e.target.closest("[data-np-info]");
    if (iBtn) { if (UI.openInfo) UI.openInfo(iBtn.dataset.npInfo); return; }
    var vBtn = e.target.closest && e.target.closest("[data-np-visa]");
    if (vBtn) { if (UI.openVisa) UI.openVisa(vBtn.dataset.npVisa); return; }

    var btn = e.target.closest && e.target.closest("[data-np]");
    if (!btn) return;
    var act = btn.dataset.np;
    if (act === "toggle") {
      nerpaOpen = !nerpaOpen;
      nerpaMin = false;
      nerpaMiniToast = null;
      syncMiniToast();
      try { localStorage.setItem("lg-nerpa-min", "0"); } catch (err) {}
      if (nerpaOpen) { nerpaCustomMsg = ""; Sfx.pop(); }
      renderNerpa();
    } else if (act === "clear") {
      nerpaChat = [];
      nerpaSnapshots = {};
      nerpaWizard = null;
      nerpaQuickReplies = null;
      try { sessionStorage.removeItem("lg-nerpa-chat-v1"); } catch (err) {}
      ensureWelcomeMsg();
      Sfx.pop();
      renderNerpa();
    } else if (act === "close") {
      nerpaOpen = false;
      renderNerpa();
    } else if (act === "min") {
      nerpaMin = true;
      nerpaOpen = false;
      try { localStorage.setItem("lg-nerpa-min", "1"); } catch (err) {}
      renderNerpa();
    } else if (act === "next") {
      nerpaSayIdx++;
      nerpaCustomMsg = "";
      Sfx.pop();
      renderNerpa();
    } else if (act === "pet") {
      petCount++;
      try { localStorage.setItem("lg-nerpa-pets", String(petCount)); } catch (err) {}
      Sfx.pop();
      burstSparkles(btn);
      var cheers = [
        bi("Мурр-плюх! Нерпа довольна и машет ластой!", "Splash! The Nerpa is happy and waving!"),
        bi("Спасибо! Заряжаю твою заявку на Шенген на успех ✨", "Thanks! Charging your visa application with good luck ✨"),
        bi("Ура! Теперь ты официальный друг петербургской нерпы!", "Yay! You’re officially a friend of the SPb Nerpa!")
      ];
      nerpaCustomMsg = cheers[(petCount - 1) % cheers.length];
      if (petCount >= 3) unlockStamp("nerpa");
      renderNerpa();
    }
  });

  /* ---------- 3. Pulkovo LED Mechanical Split-Flap Departure Board ---------- */
  var boardPage = 0;
  var clockInterval = 0;

  function updatePulkovoClock() {
    var el = document.getElementById("pf-clock");
    if (!el) return;
    try {
      var t = new Date().toLocaleTimeString("ru-RU", { timeZone: "Europe/Moscow", hour: "2-digit", minute: "2-digit" });
      el.textContent = "LED " + t + " MSK";
    } catch (e) {
      el.textContent = "LED MSK";
    }
  }

  function flapCells(str, len, cls) {
    var s = String(str || "").toUpperCase().slice(0, len);
    while (s.length < len) s += " ";
    return '<span class="pf-flaps ' + (cls || "") + '">' + s.split("").map(function (ch) {
      return '<i class="pf-c">' + (ch === " " ? "&nbsp;" : esc(ch)) + '</i>';
    }).join("") + '</span>';
  }

  function scrambleFlaps(container) {
    if (reduced() || !container) return;
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    var cells = [].slice.call(container.querySelectorAll(".pf-c"));
    cells.forEach(function (cell, idx) {
      var finalCh = cell.textContent;
      if (!finalCh || finalCh === "\u00a0" || finalCh === " ") return;
      var ticks = 3 + (idx % 4);
      var step = 0;
      var delay = Math.min(idx * 10, 260);
      setTimeout(function () {
        cell.classList.add("flipping");
        var iv = setInterval(function () {
          step++;
          if (step >= ticks) {
            clearInterval(iv);
            cell.textContent = finalCh;
            cell.classList.remove("flipping");
          } else {
            cell.textContent = chars[Math.floor(Math.random() * chars.length)];
          }
        }, 42);
      }, delay);
    });
  }

  function initPulkovoBoard() {
    var rowsHost = document.getElementById("pf-rows");
    if (!rowsHost) return;
    var S = UI.getSite();
    var today = UI.todayISO();
    var trips = S.events.filter(function (e) {
      return e.city && S.cities[e.city] && S.cityRoutes[e.city] && e.dates && e.dates.start && (e.dates.end || e.dates.start) >= today;
    }).sort(function (a, b) {
      if (UI.stillOpen(a) !== UI.stillOpen(b)) return UI.stillOpen(a) ? -1 : 1;
      return a.dates.start < b.dates.start ? -1 : 1;
    });
    if (!trips.length) return;

    var perPage = 5;
    var totalPages = Math.max(1, Math.ceil(trips.length / perPage));
    if (boardPage >= totalPages) boardPage = 0;

    function drawRows(animate) {
      var slice = trips.slice(boardPage * perPage, boardPage * perPage + perPage);
      rowsHost.innerHTML = slice.map(function (ev, i) {
        var city = S.cities[ev.city];
        var flNum = "ES" + String(ev.portalId ? (ev.portalId % 900 + 100) : (101 + boardPage * perPage + i));
        var iata = (city.iata || "EUR").slice(0, 3);
        var open = UI.stillOpen(ev);
        var soon = ev.dates.start <= new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10);
        var stCls = soon ? "st-brd" : open ? "st-open" : "st-soon";
        var stTxt = soon ? bi("ПОСАДКА", "BOARDING") : open ? bi("ОТКРЫТ", "OPEN") : bi("СКОРО", "SOON");
        var budget = UI.fareLabel(ev);
        return '<button type="button" class="pf-row" data-pf-calc="' + esc(ev.id) + '" style="--ri:' + i + '">' +
          '<span class="pf-flight">' + flapCells(flNum, 5) + '</span>' +
          '<span class="pf-route">' + flapCells("LED", 3, "dim") + '<em aria-hidden="true">→</em>' + flapCells(iata, 3, "hi") + '</span>' +
          '<span class="pf-dest">' + UI.flag(city.flag) + '<span><b>' + esc(UI.L(city.name)) + '</b><small>' + esc(UI.L(ev.title)) + '</small></span></span>' +
          '<span class="pf-date">' + esc(UI.evDatesText(ev)) + '</span>' +
          '<span class="pf-price">' + esc(budget) + '</span>' +
          '<span class="pf-stat ' + stCls + '"><i></i>' + esc(stTxt) + '</span>' +
        '</button>';
      }).join("");
      var pager = document.getElementById("pf-pager");
      if (pager) pager.textContent = (boardPage + 1) + " / " + totalPages + " · " + trips.length + " " + bi("рейсов", "flights");
      if (animate) {
        scrambleFlaps(rowsHost);
        for (var k = 0; k < 5; k++) setTimeout(Sfx.flap, k * 55);
      }
    }

    drawRows(false);
    Sfx.sync();
    updatePulkovoClock();
    clearInterval(clockInterval);
    clockInterval = setInterval(updatePulkovoClock, 30000);

    var flipBtn = document.getElementById("pf-flip");
    if (flipBtn) {
      flipBtn.onclick = function () {
        boardPage = (boardPage + 1) % totalPages;
        drawRows(true);
        unlockStamp("pulkovo");
      };
    }
    var sfxBtn = document.getElementById("pf-sfx");
    if (sfxBtn) {
      sfxBtn.onclick = function () { Sfx.toggle(); };
    }
    rowsHost.onclick = function (e) {
      var row = e.target.closest("[data-pf-calc]");
      if (!row) return;
      Sfx.flap();
      unlockStamp("pulkovo");
      UI.openCalc(row.dataset.pfCalc);
    };
  }

  /* ---------- 5. Draggable Polaroid Scrapbook Desk ---------- */
  function initPolaroidDesk() {
    var desk = document.getElementById("gallery");
    if (!desk || !desk.classList.contains("pol-desk")) return;
    var cards = [].slice.call(desk.querySelectorAll(".pol-card"));
    var zTop = 10;

    // Desktop drag support (mobile stays cleanly scrollable!)
    var canDrag = window.matchMedia("(min-width: 761px)").matches;
    if (canDrag) {
      var active = null;
      desk.addEventListener("pointerdown", function (e) {
        var card = e.target.closest(".pol-card");
        if (!card || e.button !== 0) return;
        card.setPointerCapture(e.pointerId);
        zTop++;
        card.style.zIndex = String(zTop);
        var ox = parseFloat(card.dataset.tx || "0");
        var oy = parseFloat(card.dataset.ty || "0");
        active = { card: card, sx: e.clientX, sy: e.clientY, ox: ox, oy: oy, moved: false };
      });
      desk.addEventListener("pointermove", function (e) {
        if (!active) return;
        var dx = e.clientX - active.sx, dy = e.clientY - active.sy;
        if (Math.abs(dx) + Math.abs(dy) >= 6) {
          active.moved = true;
          active.card.classList.add("is-dragging");
        }
        if (!active.moved) return;
        var tx = Math.max(-140, Math.min(140, active.ox + dx));
        var ty = Math.max(-80, Math.min(80, active.oy + dy));
        active.card.dataset.tx = String(Math.round(tx));
        active.card.dataset.ty = String(Math.round(ty));
        active.card.style.setProperty("--tx", Math.round(tx) + "px");
        active.card.style.setProperty("--ty", Math.round(ty) + "px");
      });
      function finishDrag() {
        if (!active) return;
        active.card.classList.remove("is-dragging");
        if (active.moved) {
          var ph = active.card.querySelector(".ph");
          if (ph) {
            ph.dataset.dragged = "1";
            setTimeout(function () { delete ph.dataset.dragged; }, 160);
          }
          Sfx.pop();
          unlockStamp("polaroid");
        }
        active = null;
      }
      desk.addEventListener("pointerup", finishDrag);
      desk.addEventListener("pointercancel", finishDrag);
    }

    var shuf = document.getElementById("pol-shuffle");
    if (shuf) {
      shuf.onclick = function () {
        cards.forEach(function (c) {
          var tx = Math.round((Math.random() - 0.5) * 44);
          var ty = Math.round((Math.random() - 0.5) * 26);
          var rot = ((Math.random() - 0.5) * 11).toFixed(1);
          c.dataset.tx = String(tx);
          c.dataset.ty = String(ty);
          c.style.setProperty("--tx", tx + "px");
          c.style.setProperty("--ty", ty + "px");
          c.style.setProperty("--rot", rot + "deg");
        });
        Sfx.flap();
        unlockStamp("polaroid");
      };
    }
    var tidy = document.getElementById("pol-tidy");
    if (tidy) {
      tidy.onclick = function () {
        cards.forEach(function (c) {
          c.dataset.tx = "0";
          c.dataset.ty = "0";
          c.style.setProperty("--tx", "0px");
          c.style.setProperty("--ty", "0px");
          c.style.setProperty("--rot", "0deg");
          c.style.zIndex = "";
        });
        Sfx.pop();
      };
    }
  }

  /* ---------- 6. Shared Bridge & Lifecycle hooks ---------- */
  function onNerpaHatched(initialPrompt) {
    nerpaHatched = true;
    try { sessionStorage.setItem("lg-nerpa-hatched", "1"); } catch (err) {}
    nerpaMin = false;
    renderNerpa();
    Sfx.pop();
    var mascot = document.querySelector(".np-mascot-btn");
    if (mascot) {
      mascot.classList.add("np-land");
      setTimeout(function () { mascot.classList.remove("np-land"); }, 600);
      burstSparkles(mascot);
    }
    if (initialPrompt) {
      setTimeout(function () { askNerpa(initialPrompt); }, 180);
    }
  }
    // Also ensure openAssistant always resets stuck busy flag if called from 3D suitcase
    function openAssistant(prompt) {
      nerpaHatched = true;
      try { sessionStorage.setItem("lg-nerpa-hatched", "1"); } catch (err) {}
      nerpaOpen = true;
      nerpaMin = false;
      nerpaTab = "chat";
      renderNerpa();
      if (prompt) { nerpaBusy = false; askNerpa(prompt); }
    }
  function shufflePolaroids() {
    var b = document.getElementById("pol-shuffle");
    if (b) b.click();
  }

  window.ESTIEM_PLAY = {
    Sfx: Sfx,
    unlockStamp: unlockStamp,
    burstSparkles: burstSparkles,
    isNerpaHatched: function () { return nerpaHatched; },
    onNerpaHatched: onNerpaHatched,
    openAssistant: openAssistant,
    shufflePolaroids: shufflePolaroids,
    getStampDefs: function () { return STAMP_DEFS; },
    getStampStore: function () { return Object.assign({}, stampStore); },
    setStampStore: function (s) { stampStore = Object.assign({}, s || {}); saveStamps(); renderNerpa(); },
    getCheckStore: function () { return JSON.parse(JSON.stringify(nerpaCheckStore)); },
    setCheckStore: function (c) { nerpaCheckStore = Object.assign({}, c || {}); saveCheckStore(); },
    getSfx: function () { return Sfx.isOn(); },
    setSfx: function (on) { if (Sfx.isOn() !== !!on) Sfx.toggle(); }
  };

  function bootPage() {
    var page = UI.getRoute().page;
    if (page === "home") {
      if (window.ESTIEM_SUITCASE3D && window.ESTIEM_SUITCASE3D.mount) window.ESTIEM_SUITCASE3D.mount();
      initPulkovoBoard();
      initPolaroidDesk();
    } else {
      if (window.ESTIEM_SUITCASE3D && window.ESTIEM_SUITCASE3D.unmount) window.ESTIEM_SUITCASE3D.unmount();
      if (page === "travel" || page === "guide") {
        unlockStamp("explorer");
      }
    }
    renderNerpa();
  }

  window.addEventListener("estiem:render", bootPage);
  window.addEventListener("estiem:context", function () {
    if (nerpaOpen && nerpaTab === "chat") updateChipsOnly();
  });
  window.addEventListener("estiem:theme", function (e) {
    if (e.detail && e.detail.dark && e.detail.manual) {
      unlockStamp("bridge");
    }
    if (window.ESTIEM_SUITCASE3D && window.ESTIEM_SUITCASE3D.syncTheme) {
      window.ESTIEM_SUITCASE3D.syncTheme(UI.isDark());
    }
    renderNerpa();
  });

  // Initial boot (after app.js ran its initial render)
  bootPage();
})();
