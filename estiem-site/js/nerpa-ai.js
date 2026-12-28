/* =====================================================================
   ESTIEM LG Saint Petersburg — Nerpa AI Copilot (nerpa-ai.js)
   Full-autopilot UI agent with grounded local NLU engine + optional
   Netlify LLM backend (/.netlify/functions/assistant).
   Supports:
     1. Smart travel filtering, auto-compare, favorites, calc/info/visa
     2. Page-aware context chips & pronoun resolution ("here"/"this")
     3. 2-step in-chat English motivation letter wizard
     4. Map country highlight, committees navigation, theme/bridge toggle
     5. Interactive trip prep checklist + .ics reminder export
   ===================================================================== */
(function () {
  "use strict";

  var UI = window.ESTIEM_UI;

  function bi(ru, en) { return UI ? UI.bi(ru, en) : ru; }
  function L(x) { return UI ? UI.L(x) : (typeof x === "string" ? x : ""); }

  /* ---------- Parsing Helpers ---------- */
  function parseBudget(text) {
    var m = text.match(/(\d[\d\s]{0,6})\s*(к|k|тыс|т\.?\s?р|₽|руб|rub)/i);
    if (!m) {
      var m2 = text.match(/до\s+(\d[\d\s]{3,6})/i) || text.match(/under\s+(\d[\d\s]{3,6})/i);
      if (m2) return parseInt(m2[1].replace(/\s+/g, ""), 10);
      return 0;
    }
    var n = parseInt(m[1].replace(/\s+/g, ""), 10);
    if (/^(к|k|тыс|т\.?\s?р)/i.test(m[2]) && n < 1000) n *= 1000;
    return n;
  }

  function parseSeason(low) {
    if (/зим|winter/.test(low)) return { key: "winter", ru: "зима", en: "winter" };
    if (/весн|spring/.test(low)) return { key: "spring", ru: "весна", en: "spring" };
    if (/лет[оае]|летом|summer/.test(low)) return { key: "summer", ru: "лето", en: "summer" };
    if (/осен|autumn|fall/.test(low)) return { key: "autumn", ru: "осень", en: "autumn" };
    var months = [
      ["01", /январ|january|\bjan\b/, "январь", "January"],
      ["02", /феврал|february|\bfeb\b/, "февраль", "February"],
      ["03", /март|march|\bmar\b/, "март", "March"],
      ["04", /апрел|april|\bapr\b/, "апрель", "April"],
      ["05", /\bма[йяе]\b|\bmay\b/, "май", "May"],
      ["06", /июн|june|\bjun\b/, "июнь", "June"],
      ["07", /июл|july|\bjul\b/, "июль", "July"],
      ["08", /август|august|\baug\b/, "август", "August"],
      ["09", /сентябр|september|\bsep\b/, "сентябрь", "September"],
      ["10", /октябр|october|\boct\b/, "октябрь", "October"],
      ["11", /ноябр|november|\bnov\b/, "ноябрь", "November"],
      ["12", /декабр|december|\bdec\b/, "декабрь", "December"]
    ];
    for (var i = 0; i < months.length; i++) {
      if (months[i][1].test(low)) return { key: months[i][0], ru: months[i][2], en: months[i][3] };
    }
    return null;
  }

  function parseTag(low) {
    if (/открыт|с открытой|приём открыт|open now|accepting/.test(low)) return "open";
    if (/онлайн|online/.test(low)) return "online";
    if (/академ|academic/.test(low)) return "academic";
    if (/обмен|exchange/.test(low)) return "exchange";
    if (/культур|cultural/.test(low)) return "cultural";
    if (/централь|central|forum|форум/.test(low)) return "central";
    if (/регионал|regional/.test(low)) return "regional";
    if (/alumni|выпускник/.test(low)) return "alumni";
    if (/personal|личност/.test(low)) return "personal";
    return "";
  }

  var COUNTRY_ALIASES = [
    ["de", /герман|немец|berlin|munich|germany|deutsch|берлин|мюнхен|гааг?е?н|гамбург|дрезден/],
    ["tr", /турц|türkiye|turkey|istanbul|ankara|izmir|стамбул|анкар|измир/],
    ["it", /итал|italy|milan|rome|turin|милан|рим|турин|болон/],
    ["es", /испан|spain|madrid|barcelon|sevill|cartagen|мадрид|барселон|севил|картахен/],
    ["pt", /португал|portugal|porto|lisbon|порту|лиссабон|коимбр/],
    ["rs", /серб|serbia|belgrade|novi sad|белград|нови-сад/],
    ["ru", /росс|питер|петербург|спб|москв|russia|moscow|saint petersburg|st petersburg/],
    ["fr", /франц|france|paris|lyon|grenobl|париж|лион|гренобл/],
    ["at", /австр|austria|vienna|graz|вен[аеу]|грац/],
    ["pl", /польш|poland|warsaw|krakow|gdansk|варшав|краков|гданьск/],
    ["gr", /грец|greece|athens|piraeus|xanthi|афин|пирей|ксанти/],
    ["se", /швец|sweden|stockholm|gothenburg|linkop|стокгольм|гётеборг/],
    ["fi", /финл|finland|helsinki|tampere|хельсинк|тампере/],
    ["nl", /нидерл|голланд|netherlands|eindhoven|twente|эйдховен|эйндховен/],
    ["be", /бельг|belgium|brussels|liege|брюссел|льеж/],
    ["ch", /швейцар|switzerland|zurich|lausann|цюрих|лозан/],
    ["ro", /румын|romania|bucharest|iasi|бухарест|яссы/],
    ["bg", /болгар|bulgaria|sofia|софи[яи]/],
    ["az", /азерб|azerbaijan|baku|баку/],
    ["hu", /венгр|hungary|budapest|будапешт/],
    ["no", /норвег|norway|trondheim|oslo|тронхейм|осло/],
    ["mk", /македон|macedonia|skopje|скопь/],
    ["hr", /хорват|croatia|zagreb|загреб/],
    ["ba", /босни|bosnia|sarajevo|сараев/],
    ["ee", /эстон|estonia|tallinn|таллин/],
    ["cy", /кипр|cyprus|famagusta|фамагуст/]
  ];

  function getCountryMap() {
    var S = UI ? UI.getSite() : null;
    var byCode = {};
    if (S && Array.isArray(S.network)) {
      S.network.forEach(function (n) {
        byCode[String(n.c).toLowerCase()] = { code: String(n.c).toLowerCase(), ru: n.ru, en: n.en };
      });
    }
    return byCode;
  }

  function matchCountry(low) {
    var cmap = getCountryMap();
    for (var i = 0; i < COUNTRY_ALIASES.length; i++) {
      if (COUNTRY_ALIASES[i][1].test(low)) {
        var code = COUNTRY_ALIASES[i][0];
        var info = cmap[code];
        return info || { code: code, ru: code.toUpperCase(), en: code.toUpperCase() };
      }
    }
    var keys = Object.keys(cmap);
    for (var j = 0; j < keys.length; j++) {
      var item = cmap[keys[j]];
      var ru = (item.ru || "").toLowerCase();
      var en = (item.en || "").toLowerCase();
      if ((ru.length >= 4 && low.indexOf(ru.slice(0, 5)) >= 0) || (en.length >= 4 && low.indexOf(en.slice(0, 5)) >= 0)) {
        return item;
      }
    }
    return null;
  }

  function collectGuideFacts() {
    var S = UI ? UI.getSite() : null;
    if (!S || !S.guide) return [];
    var G = S.guide, facts = [];
    if (Array.isArray(G.history)) {
      facts.push({ tag: "history история основан 1990 1993 spb", title: "История ESTIEM", text: G.history.map(function (h) { return h.y + ": " + L(h.t); }).join(" ") });
    }
    if (Array.isArray(G.structure)) {
      G.structure.forEach(function (st) { facts.push({ tag: "структура structure council board region four seas", title: L(st.h), text: L(st.t) }); });
    }
    if (Array.isArray(G.board)) {
      facts.push({ tag: "борд board president lr vp правление", title: "Local Board", text: G.board.map(function (b) { return b.h + " — " + L(b.t); }).join(" ") });
    }
    if (Array.isArray(G.committees)) {
      facts.push({ tag: "комитет committee hr media cr вступить", title: "Комитеты LG SPb", text: G.committees.map(function (c) { return c.h + ": " + L(c.t); }).join(" ") });
    }
    if (Array.isArray(G.projects)) {
      facts.push({ tag: "проект project europe 3d times vision lean activity week exchange", title: "Проекты ESTIEM", text: G.projects.map(function (p) { return L(p.c) + ": " + p.l.join(", "); }).join(" · ") });
    }
    if (Array.isArray(G.fourLG)) {
      facts.push({ tag: "four seas регион группы города турция баку софия бухарест москва", title: "Регион Four Seas", text: G.fourLG.map(function (g) { return g.n + " (" + L(g.city) + ")"; }).join(", ") });
    }
    return facts;
  }

  function scoreText(query, text) {
    var words = (query || "").toLowerCase().match(/[а-яёa-z0-9]{3,}/g) || [];
    var body = (text || "").toLowerCase();
    var s = 0;
    words.forEach(function (w) {
      if (/^(как|где|что|кто|мне|для|или|про|это|сюда|него|этой|этот|открой|покажи|the|how|what|who|and|for|can|this|here|open|show)$/.test(w)) return;
      if (body.indexOf(w.slice(0, 5)) >= 0) s += 2;
    });
    return s;
  }

  function findVisaEntry(countryHit, q, S) {
    if (!S || !S.visa || !S.visa.countries) return null;
    var low = q.toLowerCase();
    var cities = S.cities || {};
    var keys = Object.keys(cities);
    for (var i = 0; i < keys.length; i++) {
      var c = cities[keys[i]];
      var cr = (L(c.country) || "").toLowerCase();
      var cn = (L(c.name) || "").toLowerCase();
      if ((cr.length >= 4 && low.indexOf(cr.slice(0, 5)) >= 0) || (cn.length >= 4 && low.indexOf(cn.slice(0, 5)) >= 0) ||
          (countryHit && c.country && c.country.en && c.country.en.toLowerCase() === (countryHit.en || "").toLowerCase())) {
        var entry = S.visa.countries[c.country.en];
        if (entry) return { city: c, countryEn: c.country.en, visa: entry };
      }
    }
    return null;
  }

  function resolveTargetEvent(low, ctx, trips, S) {
    var pronouns = /сюда|этот|эту|этого|это|его|неё|нее|на него|к нему|этой поездк|this event|this trip|here|that trip/.test(low);
    var openEv = ctx && ctx.openEventId && UI.eventBy ? UI.eventBy(ctx.openEventId) : null;
    if (pronouns && openEv) return openEv;

    var best = null, bestScore = 0;
    (trips || []).forEach(function (e) {
      var c = e.city ? S.cities[e.city] : null;
      var hay = [
        L(e.title), e.title && e.title.en, e.title && e.title.ru,
        c ? (L(c.name) + " " + c.name.en + " " + L(c.country) + " " + c.country.en) : ""
      ].join(" ");
      var sc = scoreText(low, hay);
      if (sc > bestScore) { bestScore = sc; best = e; }
    });
    if (best && bestScore >= 2) return best;
    if (openEv) return openEv;
    var firstOpen = (trips || []).filter(UI.stillOpen)[0];
    return firstOpen || (trips && trips[0]) || null;
  }

  function buildChecklist(ev, S) {
    if (!ev) return null;
    var c = ev.city ? S.cities[ev.city] : null;
    var v = c && S.visa && S.visa.countries && S.visa.countries[c.country.en];
    var est = UI.estimate ? UI.estimate(ev) : null;
    var today = UI.todayISO ? UI.todayISO() : new Date().toISOString().slice(0, 10);
    var start = ev.dates && ev.dates.start ? ev.dates.start : "";
    var end = ev.dates && ev.dates.end ? ev.dates.end : start;
    var deadline = ev.deadline || "";
    var items = [];
    var icsEvents = [];

    if (deadline) {
      items.push({
        id: "apply",
        label: bi("Подать заявку на my.estiem.org", "Submit application on my.estiem.org"),
        due: deadline,
        desc: bi("Дедлайн подачи: " + deadline + ". Пригодится мотивационное письмо!", "Application deadline: " + deadline + ". Prepare a motivation letter!")
      });
      var dlRemind = UI.addDays ? UI.addDays(deadline, -3) : deadline;
      icsEvents.push({
        date: dlRemind >= today ? dlRemind : deadline,
        title: "ESTIEM: " + bi("Дедлайн заявки — ", "Application deadline — ") + L(ev.title),
        desc: ev.link || "https://my.estiem.org/events"
      });
    } else {
      items.push({
        id: "apply",
        label: bi("Проверить открытие регистрации на my.estiem.org", "Check registration on my.estiem.org"),
        desc: bi("Сохрани событие в «Мой ESTIEM», чтобы не пропустить даты.", "Bookmark the event in My ESTIEM so you don't miss it.")
      });
    }

    if (v && (v.type === "schengen" || v.type === "national")) {
      var vDate = start && UI.addDays ? UI.addDays(start, -45) : "";
      items.push({
        id: "visa",
        label: bi("Оформить визу (" + L(c.country) + ") и запросить приглашение", "Apply for visa (" + L(c.country) + ") & request invitation"),
        due: vDate && vDate >= today ? vDate : "",
        desc: bi("Для Шенгена/нацвизы подавайся за 4–8 недель.", "Apply 4–8 weeks ahead for Schengen/national visas.")
      });
      if (vDate && vDate >= today) {
        icsEvents.push({
          date: vDate,
          title: "ESTIEM: " + bi("Подача на визу — ", "Visa appointment — ") + L(c.country),
          desc: L(ev.title)
        });
      }
    } else {
      items.push({
        id: "visa",
        label: bi("Проверить срок действия загранпаспорта (безвизовый въезд)", "Check passport validity (visa-free entry)"),
        desc: c ? bi("В " + L(c.country) + " обычно достаточно загранпаспорта.", "Passport is normally enough for " + L(c.country) + ".") : ""
      });
    }

    if (c && c.iata) {
      items.push({
        id: "flights",
        label: bi("Выбрать билеты LED → " + c.iata + (est ? " (≈ " + UI.rub(est.total) + ")" : ""), "Book flights LED → " + c.iata + (est ? " (≈ " + UI.rub(est.total) + ")" : "")),
        desc: bi("Сравни стыковки через Стамбул, Белград и Калининград.", "Compare Istanbul, Belgrade and Kaliningrad hubs.")
      });
    }

    items.push({
      id: "fee",
      label: bi("Подтвердить участие, оплатить взнос" + (ev.fee != null ? " (" + ev.fee + " €)" : "") + " и оформить страховку", "Confirm spot, pay fee" + (ev.fee != null ? " (€" + ev.fee + ")" : "") + " & get insurance")
    });

    items.push({
      id: "pack",
      label: bi("Собрать вещи, стикеры с нерпой и мерч LG SPb", "Pack essentials, Nerpa stickers & LG SPb merch"),
      due: start && UI.addDays ? UI.addDays(start, -2) : ""
    });

    if (start) {
      var pDate = UI.addDays ? UI.addDays(start, -2) : start;
      if (pDate >= today) {
        icsEvents.push({
          date: pDate,
          title: "ESTIEM: " + bi("Сборы в поездку — ", "Pack for trip — ") + L(ev.title),
          desc: c ? "LED → " + (c.iata || "") : ""
        });
      }
      icsEvents.push({
        date: start,
        endDate: end || start,
        title: L(ev.title) + (c ? " · " + L(c.name) : ""),
        desc: ev.link || ""
      });
    }

    return {
      eventId: ev.id,
      title: L(ev.title),
      city: c ? L(c.name) : "",
      dates: UI.evDatesText ? UI.evDatesText(ev) : "",
      items: items,
      icsEvents: icsEvents
    };
  }

  function buildLocalMotivationDraft(ev, S, study, why) {
    var c = ev && ev.city ? S.cities[ev.city] : null;
    var titleEn = ev ? (ev.title && ev.title.en ? ev.title.en : L(ev.title)) : "this ESTIEM event";
    var cityEn = c ? (c.name && c.name.en ? c.name.en : L(c.name)) : "";
    var countryEn = c ? (c.country && c.country.en ? c.country.en : L(c.country)) : "";
    var place = cityEn && countryEn ? cityEn + ", " + countryEn : (cityEn || countryEn || "Europe");
    var dates = ev && ev.dates && ev.dates.start
      ? (ev.dates.end && ev.dates.end !== ev.dates.start ? ev.dates.start + " to " + ev.dates.end : ev.dates.start)
      : "the upcoming session";
    var studyClean = String(study || "an active member of LG Saint Petersburg").trim().replace(/\.+$/, "");
    var whyClean = String(why || "connect with students across Europe and learn from the local programme").trim().replace(/\.+$/, "");

    return "Dear Organising Committee,\n\n" +
      "I am writing to apply for " + titleEn + " in " + place + " (" + dates + "). " +
      "I am " + studyClean + " from LG Saint Petersburg, and I am eager to bring an enthusiastic, collaborative perspective to the group. " +
      "What excites me most about this event is the chance to " + whyClean + ". " +
      "Beyond the sessions, I look forward to exchanging traditions with fellow ESTIEMers, sharing a bit of St Petersburg spirit, and turning new friendships into future cooperation.\n\n" +
      "Thank you for considering my application — I would be thrilled to join you in " + (cityEn || "your city") + "!";
  }

  /* ---------- Context Chips ---------- */
  function getWelcomeChips() {
    return [
      { ru: "Без визы до 80к", en: "Visa-free under ₽80k" },
      { ru: "Сравни топ-2 без визы", en: "Compare top 2 visa-free" },
      { ru: "Напиши мотивационное письмо", en: "Motivation letter" },
      { ru: "Разведи мосты", en: "Raise Palace Bridge" }
    ];
  }

  function getContextChips(ctx) {
    ctx = ctx || {};
    var S = UI ? UI.getSite() : null;
    if (ctx.openEventId && UI && UI.eventBy) {
      var ev = UI.eventBy(ctx.openEventId);
      if (ev) {
        return [
          { ru: "Чек-лист сюда", en: "Checklist for this" },
          { ru: "Мотивационное письмо сюда", en: "Motivation letter" },
          { ru: "Посчитай эту поездку", en: "Calculate this trip" },
          { ru: "В избранное", en: "Save to favourites" }
        ];
      }
    }
    if (ctx.page === "travel") {
      if (ctx.travelFilter) {
        return [
          { ru: "Сбрось фильтры", en: "Clear filters" },
          { ru: "Сравни топ-2 без визы", en: "Compare top 2 visa-free" },
          { ru: "Чек-лист подготовки", en: "Prep checklist" },
          { ru: "Мотивационное письмо", en: "Motivation letter" }
        ];
      }
      return [
        { ru: "Без визы до 80к", en: "Visa-free under ₽80k" },
        { ru: "Сравни топ-2 без визы", en: "Compare top 2 visa-free" },
        { ru: "Чек-лист подготовки", en: "Prep checklist" },
        { ru: "Мотивационное письмо", en: "Motivation letter" }
      ];
    }
    if (ctx.page === "committees") {
      return [
        { ru: "Открой CR", en: "Open CR" },
        { ru: "Открой HR", en: "Open HR" },
        { ru: "Открой Media", en: "Open Media" },
        { ru: "Куда поехать без визы?", en: "Visa-free trips?" }
      ];
    }
    if (ctx.page === "guide") {
      return [
        { ru: "Покажи Германию на карте", en: "Show Germany on map" },
        { ru: "Без визы из Питера", en: "Visa-free from SPb" },
        { ru: "О проектах ESTIEM", en: "About ESTIEM projects" },
        { ru: "Сравни топ-2 без визы", en: "Compare top 2 visa-free" }
      ];
    }
    var bridgeChip = ctx.dark
      ? { ru: "Сведи мосты (светлая тема)", en: "Light mode" }
      : { ru: "Разведи мосты", en: "Raise Palace Bridge" };
    return [
      { ru: "Без визы до 80к и сравни топ-2", en: "Visa-free <₽80k & compare" },
      { ru: "Покажи Германию на карте", en: "Show Germany on map" },
      { ru: "Чек-лист подготовки", en: "Prep checklist" },
      bridgeChip
    ];
  }

  /* ---------- Grounded Local NLU & Action Planner ---------- */
  function localAnswer(question, ctx, wizardState) {
    var S = UI ? UI.getSite() : null;
    if (!S) {
      return { reply: bi("Секундочку, данные ещё грузятся 🦭", "One second, data is still loading 🦭"), eventIds: [], routes: [], actions: [], mode: "local" };
    }

    var q = (question || "").trim();
    var low = q.toLowerCase();
    ctx = ctx || (UI.getContext ? UI.getContext() : {});
    var trips = UI.getUpcomingTrips ? UI.getUpcomingTrips() : [];
    var budgetMax = parseBudget(low);
    var season = parseSeason(low);
    var tag = parseTag(low);
    var countryHit = matchCountry(low);

    // 0. Active 2-step Motivation Letter Wizard
    if (wizardState && wizardState.kind === "motivation") {
      if (/^(отмен|стоп|хватит|cancel|stop|exit)/.test(low)) {
        return {
          reply: bi("Окей, закрыл мастер письма! Чем ещё помочь?", "Okay, cancelled the letter wizard! What else can I help with?"),
          eventIds: [], routes: [], actions: [], wizard: null, mode: "local"
        };
      }
      var wizEv = (UI.eventBy && wizardState.eventId ? UI.eventBy(wizardState.eventId) : null) || trips[0];
      if (wizardState.step === 1) {
        return {
          reply: bi(
            "Класс! Шаг 2/2: что тебя больше всего привлекает в «" + L(wizEv.title) + "»? Выбери вариант или напиши своими словами.",
            "Nice! Step 2/2: what excites you most about “" + L(wizEv.title) + "”? Pick a chip or type your own answer."
          ),
          eventIds: [], routes: [], actions: [],
          wizard: { kind: "motivation", step: 2, eventId: wizEv ? wizEv.id : "", study: q },
          quickReplies: [
            { ru: "learn from European experts & real cases", en: "Learn from experts & cases" },
            { ru: "meet new friends from other LGs & share culture", en: "Meet LGs & share culture" },
            { ru: "grow leadership and teamwork skills", en: "Grow leadership & teamwork" }
          ],
          mode: "local"
        };
      }
      var draftText = buildLocalMotivationDraft(wizEv, S, wizardState.study, q);
      return {
        reply: bi(
          "Готово! Вот черновик мотивационного письма на английском для «" + L(wizEv.title) + "». Проверь детали и скопируй на портал:",
          "Done! Here is your English motivation letter draft for “" + L(wizEv.title) + "”. Review the details and copy it to the portal:"
        ),
        eventIds: [], routes: [], actions: [], wizard: null,
        draft: {
          eventId: wizEv ? wizEv.id : "",
          title: wizEv ? L(wizEv.title) : "ESTIEM",
          text: draftText,
          portalUrl: (wizEv && wizEv.link) || "https://my.estiem.org/events"
        },
        mode: "local"
      };
    }

    // 1. Start Motivation Letter Wizard
    if (/мотивац|мотивашк|motivation letter|cover letter|напиши заявк|черновик письм/.test(low)) {
      var mEv = resolveTargetEvent(low, ctx, trips, S);
      return {
        reply: bi(
          "Соберём крутое мотивационное письмо на английском для «" + (mEv ? L(mEv.title) : "ивента") + "» за 2 шага!\nШаг 1/2: расскажи коротко, где учишься или в каком ты комитете?",
          "Let's draft a crisp English motivation letter for “" + (mEv ? L(mEv.title) : "this event") + "” in 2 steps!\nStep 1/2: briefly, what do you study or which committee are you in?"
        ),
        eventIds: [], routes: [], actions: [],
        wizard: { kind: "motivation", step: 1, eventId: mEv ? mEv.id : "" },
        quickReplies: [
          { ru: "an Industrial Management student in CR", en: "IEM student in CR" },
          { ru: "a member of HR committee at SPbSUE", en: "HR committee member" },
          { ru: "a creative student from Media committee", en: "Media committee student" }
        ],
        mode: "local"
      };
    }

    // 2. Interactive Trip Prep Checklist + .ics reminders
    if (/чек-?лист|план подготовки|подготовиться|чеклист|checklist|prep plan/.test(low)) {
      var clEv = resolveTargetEvent(low, ctx, trips, S);
      var checklist = buildChecklist(clEv, S);
      return {
        reply: bi(
          "Собрал персональный чек-лист подготовки к «" + (clEv ? L(clEv.title) : "поездке") + "»! Отмечай шаги (они сохраняются в браузере) и забирай напоминания в календарь (.ics):",
          "Here is your personal prep checklist for “" + (clEv ? L(clEv.title) : "the trip") + "”! Tick items as you go (saved in browser) and export reminders to your calendar (.ics):"
        ),
        eventIds: [], routes: [], actions: [],
        checklist: checklist,
        mode: "local"
      };
    }

    // 3. Theme / Palace Bridge toggle
    if (/развед|развести мост|т[её]мн|ночн|dark mode|raise .*bridge/.test(low)) {
      return {
        reply: bi("Развожу Дворцовый мост и включаю тёмную тему белых ночей! 🌉", "Raising Palace Bridge and switching to White Nights dark mode! 🌉"),
        eventIds: [], routes: [],
        actions: [{ type: "set_theme", dark: true }],
        mode: "local"
      };
    }
    if (/свед|свести мост|опусти мост|светл|дневн|light mode|lower .*bridge/.test(low)) {
      return {
        reply: bi("Свожу мост и возвращаю светлую тему! ☀️", "Lowering the bridge and switching back to light mode! ☀️"),
        eventIds: [], routes: [],
        actions: [{ type: "set_theme", dark: false }],
        mode: "local"
      };
    }

    // 3b. Open Personal Account / Profile / Telegram Login
    if (/личный кабинет|мой кабинет|кабинет|профиль|войти через telegram|войти в аккаунт|my profile|open profile|sign in with telegram|account/.test(low)) {
      return {
        reply: bi("Открываю твой личный кабинет ESTIEM — там ID-карта, вход через Telegram, визовый радар, чек-листы и копилка писем! 👤", "Opening your ESTIEM personal account — ID card, Telegram Login, visa radar, checklists and draft vault! 👤"),
        eventIds: [], routes: [],
        actions: [{ type: "navigate", hash: "#/profile", label: bi("Кабинет", "Profile") }],
        mode: "local"
      };
    }

    // 4. Clear Travel Filters
    if (/сбрось фильтр|очисти фильтр|покажи все поездк|убери фильтр|clear filter|reset filter|show all trips/.test(low)) {
      return {
        reply: bi("Сбросил фильтры — показываю все актуальные поездки!", "Filters cleared — showing all upcoming trips!"),
        eventIds: [], routes: [],
        actions: [{ type: "clear_filter" }],
        mode: "local"
      };
    }

    // 5. Map Country Highlight
    if (countryHit && /на карт|покажи .* карт|где .* на карт|карт[аеу].*lg|lg в |map/.test(low)) {
      return {
        reply: bi("Открываю карту ESTIEM и выделяю «" + countryHit.ru + "» с логотипами локальных групп! 🗺️", "Opening the ESTIEM map and highlighting " + countryHit.en + " with Local Group logos! 🗺️"),
        eventIds: [], routes: [],
        actions: [{ type: "map_country", countryCode: countryHit.code, countryName: bi(countryHit.ru, countryHit.en) }],
        mode: "local"
      };
    }

    // 6. Specific Committees Navigation
    if (/(^|\s)(cr|corporate relations)(\s|$|[.,!?])/.test(low) && /открой|покажи|перейди|про |open|show|go/.test(low)) {
      return {
        reply: bi("Открываю комитет Corporate Relations (CR) — партнёрства, компании и кейс-чемпионаты! 💼", "Opening Corporate Relations (CR) — partnerships, companies & case comps! 💼"),
        eventIds: [], routes: [],
        actions: [{ type: "navigate", hash: "#/committees/cr", label: "CR" }],
        mode: "local"
      };
    }
    if (/(^|\s)(hr|human resources)(\s|$|[.,!?])/.test(low) && /открой|покажи|перейди|про |open|show|go/.test(low)) {
      return {
        reply: bi("Открываю комитет Human Resources (HR) — люди, встречи и традиции команды! 💚", "Opening Human Resources (HR) — people, meetups & team culture! 💚"),
        eventIds: [], routes: [],
        actions: [{ type: "navigate", hash: "#/committees/hr", label: "HR" }],
        mode: "local"
      };
    }
    if (/(media|медиа)/.test(low) && /открой|покажи|перейди|комитет|open|show|go/.test(low)) {
      return {
        reply: bi("Открываю комитет Media — фото, видео, дизайн и соцсети группы! 📸", "Opening Media committee — photo, video, design & socials! 📸"),
        eventIds: [], routes: [],
        actions: [{ type: "navigate", hash: "#/committees/media", label: "Media" }],
        mode: "local"
      };
    }

    // 7. Add to Favorites
    if (/в избранн|сохрани поездк|добавь в избран|лайкн|bookmark|favorite|favourite/.test(low)) {
      var favEv = resolveTargetEvent(low, ctx, trips, S);
      if (favEv) {
        return {
          reply: bi("Сохранил «" + L(favEv.title) + "» в «Мой ESTIEM»! ♥", "Saved “" + L(favEv.title) + "” to My ESTIEM! ♥"),
          eventIds: [favEv.id], routes: ["#/travel/mine"],
          actions: [{ type: "fav", eventId: favEv.id, on: true, title: L(favEv.title) }],
          mode: "local"
        };
      }
    }

    // 8. Open Route Calculator / Event Details / Visa Modal directly
    if (/посчитай|рассчитай|открой калькул|калькулятор|calculate|route calc|билеты.*ближайш/.test(low)) {
      var calcEv = resolveTargetEvent(low, ctx, trips, S);
      if (calcEv && calcEv.city && S.cityRoutes && S.cityRoutes[calcEv.city]) {
        return {
          reply: bi("Открываю калькулятор маршрута для «" + L(calcEv.title) + "» — свернул чат, чтобы не мешать! ✈️", "Opening the route calculator for “" + L(calcEv.title) + "” — tucked the chat away so you can see clearly! ✈️"),
          eventIds: [], routes: [],
          actions: [{ type: "open_calc", eventId: calcEv.id, title: L(calcEv.title) }],
          mode: "local"
        };
      }
    }
    if (/открой карточк|подробнее про|детали поездк|open details|event details/.test(low)) {
      var infoEv = resolveTargetEvent(low, ctx, trips, S);
      if (infoEv) {
        return {
          reply: bi("Открываю карточку «" + L(infoEv.title) + "»!", "Opening “" + L(infoEv.title) + "” details!"),
          eventIds: [], routes: [],
          actions: [{ type: "open_info", eventId: infoEv.id, title: L(infoEv.title) }],
          mode: "local"
        };
      }
    }

    // 9. Specific country/city visa check (with modal action if an upcoming event matches!)
    var visaHit = findVisaEntry(countryHit, q, S);
    if (visaHit && /виз|шенген|паспорт|нужна ли|пода|visa|schengen|border|въезд/.test(low) && !/сравни|compare|до\s+\d/.test(low)) {
      var vt = {
        free: bi("без визы! Можно лететь только с загранпаспортом.", "visa-free! Just bring your passport."),
        schengen: bi("нужен Шенген. Подавать документы лучше за 4–8 недель.", "requires a Schengen visa — apply 4–8 weeks ahead."),
        national: bi("нужна национальная виза.", "requires a national visa."),
        closed: bi("сейчас туристический въезд ограничен.", "tourist entry is currently restricted.")
      }[visaHit.visa.type] || "";
      var nearEvs = trips.filter(function (e) {
        var c = S.cities[e.city];
        return c && c.country.en === visaHit.countryEn;
      }).slice(0, 2);
      var noteTxt = visaHit.visa.note ? (typeof visaHit.visa.note === "string" ? visaHit.visa.note : L(visaHit.visa.note)) : "";
      var wantVisaModal = /открой|покажи виз|open visa/.test(low) && nearEvs[0];
      return {
        reply: bi("Для поездки в ", "For ") + L(visaHit.city.country) + " — " + vt +
          (noteTxt ? " " + noteTxt : "") +
          (nearEvs.length ? bi(" Вот ближайшие события туда:", " Upcoming events there:") : bi(" Подробный гид по документам в разделе «Гид».", " Full visa details are in the Guide.")),
        eventIds: nearEvs.map(function (e) { return e.id; }),
        routes: ["#/guide", "#/travel"],
        actions: wantVisaModal ? [{ type: "open_visa", eventId: nearEvs[0].id, title: L(visaHit.city.country) }] : [],
        mode: "local"
      };
    }

    // 10. Smart Travel Filter & Auto-Compare
    var wantFree = /без виз|безвиз|visa-free|visa free|загран/.test(low);
    var wantCheap = /дешев|недорог|бюджет|выгод|эконом|cheap|budget/.test(low);
    var wantCompare = /сравни|compare|топ[\s-]?[234]|top[\s-]?[234]|лучш.*сравн/.test(low);
    var isTravelQuery = wantFree || wantCompare || budgetMax > 0 || !!season || !!tag ||
      /куда|поех|поезд|вылет|ивент|путеше|ближайш|дешев|недорог|event|trip|travel|cheap|recommend|покажи|найди|отфильтр|подбер|show|find|filter/.test(low);

    if (isTravelQuery) {
      var filtered = trips.slice().filter(function (e) {
        var c = S.cities[e.city];
        if (!c) return false;
        if (wantFree) {
          var v = S.visa && S.visa.countries && S.visa.countries[c.country.en];
          if (!v || v.type !== "free") return false;
        }
        if (tag === "open" && !(UI.stillOpen && UI.stillOpen(e))) return false;
        if (tag === "online" && !e.online) return false;
        if (tag && tag !== "open" && tag !== "online" && e.tag !== tag) return false;
        if (season) {
          var stDate = e.dates && e.dates.start ? e.dates.start : "";
          if (!stDate || stDate.length < 7) return false;
          var mm = stDate.slice(5, 7);
          var mapS = { winter: ["12", "01", "02"], spring: ["03", "04", "05"], summer: ["06", "07", "08"], autumn: ["09", "10", "11"] };
          if (mapS[season.key]) { if (mapS[season.key].indexOf(mm) < 0) return false; }
          else if (mm !== season.key) return false;
        }
        if (countryHit && !/куда|без виз|сравни/.test(low)) {
          if (c.country.en.toLowerCase() !== countryHit.en.toLowerCase() && L(c.country).toLowerCase() !== countryHit.ru.toLowerCase()) return false;
        }
        return true;
      });

      var scored = filtered.map(function (e) {
        var c = S.cities[e.city];
        var est = UI.estimate ? UI.estimate(e) : null;
        var price = est && Number.isFinite(est.total) ? est.total : 999999;
        var rel = scoreText(low, L(e.title) + " " + L(e.desc) + " " + L(c.name) + " " + L(c.country) + " " + (e.tag || ""));
        var openBonus = UI.stillOpen && UI.stillOpen(e) ? 3 : 0;
        var budgetOk = budgetMax > 0 ? (price <= budgetMax ? 5 : -8) : 0;
        return { e: e, price: price, score: rel + openBonus + budgetOk };
      });

      if (budgetMax > 0) {
        var within = scored.filter(function (x) { return x.price <= budgetMax; });
        if (within.length) scored = within;
      }
      if (wantCheap || budgetMax > 0) scored.sort(function (a, b) { return a.price - b.price || b.score - a.score; });
      else scored.sort(function (a, b) { return b.score - a.score || (a.e.dates.start < b.e.dates.start ? -1 : 1); });

      var pickedCount = /топ[\s-]?3|top[\s-]?3/.test(low) ? 3 : wantCompare ? 2 : 3;
      var picked = scored.slice(0, pickedCount).map(function (x) { return x.e; });

      var labelParts = [];
      if (wantFree) labelParts.push(bi("Без визы", "Visa-free"));
      if (budgetMax > 0) labelParts.push(bi("до " + budgetMax.toLocaleString("ru-RU") + " ₽", "≤ ₽" + budgetMax.toLocaleString("en-US")));
      if (season) labelParts.push(bi(season.ru, season.en));
      if (tag) labelParts.push(tag);
      if (countryHit && !/куда|без виз|сравни/.test(low)) labelParts.push(bi(countryHit.ru, countryHit.en));
      var filterLabel = labelParts.join(" · ") || bi("Подборка Нерпы", "Nerpa picks");

      var actions = [];
      if (wantCompare) {
        var cmpPool = scored.map(function (x) { return x.e; }).filter(function (e) { return !UI.canCompare || UI.canCompare(e); });
        var cmpIds = cmpPool.slice(0, pickedCount).map(function (e) { return e.id; });
        if (cmpIds.length < 2) {
          var extra = trips.filter(function (e) { return (!UI.canCompare || UI.canCompare(e)) && cmpIds.indexOf(e.id) < 0; }).slice(0, 2 - cmpIds.length);
          cmpIds = cmpIds.concat(extra.map(function (e) { return e.id; }));
        }
        if (cmpIds.length) {
          actions.push({ type: "compare", eventIds: cmpIds, goCompare: true, label: bi("Сравнение: " + cmpIds.length + " шт.", "Compare: " + cmpIds.length) });
        }
      } else if (wantFree || budgetMax > 0 || season || tag || (countryHit && !/виз/.test(low))) {
        actions.push({
          type: "filter_travel",
          tag: tag || "all",
          visaFree: wantFree,
          maxRub: budgetMax,
          season: season ? season.key : "",
          query: (countryHit && !/куда|без виз/.test(low)) ? countryHit.en : "",
          label: filterLabel
        });
      }

      if (!picked.length) picked = trips.slice(0, 3);
      var prefix = wantCompare
        ? bi("Собрал лучшие варианты и уже открыл таблицу «Сравнение»! (" + filterLabel + "). Если нужно, нажми «↩ Отменить».", "Picked the best matches and opened Compare for you! (" + filterLabel + "). Tap Undo if you want to go back.")
        : actions.length
          ? bi("Отфильтровал каталог «Путешествия» (" + filterLabel + ")! Вот лучшие варианты — можешь сразу нажать «Маршрут» или откатить фильтр:", "Filtered Travel (" + filterLabel + ")! Here are top matches — open Route or undo anytime:")
          : bi("Вот актуальные ближайшие поездки из Петербурга (LED):", "Here are top upcoming trips from St Petersburg (LED):");

      return {
        reply: prefix,
        eventIds: picked.map(function (e) { return e.id; }),
        routes: wantCompare ? [] : ["#/travel"],
        actions: actions,
        mode: "local"
      };
    }

    // 11. General visa / Schengen
    if (/виз|шенген|загран|visa|schengen/.test(low)) {
      var visaFreeTrips = trips.filter(function (e) {
        var c = S.cities[e.city], v = c && S.visa && S.visa.countries[c.country.en];
        return v && v.type === "free";
      }).slice(0, 3);
      return {
        reply: bi(
          "По визам всё просто: без визы из Петербурга можно лететь в Турцию (Стамбул, Измир, Анкара), Сербию (Белград, Нови-Сад) и Азербайджан. Для Шенгена обычно подаются за 4–8 недель с приглашением от организаторов ESTIEM. Напиши «Без визы» — и я сразу отфильтрую каталог!",
          "Visas are easy: from St Petersburg you can fly visa-free to Türkiye (Istanbul, Izmir, Ankara), Serbia (Belgrade, Novi Sad) and Azerbaijan. For Schengen, apply 4–8 weeks ahead. Say “Visa-free” and I'll filter the catalog for you!"
        ),
        eventIds: visaFreeTrips.map(function (e) { return e.id; }),
        routes: ["#/guide", "#/travel"],
        actions: [],
        mode: "local"
      };
    }

    // 12. Trip organisation / how to go
    if (/организ|как поехать|с чего начать|заявк|билет|organis|organiz|apply|how to go|plan my trip/.test(low)) {
      var firstOpen = trips.filter(UI.stillOpen)[0] || trips[0];
      return {
        reply: bi(
          "План поездки из Петербурга (LED) в 4 шага:\n1. Выбери ивент в «Путешествиях» (могу написать тебе мотивационное письмо прямо здесь!).\n2. Проверь визу: для безвизовых стран нужен только загран, для Шенгена подавайся за 4–8 недель.\n3. Посчитай перелёт в калькуляторе через Стамбул, Белград или Калининград.\n4. После принятия оплати взнос (fee) и собери чек-лист подготовки — просто напиши «Чек-лист»!",
          "Your St Petersburg (LED) trip plan in 4 steps:\n1. Pick an event in Travel (I can draft your motivation letter right here!).\n2. Check visa rules: passport only for visa-free hubs, 4–8 weeks for Schengen.\n3. Estimate flights via Istanbul, Belgrade or Kaliningrad.\n4. Once accepted, pay the fee and run my interactive “Checklist”!"
        ),
        eventIds: firstOpen ? [firstOpen.id] : [],
        routes: ["#/travel", "#/guide"],
        actions: [],
        mode: "local"
      };
    }

    // 13. Committees / Merch / Partners / Pulkovo
    if (/комитет|вступ|попасть|набор|committee|join/.test(low)) {
      var goCom = /открой|покажи|перейди|open|show|go/.test(low);
      return {
        reply: bi(
          "В LG Saint Petersburg работают 3 комитета: HR (люди, встречи, менторство), Media (дизайн, фото/видео, соцсети и мерч) и CR (партнёры, компании и кейс-чемпионаты). Можешь попросить «Открой CR / HR / Media»!",
          "LG Saint Petersburg has 3 committees: HR (people, meetups, mentoring), Media (design, photo/video, socials, merch) and CR (partners, companies, case comps). Ask me to “Open CR / HR / Media”!"
        ),
        eventIds: [],
        routes: goCom ? [] : ["#/committees", "#/guide"],
        actions: goCom ? [{ type: "navigate", hash: "#/committees", label: bi("Комитеты", "Committees") }] : [],
        mode: "local"
      };
    }
    if (/мерч|худи|футболк|шоппер|купить|merch|hoodie|tote/.test(low)) {
      return {
        reply: bi("Фирменные худи, футболки, шопперы и стикеры с нерпой собраны в разделе «Мерч»!", "Our signature hoodies, tees, tote bags and Nerpa stickers live in Merch!"),
        eventIds: [], routes: ["#/merch"], actions: [], mode: "local"
      };
    }
    if (/партн|спонсор|компани|кейс|partner|sponsor|company/.test(low)) {
      return {
        reply: bi("С компаниями работает наш CR-комитет: кейс-чемпионаты, лекции, хакатоны и стажировки для СПбГЭУ. Всё в разделе «Партнёрам».", "Our CR committee runs case competitions, guest lectures, hackathons and internships at SPbSUE. Check Partners!"),
        eventIds: [], routes: ["#/partners"], actions: [], mode: "local"
      };
    }
    if (/пулково|led|лайфхак|совет.*вылет|flight tip|pulkovo/.test(low)) {
      return {
        reply: bi("Лайфхаки Пулково (LED): в сезон мостов выезжай на 39/39Э заранее; бери пустой термос через досмотр — вода бесплатная у гейтов; сравнивай стыковки через Стамбул, Белград и Калининград!", "Pulkovo (LED) tips: take bus 39/39E early during bridge nights; bring an empty tumbler for gate water; compare Istanbul, Belgrade & Kaliningrad hubs!"),
        eventIds: trips[0] ? [trips[0].id] : [], routes: ["#/travel"], actions: [], mode: "local"
      };
    }

    // 14. Projects & General ESTIEM Q&A
    var facts = collectGuideFacts();
    facts.sort(function (a, b) { return scoreText(low, b.tag + " " + b.title + " " + b.text) - scoreText(low, a.tag + " " + a.title + " " + a.text); });
    if (/проект|europe 3d|times|vision|lean|activity week|language|обмен|project/.test(low)) {
      var pf = facts.filter(function (f) { return f.title === "Проекты ESTIEM"; })[0];
      return {
        reply: bi(
          "В ESTIEM десятки международных проектов — культурные (Europe 3D, Activity Week, LG Exchange), академические (Vision, Lean Six Sigma), карьерные (TIMES!) и спортивные. ",
          "ESTIEM runs dozens of international projects — cultural (Europe 3D, Activity Week, LG Exchange), academic (Vision, Lean Six Sigma), career (TIMES!) and sports. "
        ) + (pf ? pf.text : ""),
        eventIds: trips.slice(0, 1).map(function (e) { return e.id; }), routes: ["#/guide", "#/travel"], actions: [], mode: "local"
      };
    }
    if (/estiem|эстием|истори|что такое|four seas|сообщество|council|спбгэу|about|what is/.test(low) || (facts[0] && scoreText(low, facts[0].tag + " " + facts[0].text) >= 2)) {
      var best = facts[0];
      return {
        reply: best
          ? (best.title + ": " + best.text.slice(0, 360) + (best.text.length > 360 ? "…" : ""))
          : bi(
            "ESTIEM — европейская сеть студентов промышленного менеджмента и инженерии, основанная в 1990 году. Наша группа LG Saint Petersburg (СПбГЭУ, регион Four Seas) работает с 1993 года!",
            "ESTIEM is the European network of Industrial Engineering and Management students, founded in 1990. LG Saint Petersburg (SPbSUE, Four Seas region) started in 1993!"
          ),
        eventIds: [], routes: ["#/guide", "#/committees"], actions: [], mode: "local"
      };
    }

    return {
      reply: bi(
        "Я Нерпа-копайлот! Умею сама управлять сайтом (с кнопкой «↩ Отменить»):\n• «Без визы до 80к и сравни топ-2»\n• «Покажи Германию на карте»\n• «Разведи мосты» / «Открой CR»\n• «Напиши мотивационное письмо»\n• «Чек-лист подготовки»",
        "I’m Nerpa Copilot! I can drive the site directly (with 1-click Undo):\n• “Visa-free under ₽80k & compare top 2”\n• “Show Germany on map”\n• “Raise Palace Bridge” / “Open CR”\n• “Write a motivation letter”\n• “Prep checklist”"
      ),
      eventIds: trips.slice(0, 2).map(function (e) { return e.id; }),
      routes: ["#/travel", "#/guide"],
      actions: [],
      mode: "local"
    };
  }

  /* ---------- Hybrid AI Runner ---------- */
  async function ask(question, history, ctx, wizardState) {
    var q = (question || "").trim();
    if (!q) return localAnswer("", ctx, wizardState);

    // Online LLM motivation draft on final wizard step
    if (wizardState && wizardState.kind === "motivation" && wizardState.step === 2 && !/^(отмен|стоп|хватит|cancel|stop|exit)/i.test(q)) {
      if (UI && location.protocol !== "file:") {
        try {
          var S0 = UI.getSite();
          var ev0 = (UI.eventBy && wizardState.eventId ? UI.eventBy(wizardState.eventId) : null) || (UI.getUpcomingTrips()[0]);
          if (ev0) {
            var rm = await fetch("/.netlify/functions/assistant", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                task: "motivation",
                lang: "en",
                data: {
                  event: { title: L(ev0.title), dates: UI.evDatesText(ev0), description: String(L(ev0.desc) || "").slice(0, 500) },
                  answers: { background: wizardState.study, motivation: q.slice(0, 350) }
                }
              }),
              signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined
            });
            if (rm.ok) {
              var dm = await rm.json();
              if (dm && typeof dm.draft === "string" && dm.draft.trim()) {
                return {
                  reply: bi("Готово! Вот черновик мотивационного письма на английском для «" + L(ev0.title) + "»:", "Done! Here is your English motivation letter draft for “" + L(ev0.title) + "”:"),
                  eventIds: [], routes: [], actions: [], wizard: null,
                  draft: { eventId: ev0.id, title: L(ev0.title), text: dm.draft.trim(), portalUrl: ev0.link || "https://my.estiem.org/events" },
                  mode: "ai"
                };
              }
            }
          }
        } catch (e) {}
      }
      return localAnswer(q, ctx, wizardState);
    }

    // Keep wizard step 1 strictly deterministic & instant
    if (wizardState && wizardState.kind === "motivation") {
      return localAnswer(q, ctx, wizardState);
    }

    // Try live Netlify AI assistant endpoint if available
    if (UI && location.protocol !== "file:") {
      try {
        var S = UI.getSite();
        var trips = (UI.getUpcomingTrips ? UI.getUpcomingTrips() : []).slice(0, 14).map(function (e) {
          var c = S.cities[e.city];
          var est = UI.estimate ? UI.estimate(e) : null;
          var v = c && S.visa && S.visa.countries[c.country.en];
          return {
            id: e.id,
            title: L(e.title),
            city: c ? L(c.name) : "",
            country: c ? L(c.country) : "",
            iata: c ? c.iata : "",
            dates: UI.evDatesText(e),
            open: !!(UI.stillOpen && UI.stillOpen(e)),
            visa: v ? v.type : "",
            estRub: est ? est.total : null
          };
        });
        var facts = collectGuideFacts().sort(function (a, b) {
          return scoreText(q, b.tag + " " + b.text) - scoreText(q, a.tag + " " + a.text);
        }).slice(0, 5).map(function (f) { return { title: f.title, text: f.text.slice(0, 500) }; });

        var r = await fetch("/.netlify/functions/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task: "nerpa",
            lang: UI.getLang(),
            data: {
              question: q.slice(0, 500),
              context: ctx || (UI.getContext ? UI.getContext() : {}),
              history: (history || []).slice(-4).map(function (m) { return { role: m.role, text: String(m.text || "").slice(0, 300) }; }),
              trips: trips,
              facts: facts
            }
          }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(14000) : undefined
        });
        if (r.ok) {
          var data = await r.json();
          if (data && typeof data.reply === "string" && data.reply.trim()) {
            return {
              reply: data.reply.trim(),
              eventIds: Array.isArray(data.eventIds) ? data.eventIds : [],
              routes: Array.isArray(data.routes) ? data.routes : [],
              actions: Array.isArray(data.actions) ? data.actions : [],
              mode: "ai"
            };
          }
        }
      } catch (e) {
        // Fall through cleanly to local grounded copilot engine
      }
    }

    return localAnswer(q, ctx, wizardState);
  }

  window.ESTIEM_NERPA_AI = {
    ask: ask,
    getWelcomeChips: getWelcomeChips,
    getContextChips: getContextChips,
    getCountryMap: getCountryMap,
    buildChecklist: buildChecklist
  };
})();
