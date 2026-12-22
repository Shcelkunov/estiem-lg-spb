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

  /* ---------- Nerpa Mascot Widget ---------- */
  var nerpaOpen = false;
  var nerpaMin = false;
  try { nerpaMin = localStorage.getItem("lg-nerpa-min") === "1"; } catch (e) {}
  var nerpaSayIdx = 0;
  var nerpaCustomMsg = "";

  function nerpaLines(page) {
    var dark = UI.isDark();
    var bank = {
      home: [
        bi("Потяни тумблер у Дворцового моста внизу — увидишь, как он разводится и заходит кораблик!", "Flip the Palace Bridge lever down at the embankment — watch the bridge open and the riverboat sail through!"),
        bi("Нажми «Открыть чемодан» или кликни по металлическим замкам сбоку — внутри кое-кто прячется!", "Click “Open suitcase” or tap the metallic latches on the side — someone’s hiding inside!"),
        bi("Тащи стикеры прямо по чемодану (двойной клик — снять) или шлёпай новые кнопкой «+»!", "Drag stickers on the suitcase (double-click to peel) or slap fresh ones with “+”!"),
        dark
          ? bi("Белые ночи над Невой! Дворцовый разведён — самое время планировать поездку в Европу.", "White Nights over the Neva! The bridge is open — best time to plan a European trip.")
          : bi("Я нерпа из Финского залива. Погладь меня 3 раза — поставлю чернильный штамп!", "I’m a Neva Bay Nerpa. Pet me 3 times for an ink passport stamp!")
      ],
      travel: [
        bi("Через Стамбул и Белград чаще всего дешевле всего — жми «Рассчитать»!", "Istanbul & Belgrade are usually cheapest — hit “Calculate”!"),
        bi("Включи фильтр «Приём заявок», чтобы увидеть открытые прямо сейчас поездки.", "Toggle “Open now” to see trips accepting applications right now."),
        bi("Не забудь нажать «Сравнить» на 2–3 поездках — покажу честную таблицу цен.", "Compare 2–3 trips side-by-side in the Compare tab!")
      ],
      guide: [
        bi("Полистай 26 настоящих паспортов сети чуть ниже — там почти вся Европа!", "Swipe through all 26 real network passports just below!"),
        bi("Набор в LG Saint Petersburg открывается каждый сентябрь в СПбГЭУ.", "LG Saint Petersburg recruitment opens every September at SPbGEU.")
      ],
      partners: [
        bi("Кейс-чемпионаты, лекции, стажировки — CR-команда отвечает быстро в Telegram!", "Case comps, lectures, internships — our CR team replies fast on Telegram!")
      ],
      committees: [
        bi("CR, HR или Media — у каждого комитета внутри интерактивная папка!", "CR, HR or Media — click any committee to open its interactive folder!")
      ],
      merch: [
        bi("Мерч с нерпой — официально лучший сувенир из Петербурга.", "Nerpa merch is officially the best souvenir from St Petersburg.")
      ],
      schedule: [
        bi("Можно подписаться на календарь встреч в 1 клик — всё синхронизируется само!", "Subscribe to the club calendar in 1 click so you never miss a meetup!")
      ]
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

  function renderNerpa() {
    var page = UI.getRoute().page;
    var host = document.getElementById("nerpa-widget");
    if (page === "wrapped") {
      if (host) host.style.display = "none";
      return;
    }
    if (!host) {
      host = document.createElement("aside");
      host.id = "nerpa-widget";
      host.className = "nerpa-wrap";
      host.setAttribute("aria-label", bi("Компаньон-нерпа и паспорт штампов", "Nerpa companion and stamp passport"));
      document.body.appendChild(host);
    }
    host.style.display = "";
    host.classList.toggle("is-open", nerpaOpen);
    host.classList.toggle("is-min", nerpaMin && !nerpaOpen);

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

    host.innerHTML =
      (nerpaOpen
        ? '<div class="np-drawer">' +
            '<div class="np-dhead">' +
              '<div><small>ESTIEM SPB · PASSPORT</small><strong>' + esc(bi("Паспорт эстимера", "ESTIEMer Passport")) + ' · ' + count + '/' + STAMP_DEFS.length + '</strong></div>' +
              '<button type="button" class="np-close" data-np="close" aria-label="' + esc(bi("Свернуть", "Close")) + '">×</button>' +
            '</div>' +
            '<div class="np-bubble">' + esc(speech) + '</div>' +
            '<div class="np-actions">' +
              '<button type="button" class="np-pet" data-np="pet">♡ ' + esc(bi("Погладить нерпу", "Pet the Nerpa")) + (petCount ? " (" + petCount + ")" : "") + '</button>' +
              '<button type="button" class="np-next" data-np="next">' + esc(bi("Ещё факт", "Another tip")) + ' →</button>' +
            '</div>' +
            '<div class="np-grid">' + stampsHtml + '</div>' +
            (count === STAMP_DEFS.length ? '<div class="np-win">🎉 ' + esc(bi("Все 6 штампов собраны! Ты настоящий эстимер!", "All 6 stamps collected! True ESTIEMer!")) + '</div>' : "") +
          '</div>'
        : "") +
      '<div class="np-fab-row">' +
        (!nerpaOpen && !nerpaMin ? '<button type="button" class="np-hide" data-np="min" title="' + esc(bi("Свернуть нерпу", "Minimize")) + '">×</button>' : "") +
        '<button type="button" class="np-fab" data-np="toggle" aria-expanded="' + nerpaOpen + '" title="' + esc(bi("Нерпа и паспорт штампов", "Nerpa & stamp passport")) + '">' +
          '<img src="img/brand/seal.png" alt="ESTIEM Nerpa" draggable="false">' +
          '<span class="np-cnt">' + count + '/' + STAMP_DEFS.length + '</span>' +
        '</button>' +
      '</div>';
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-np]");
    if (!btn) return;
    var act = btn.dataset.np;
    if (act === "toggle") {
      nerpaOpen = !nerpaOpen;
      nerpaMin = false;
      try { localStorage.setItem("lg-nerpa-min", "0"); } catch (err) {}
      if (nerpaOpen) { nerpaCustomMsg = ""; Sfx.pop(); }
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

  /* ---------- 3. Interactive 3D Sticker Suitcase (Hero) ---------- */
  var DEFAULT_STICKERS = [
    { kind: "img",   src: "img/logo.png",                label: "LG SPb",      x: 11, y: 18, rot: -8 },
    { kind: "badge", text: "LED ✈ EU",    sub: "PULKOVO", bg: "#cdf47c", fg: "#10291f", x: 54, y: 14, rot: 6 },
    { kind: "img",   src: "img/brand/seal.png",          label: "Nerpa",       x: 68, y: 42, rot: 9 },
    { kind: "img",   src: "img/stickers/ig-porto.webp",  label: "LG Porto",    x: 14, y: 54, rot: -11 },
    { kind: "badge", text: "FOUR SEAS",   sub: "REGION",  bg: "#fffef7", fg: "#145c42", x: 37, y: 46, rot: -4 },
    { kind: "img",   src: "img/stickers/ig-munich.webp", label: "LG Munich",   x: 44, y: 69, rot: 7 }
  ];

  var EXTRA_STICKERS = [
    { kind: "img",   src: "img/stickers/ig-barcelona.webp", label: "LG Barcelona" },
    { kind: "img",   src: "img/stickers/4.webp",            label: "LG Belgrade" },
    { kind: "img",   src: "img/stickers/2.webp",            label: "LG Istanbul" },
    { kind: "img",   src: "img/stickers/ig-tallinn.webp",   label: "LG Tallinn" },
    { kind: "img",   src: "img/stickers/ig-tampere.webp",   label: "LG Tampere" },
    { kind: "img",   src: "img/stickers/ig-zurich.webp",    label: "LG Zurich" },
    { kind: "img",   src: "img/stickers/ig-lisbon.webp",    label: "LG Lisbon" },
    { kind: "img",   src: "img/stickers/ig-zagreb.webp",    label: "LG Zagreb" },
    { kind: "img",   src: "img/stickers/ig-warsaw.webp",    label: "LG Warsaw" },
    { kind: "img",   src: "img/stickers/ig-lulea.webp",     label: "LG Luleå" },
    { kind: "img",   src: "img/stickers/ig-seville.webp",   label: "LG Seville" },
    { kind: "img",   src: "img/stickers/ig-brussels.webp",  label: "LG Brussels" },
    { kind: "badge", text: "СПбГЭУ",       sub: "EST. 1990",   bg: "#ffc051", fg: "#10291f" },
    { kind: "badge", text: "EUROPE 3D",    sub: "CULTURE",     bg: "#c2efd9", fg: "#10291f" },
    { kind: "badge", text: "WHITE NIGHTS", sub: "59°57′N",     bg: "#163f6b", fg: "#eef7f2" },
    { kind: "badge", text: "TIMES",        sub: "CASE COMP",   bg: "#ff835c", fg: "#fffef7" }
  ];

  var suitcaseItems = null;
  var topZ = 20;

  function loadSuitcase() {
    if (suitcaseItems) return suitcaseItems;
    try {
      var raw = JSON.parse(localStorage.getItem("lg-suitcase-v1") || "null");
      if (Array.isArray(raw) && raw.length >= 3 && raw.length <= 24) {
        suitcaseItems = raw;
        return suitcaseItems;
      }
    } catch (e) {}
    suitcaseItems = DEFAULT_STICKERS.map(function (s) { return Object.assign({}, s); });
    return suitcaseItems;
  }
  function saveSuitcase() {
    try { localStorage.setItem("lg-suitcase-v1", JSON.stringify(suitcaseItems)); } catch (e) {}
  }

  function makeStickerEl(item, idx, isNew) {
    var el = document.createElement("div");
    el.className = "sc-st " + (item.kind === "badge" ? "sc-st-badge" : "sc-st-img") + (isNew ? " sc-slap" : "");
    el.dataset.sidx = String(idx);
    el.style.left = item.x + "%";
    el.style.top = item.y + "%";
    el.style.setProperty("--r", item.rot + "deg");
    el.style.zIndex = String(10 + idx);
    if (item.kind === "badge") {
      el.style.setProperty("--bg", item.bg || "#cdf47c");
      el.style.setProperty("--fg", item.fg || "#10291f");
      el.innerHTML = '<b>' + esc(item.text) + '</b>' + (item.sub ? '<small>' + esc(item.sub) + '</small>' : "");
    } else {
      el.title = item.label || "ESTIEM sticker";
      el.innerHTML = '<img src="' + esc(item.src) + '" alt="' + esc(item.label || "") + '" draggable="false">';
    }
    return el;
  }

  function initSuitcase() {
    var stage = document.getElementById("hero-suitcase");
    var canvas = document.getElementById("suitcase-canvas");
    var body3d = document.getElementById("sc-3d");
    if (!stage || !canvas) return;
    var items = loadSuitcase();
    var cnt = document.getElementById("sc-count");
    var openBtn = document.getElementById("sc-open-btn");
    var isOpen = false;

    function updateCount() {
      if (cnt) cnt.textContent = items.length + " " + bi("стикеров", "stickers");
    }
    function setOpen(next) {
      isOpen = !!next;
      stage.classList.toggle("is-open", isOpen);
      if (body3d && isOpen) body3d.style.transform = "";
      if (openBtn) {
        openBtn.textContent = isOpen
          ? "🔒 " + bi("Закрыть чемодан", "Close suitcase")
          : "🔓 " + bi("Открыть чемодан", "Open suitcase");
        openBtn.setAttribute("aria-expanded", String(isOpen));
      }
      Sfx.flap();
      if (isOpen) unlockStamp("suitcase");
    }
    function paint(lastNew) {
      canvas.innerHTML = "";
      items.forEach(function (it, i) {
        canvas.appendChild(makeStickerEl(it, i, lastNew && i === items.length - 1));
      });
      updateCount();
    }
    paint(false);

    // Subtle live 3D 3/4 hover response on desktop (pauses while dragging or open)
    var draggingNow = false;
    if (body3d && !reduced() && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var tiltRaf = 0, tx = 0, ty = 0;
      function applyTilt() {
        tiltRaf = 0;
        if (isOpen || draggingNow) return;
        var ry = (16 + tx * 11).toFixed(2);
        var rx = (3 - ty * 8).toFixed(2);
        body3d.style.transform = "translateZ(48px) rotateY(" + ry + "deg) rotateX(" + rx + "deg)";
      }
      stage.addEventListener("pointermove", function (e) {
        if (isOpen || draggingNow) return;
        var r = stage.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
      });
      stage.addEventListener("pointerleave", function () {
        if (tiltRaf) { cancelAnimationFrame(tiltRaf); tiltRaf = 0; }
        body3d.style.transform = "";
      });
    }

    // Open / Close via button or metallic side latches
    stage.querySelectorAll("[data-sc-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(!isOpen);
      });
    });

    // Secret stowaway Nerpa inside the open suitcase!
    var secretNerpa = document.getElementById("sc-secret-nerpa");
    if (secretNerpa) {
      secretNerpa.addEventListener("click", function (e) {
        e.stopPropagation();
        petCount++;
        try { localStorage.setItem("lg-nerpa-pets", String(petCount)); } catch (err) {}
        Sfx.pop();
        burstSparkles(secretNerpa);
        nerpaCustomMsg = bi("Тсс! Я еду зайцем в чемодане на ближайший ивент в Европу 🦭✈", "Shhh! I’m stowing away in the suitcase for the next European trip 🦭✈");
        nerpaOpen = true;
        if (petCount >= 3) unlockStamp("nerpa");
        renderNerpa();
      });
    }
    stage.querySelectorAll("[data-go-href]").forEach(function (btn) {
      btn.addEventListener("click", function () { location.hash = btn.dataset.goHref; });
    });

    // Drag stickers inside the front shell + double-click to remove
    var drag = null;
    canvas.addEventListener("dblclick", function (e) {
      var st = e.target.closest(".sc-st");
      if (!st || items.length <= 2) return;
      var idx = +st.dataset.sidx;
      items.splice(idx, 1);
      saveSuitcase();
      paint(false);
      Sfx.pop();
    });
    canvas.addEventListener("pointerdown", function (e) {
      if (isOpen) return;
      var st = e.target.closest(".sc-st");
      if (!st) return;
      e.preventDefault();
      e.stopPropagation();
      st.setPointerCapture(e.pointerId);
      draggingNow = true;
      var rect = canvas.getBoundingClientRect();
      var idx = +st.dataset.sidx;
      topZ++;
      st.style.zIndex = String(topZ);
      st.classList.add("dragging");
      drag = {
        el: st, idx: idx, rect: rect,
        startX: e.clientX, startY: e.clientY,
        origX: items[idx].x, origY: items[idx].y,
        moved: false
      };
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      var nx = Math.max(6, Math.min(76, drag.origX + (dx / drag.rect.width) * 100));
      var ny = Math.max(12, Math.min(76, drag.origY + (dy / drag.rect.height) * 100));
      items[drag.idx].x = Math.round(nx * 10) / 10;
      items[drag.idx].y = Math.round(ny * 10) / 10;
      drag.el.style.left = items[drag.idx].x + "%";
      drag.el.style.top = items[drag.idx].y + "%";
    });
    function endDrag() {
      if (!drag) return;
      drag.el.classList.remove("dragging");
      draggingNow = false;
      if (drag.moved) {
        saveSuitcase();
        Sfx.pop();
        unlockStamp("suitcase");
      }
      drag = null;
    }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    var addBtn = document.getElementById("sc-add-btn");
    if (addBtn) {
      addBtn.onclick = function () {
        if (isOpen) setOpen(false);
        var used = {};
        items.forEach(function (it) { used[it.src || it.text] = 1; });
        var pool = EXTRA_STICKERS.filter(function (c) { return !used[c.src || c.text]; });
        if (!pool.length) pool = EXTRA_STICKERS;
        var pick = pool[Math.floor(Math.random() * pool.length)];
        if (items.length >= 16) items.splice(2, 1);
        var next = Object.assign({}, pick, {
          x: Math.round(10 + Math.random() * 62),
          y: Math.round(16 + Math.random() * 58),
          rot: Math.round((Math.random() - 0.5) * 24)
        });
        items.push(next);
        saveSuitcase();
        paint(true);
        Sfx.pop();
        unlockStamp("suitcase");
      };
    }
    var rstBtn = document.getElementById("sc-rst-btn");
    if (rstBtn) {
      rstBtn.onclick = function () {
        if (isOpen) setOpen(false);
        suitcaseItems = DEFAULT_STICKERS.map(function (s) { return Object.assign({}, s); });
        items = suitcaseItems;
        saveSuitcase();
        paint(false);
        Sfx.flap();
      };
    }
  }

  /* ---------- 4. Pulkovo LED Mechanical Split-Flap Departure Board ---------- */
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

  /* ---------- 6. Lifecycle hooks ---------- */
  function bootPage() {
    var page = UI.getRoute().page;
    if (page === "home") {
      initSuitcase();
      initPulkovoBoard();
      initPolaroidDesk();
    } else if (page === "travel" || page === "guide") {
      unlockStamp("explorer");
    }
    renderNerpa();
  }

  window.addEventListener("estiem:render", bootPage);
  window.addEventListener("estiem:theme", function (e) {
    if (e.detail && e.detail.dark && e.detail.manual) {
      unlockStamp("bridge");
    }
    renderNerpa();
  });

  // Initial boot (after app.js ran its initial render)
  bootPage();
})();
