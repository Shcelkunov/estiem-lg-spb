/* =====================================================================
   ESTIEM LG Saint Petersburg — Nerpa AI Assistant (nerpa-ai.js)
   Helps choose trips (live upcoming events + budgets), organise travel
   from St Petersburg (LED), check visas, and answer questions about
   ESTIEM. Calls /.netlify/functions/assistant (task: 'nerpa') when AI
   is configured, with a rich grounded local NLU planner fallback.
   ===================================================================== */
(function () {
  "use strict";

  var UI = window.ESTIEM_UI;

  function bi(ru, en) { return UI ? UI.bi(ru, en) : ru; }
  function L(x) { return UI ? UI.L(x) : (typeof x === "string" ? x : ""); }

  function parseBudget(text) {
    var m = text.match(/(\d[\d\s]{1,6})\s*(к|k|тыс|т\.р|₽|руб|rub)/i);
    if (!m) {
      var m2 = text.match(/до\s+(\d[\d\s]{3,6})/i) || text.match(/under\s+(\d[\d\s]{3,6})/i);
      if (m2) return parseInt(m2[1].replace(/\s+/g, ""), 10);
      return 0;
    }
    var n = parseInt(m[1].replace(/\s+/g, ""), 10);
    if (/^(к|k|тыс|т\.р)/i.test(m[2]) && n < 1000) n *= 1000;
    return n;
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
      if (/^(как|где|что|кто|мне|для|или|про|это|the|how|what|who|and|for|can)$/.test(w)) return;
      if (body.indexOf(w.slice(0, 5)) >= 0) s += 2;
    });
    return s;
  }

  function matchVisaCountry(q, S) {
    if (!S || !S.visa || !S.visa.countries) return null;
    var low = q.toLowerCase();
    var cities = S.cities || {};
    var keys = Object.keys(cities);
    for (var i = 0; i < keys.length; i++) {
      var c = cities[keys[i]];
      var cr = (L(c.country) || "").toLowerCase();
      var cn = (L(c.name) || "").toLowerCase();
      if ((cr.length >= 4 && low.indexOf(cr.slice(0, 5)) >= 0) || (cn.length >= 4 && low.indexOf(cn.slice(0, 5)) >= 0)) {
        var entry = S.visa.countries[c.country.en];
        if (entry) return { city: c, countryEn: c.country.en, visa: entry };
      }
    }
    return null;
  }

  function localAnswer(question) {
    var S = UI ? UI.getSite() : null;
    if (!S) return { reply: bi("Секундочку, данные ещё грузятся 🦭", "One second, data is still loading 🦭"), eventIds: [], routes: [], mode: "local" };

    var q = (question || "").trim();
    var low = q.toLowerCase();
    var trips = UI.getUpcomingTrips ? UI.getUpcomingTrips() : [];
    var budgetMax = parseBudget(low);

    // 1. Specific country/city visa check
    var visaHit = matchVisaCountry(q, S);
    if (visaHit && /виз|шенген|паспорт|нужна ли|пода|visa|schengen|border|въезд/.test(low)) {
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
      return {
        reply: bi("Для поездки в ", "For ") + L(visaHit.city.country) + " — " + vt +
          (noteTxt ? " " + noteTxt : "") +
          (nearEvs.length ? bi(" Вот ближайшие события туда:", " Upcoming events there:") : bi(" Подробный гид по документам в разделе «Гид».", " Full visa details are in the Guide.")),
        eventIds: nearEvs.map(function (e) { return e.id; }),
        routes: ["#/guide", "#/travel"],
        mode: "local"
      };
    }

    // 2. General visa / Schengen question
    if (/виз|шенген|загран|visa|schengen/.test(low) && !/куда|подобрать|поездк.*бюджет/.test(low)) {
      var visaFreeTrips = trips.filter(function (e) {
        var c = S.cities[e.city], v = c && S.visa && S.visa.countries[c.country.en];
        return v && v.type === "free";
      }).slice(0, 3);
      return {
        reply: bi(
          "По визам всё просто: без визы из Петербурга можно лететь в Турцию (Стамбул, Измир, Анкара), Сербию (Белград, Нови-Сад) и Азербайджан. Для Шенгена обычно подаются за 4–8 недель с приглашением от организаторов ESTIEM. Вот ближайшие безвизовые события:",
          "Visas are easy: from St Petersburg you can fly visa-free to Türkiye (Istanbul, Izmir, Ankara), Serbia (Belgrade, Novi Sad) and Azerbaijan. For Schengen, apply 4–8 weeks ahead with an invitation from the ESTIEM organisers. Here are upcoming visa-free events:"
        ),
        eventIds: visaFreeTrips.map(function (e) { return e.id; }),
        routes: ["#/guide", "#/travel"],
        mode: "local"
      };
    }

    // 3. Trip organisation / application / how to go checklist
    if (/организ|как поехать|с чего начать|заявк|мотивац|билет|чек-лист|подготов|organis|organiz|apply|how to go|checklist|plan my trip/.test(low)) {
      var firstOpen = trips.filter(UI.stillOpen)[0] || trips[0];
      return {
        reply: bi(
          "План поездки из Петербурга (LED) в 4 шага:\n1. Выбери ивент в разделе «Путешествия» и подай заявку на my.estiem.org (в карточке события есть помощник с мотивационным письмом).\n2. Проверь визу: для безвизовых стран нужен только загран, для Шенгена подавайся за 4–8 недель.\n3. Посчитай перелёт в нашем калькуляторе — чаще всего выгоднее через Стамбул, Белград или Калининград.\n4. После принятия оплати взнос (fee), оформи страховку и пакуй худи LG SPb!",
          "Your St Petersburg (LED) trip plan in 4 steps:\n1. Pick an event under Travel and apply on my.estiem.org (each event card includes a motivation letter helper).\n2. Check visa rules: passport only for visa-free hubs, or 4–8 weeks lead time for Schengen.\n3. Estimate flights in our calculator — Istanbul, Belgrade and Kaliningrad hubs are usually cheapest.\n4. Once accepted, pay the fee, get travel insurance and pack your LG SPb hoodie!"
        ),
        eventIds: firstOpen ? [firstOpen.id] : [],
        routes: ["#/travel", "#/guide"],
        mode: "local"
      };
    }

    // 4. Where to travel / recommend trips / budget / nearest / cheapest
    if (/куда|поех|поезд|вылет|ивент|путеше|ближайш|дешев|недорог|бюджет|без виз|event|trip|travel|cheap|budget|next|recommend|summer|winter|spring|autumn|летом|зимой|весной|осенью/.test(low) || budgetMax > 0) {
      var wantFree = /без виз|visa-free|visa free|загран/.test(low);
      var wantCheap = /дешев|недорог|бюджет|выгод|эконом|cheap|budget/.test(low);
      var filtered = trips.slice().filter(function (e) {
        var c = S.cities[e.city];
        if (!c) return false;
        if (wantFree) {
          var v = S.visa && S.visa.countries[c.country.en];
          if (!v || v.type !== "free") return false;
        }
        return true;
      });
      var scored = filtered.map(function (e) {
        var c = S.cities[e.city];
        var est = UI.estimate ? UI.estimate(e) : null;
        var price = est ? est.total : 999999;
        var rel = scoreText(low, L(e.title) + " " + L(e.desc) + " " + L(c.name) + " " + L(c.country) + " " + (e.tag || ""));
        var openBonus = UI.stillOpen && UI.stillOpen(e) ? 3 : 0;
        var budgetOk = budgetMax > 0 ? (price <= budgetMax ? 4 : -4) : 0;
        return { e: e, price: price, score: rel + openBonus + budgetOk };
      });
      if (wantCheap) scored.sort(function (a, b) { return a.price - b.price; });
      else scored.sort(function (a, b) { return b.score - a.score || (a.e.dates.start < b.e.dates.start ? -1 : 1); });

      var picked = scored.slice(0, 3).map(function (x) { return x.e; });
      if (!picked.length) picked = trips.slice(0, 3);
      var prefix = wantFree
        ? bi("Подобрал ближайшие безвизовые поездки из Пулково (LED)! ", "Here are the nearest visa-free trips from Pulkovo (LED)! ")
        : budgetMax > 0
          ? bi("Посмотрел варианты под бюджет ~" + budgetMax.toLocaleString("ru-RU") + " ₽: ", "Here are options around ₽" + budgetMax.toLocaleString("en-US") + ": ")
          : wantCheap
            ? bi("Вот самые бюджетные по оценке варианты из Петербурга: ", "Here are the most budget-friendly options from St Petersburg: ")
            : bi("С удовольствием помогу с выбором! Вот актуальные ближайшие поездки из Петербурга — нажми «Маршрут», чтобы посчитать билеты: ", "Happy to help! Here are top upcoming trips from St Petersburg — tap Route to estimate flights: ");
      return {
        reply: prefix + bi("Если назовёшь бюджет, даты или интересы (спорт, кейсы, культура), подберу точнее ✨", "Tell me your budget, dates or interests (sports, cases, culture) for a tighter match ✨"),
        eventIds: picked.map(function (e) { return e.id; }),
        routes: ["#/travel"],
        mode: "local"
      };
    }

    // 5. Committees / Joining / Merch / Partners / Schedule
    if (/комитет|вступ|попасть|набор|hr|media|cr|committee|join/.test(low)) {
      return {
        reply: bi(
          "В LG Saint Petersburg работают 3 комитета: HR (встречи, менторство, комьюнити, ARS), Media (дизайн, фото/видео, соцсети и мерч) и CR (партнёры, компании, кейс-чемпионаты и бюджет). Основной набор открывается каждый сентябрь в СПбГЭУ — загляни в раздел «Комитеты»!",
          "LG Saint Petersburg has 3 committees: HR (meetups, mentoring, community, ARS), Media (design, photo/video, socials, merch) and CR (partners, companies, case competitions, budget). Main recruitment opens every September at SPbSUE — explore Committees!"
        ),
        eventIds: [],
        routes: ["#/committees", "#/guide"],
        mode: "local"
      };
    }
    if (/мерч|худи|футболк|шоппер|купить|merch|hoodie|tote/.test(low)) {
      return {
        reply: bi("Фирменные худи, футболки, шопперы и стикеры с нерпой собраны в разделе «Мерч»! Отличный сувенир на обмены с другими локальными группами.", "Our signature hoodies, tees, tote bags and Nerpa stickers live in the Merch section — great gifts for Local Group Exchanges!"),
        eventIds: [],
        routes: ["#/merch"],
        mode: "local"
      };
    }
    if (/партн|спонсор|компани|кейс|partner|sponsor|company/.test(low)) {
      return {
        reply: bi("С компаниями работает наш CR-комитет: проводим кейс-чемпионаты, гостевые лекции, хакатоны и стажёрские программы для студентов СПбГЭУ. Все форматы и контакты — в разделе «Партнёрам».", "Our CR committee handles corporate partnerships: case competitions, guest lectures, hackathons and internships at SPbSUE. Check out the Partners page!"),
        eventIds: [],
        routes: ["#/partners"],
        mode: "local"
      };
    }
    if (/пулково|led|лайфхак|совет.*вылет|flight tip|pulkovo/.test(low)) {
      return {
        reply: bi("Пара лайфхаков для вылета из Пулково (LED): приезжай на автобусе 39/39Э заранее в сезон мостов; бери пустой термос через досмотр — у гейтов можно налить воду; и всегда сравнивай стыковки через Стамбул, Белград и Калининград в нашем калькуляторе!", "Quick Pulkovo (LED) tips: take bus 39/39E early during bridge-opening nights; bring an empty tumbler past security for free water at the gate; and compare Istanbul, Belgrade & Kaliningrad routes in our calculator!"),
        eventIds: trips[0] ? [trips[0].id] : [],
        routes: ["#/travel"],
        mode: "local"
      };
    }

    // 6. Projects & General ESTIEM Q&A
    var facts = collectGuideFacts();
    facts.sort(function (a, b) { return scoreText(low, b.tag + " " + b.title + " " + b.text) - scoreText(low, a.tag + " " + a.title + " " + a.text); });
    if (/проект|europe 3d|times|vision|lean|activity week|language|обмен|project/.test(low)) {
      var pf = facts.filter(function (f) { return f.title === "Проекты ESTIEM"; })[0];
      return {
        reply: bi(
          "В ESTIEM десятки международных проектов — культурные (Europe 3D, Activity Week, LG Exchange), академические (Vision, Lean Six Sigma), карьерные (TIMES — крупнейший европейский кейс-чемпионат!) и спортивные. ",
          "ESTIEM runs dozens of international projects across Europe — cultural (Europe 3D, Activity Week, LG Exchange), academic (Vision, Lean Six Sigma), career (TIMES case competition!) and sports. "
        ) + (pf ? pf.text : ""),
        eventIds: trips.slice(0, 1).map(function (e) { return e.id; }),
        routes: ["#/guide", "#/travel"],
        mode: "local"
      };
    }
    if (/estiem|эстием|истори|что такое|four seas|сообщество|council|сбпгэу|спбгэу|about|what is/.test(low) || (facts[0] && scoreText(low, facts[0].tag + " " + facts[0].text) >= 2)) {
      var best = facts[0];
      return {
        reply: best
          ? (best.title + ": " + best.text.slice(0, 360) + (best.text.length > 360 ? "…" : ""))
          : bi(
            "ESTIEM — европейская сеть студентов промышленного менеджмента и инженерии, основанная в 1990 году. Наша локальная группа LG Saint Petersburg (СПбГЭУ, регион Four Seas) была основана в 1993 году: мы ездим на ивенты по Европе, организуем обмены и проекты в Питере!",
            "ESTIEM is the European network of Industrial Engineering and Management students, founded in 1990. LG Saint Petersburg (SPbSUE, Four Seas region) was founded in 1993 — we travel to events across Europe and host exchanges and projects in St Petersburg!"
          ),
        eventIds: [],
        routes: ["#/guide", "#/committees"],
        mode: "local"
      };
    }

    // Friendly default guiding user to capabilities
    return {
      reply: bi(
        "Я Нерпа — твой помощник по ESTIEM SPb! Могу подобрать поездку по бюджету или без визы, рассказать, как организовать вылет из Петербурга (LED), проверить визу или ответить про проекты и комитеты. Попробуй спросить: «Куда поехать без визы?» или «Как подать заявку?»",
        "I’m Nerpa, your ESTIEM SPb assistant! I can recommend trips by budget or visa-free hubs, walk you through organising travel from St Petersburg (LED), check visa rules, or explain ESTIEM projects and committees. Try asking “Where can I travel visa-free?” or “How do I apply?”"
      ),
      eventIds: trips.slice(0, 2).map(function (e) { return e.id; }),
      routes: ["#/travel", "#/guide"],
      mode: "local"
    };
  }

  async function ask(question, history) {
    var q = (question || "").trim();
    if (!q) return localAnswer("");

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
              mode: "ai"
            };
          }
        }
      } catch (e) {
        // Fall through cleanly to local grounded engine
      }
    }

    return localAnswer(q);
  }

  function getWelcomeChips() {
    return [
      { ru: "Куда поехать?", en: "Where can I travel?" },
      { ru: "Без визы", en: "Visa-free trips" },
      { ru: "Организация поездки", en: "How to organise a trip?" },
      { ru: "О проектах ESTIEM", en: "About ESTIEM projects" },
      { ru: "Комитеты", en: "Committees" }
    ];
  }

  window.ESTIEM_NERPA_AI = {
    ask: ask,
    getWelcomeChips: getWelcomeChips
  };
})();
