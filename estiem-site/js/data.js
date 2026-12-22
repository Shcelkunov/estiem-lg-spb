/* =====================================================================
   ДАННЫЕ САЙТА. Всё, что нужно менять, находится в этом файле.
   Фото и видео кладите в папки img/ и video/ (см. README.txt).
   ===================================================================== */
window.SITE = {

  /* --- Соцсети: вставьте ссылки, пока пусто — кнопки серые --- */
  socials: {
    telegram:  "https://t.me/estiemspb",
    instagram: "https://www.instagram.com/estiem.lg.spb",
    tiktok:    "https://www.tiktok.com/@estiem_lg_spb",
    vk:        "https://vk.ru/estiemspb"
  },

  /* Курс для расчёта (евро → рубли). ЦБ РФ на 10.10.2026: 94,97 */
  eurRub: 95,

  /* --- Расписание. Добавляйте строки по образцу.
     start / end: даты "ГГГГ-ММ-ДД" (end не нужен, если событие на один день).
     Необязательные поля: time ("18:00"), place {ru,en}, desc {ru,en}, link "https://..." --- */
  schedule: [
    { start: "2026-02-08", title: { ru: "Неформальная встреча: лыжи", en: "Skiing informal meeting" } },
    { start: "2026-02-20", title: { ru: "День рождения группы", en: "LG Birthday" } },
    { start: "2026-02-27", title: { ru: "Формальная встреча", en: "Formal Meeting" } },
    { start: "2026-03-05", title: { ru: "LR-тренинг", en: "LR Training" } },
    { start: "2026-03-12", title: { ru: "Турецкая неформальная встреча", en: "Turkish informal" } },
    { start: "2026-03-19", title: { ru: "CR-тренинг по партнёрствам", en: "CR training on partnerships" } },
    { start: "2026-03-27", title: { ru: "Формальная встреча", en: "Formal Meeting" } },
    { start: "2026-04-04", title: { ru: "LR-тренинг", en: "LR Training" } },
    { start: "2026-04-17", title: { ru: "Выезд Совета обучающихся", en: "Student Council trip" } },
    { start: "2026-04-22", title: { ru: "BPD-тренинг", en: "BPD Training" } },
    { start: "2026-04-30", title: { ru: "Формальная встреча", en: "Formal Meeting" } },
    { start: "2026-05-12", title: { ru: "Work and Travel", en: "Work and Travel" } },
    { start: "2026-05-15", title: { ru: "Выезд актива", en: "Active members trip" } },
    { start: "2026-05-22", title: { ru: "College", en: "College" } },
    { start: "2026-05-29", title: { ru: "Формальная встреча", en: "Formal Meeting" } },
    { start: "2026-06-06", title: { ru: "General Assembly", en: "General Assembly" } },
    { start: "2026-08-28", title: { ru: "Ярмарка организаций", en: "Organisations fair" } },
    { start: "2026-09-02", title: { ru: "Презентация ESTIEM", en: "ESTIEM presentation" } },
    { start: "2026-09-25", title: { ru: "Формальная встреча", en: "Formal Meeting" } },
    { start: "2026-09-30", title: { ru: "Выбор комитета", en: "Choose your committee" } },
    { start: "2026-10-05", title: { ru: "CR-тренинг", en: "CR Training" } },
    { start: "2026-10-06", title: { ru: "Киновечер", en: "Movie night" } },
    { start: "2026-10-07", title: { ru: "CR-тренинг", en: "CR Training" } },
    { start: "2026-10-08", title: { ru: "English Club", en: "English Club" } },
    { start: "2026-10-10", title: { ru: "Квиз", en: "Quiz" } },
    { start: "2026-10-13", title: { ru: "Творческий вечер", en: "Artistic evening" } },
    { start: "2026-10-16", end: "2026-10-18", title: { ru: "BBQ-вечеринка", en: "BBQ party" } },
    { start: "2026-10-19", title: { ru: "LR-тренинг", en: "LR Training" } },
    { start: "2026-10-23", title: { ru: "Formal meeting", en: "Formal meeting" } },
    { start: "2026-10-30", title: { ru: "Initiation party", en: "Initiation party" } },
    { start: "2026-11-05", title: { ru: "PL-тренинг", en: "PL Training" } },
    { start: "2026-11-06", title: { ru: "TIMES-тренинг", en: "TIMES Training" } },
    { start: "2026-11-08", title: { ru: "TIMES-тренинг", en: "TIMES Training" } },
    { start: "2026-11-09", title: { ru: "TIMES-тренинг", en: "TIMES Training" } },
    { start: "2026-11-12", title: { ru: "TIMES-тренинг", en: "TIMES Training" } },
    { start: "2026-11-13", title: { ru: "PM & ESTIEM event", en: "PM & ESTIEM event" } },
    { start: "2026-11-14", title: { ru: "TIMES", en: "TIMES" } },
    { start: "2026-11-16", title: { ru: "PM & ESTIEM event", en: "PM & ESTIEM event" } },
    { start: "2026-11-18", title: { ru: "Work&Travel-тренинг", en: "Work&Travel Training" } },
    { start: "2026-11-19", title: { ru: "Admin-тренинг", en: "Admin Training" } },
    { start: "2026-11-20", title: { ru: "Formal Meeting", en: "Formal Meeting" } },
    { start: "2026-11-27", title: { ru: "English Club", en: "English Club" } },
    { start: "2026-11-30", title: { ru: "BOARD School", en: "BOARD School" } },
    { start: "2026-12-04", end: "2026-12-06", title: { ru: "Winter College", en: "Winter College" } },
    { start: "2026-12-08", title: { ru: "From Conversation To Reputation", en: "From Conversation To Reputation" } },
    { start: "2026-12-19", title: { ru: "General Assembly", en: "General Assembly" }, popup: { photo: "img/team-flag.jpg", text: { ru: "General Assembly · LG Saint Petersburg", en: "General Assembly · LG Saint Petersburg" }, note: { ru: "Зимнее отчётно-выборное собрание петербургской группы.", en: "The winter reporting and election assembly of LG Saint Petersburg." } } }
  ],

  /* --- Фото на главной. Каждый раз показываются 6 случайных из общего списка.
     Основной список заполняет скрипт estiem-tools/update_media.py (фото из Telegram-канала, файл js/media.js).
     Сюда добавляйте свои, например из Instagram: сохраните фото в img/social/ и добавьте строку:
     { src: "img/social/ig-01.jpg", from: "instagram" }
     (необязательно: cap: { ru: "Подпись", en: "Caption" }) --- */
  gallery: [],

  /* --- Сеть ESTIEM: страны и города локальных групп (для карты внизу главной). [название RU, название EN, широта, долгота] --- */
  lgCount: 78, /* всего локальных групп: пока на карте нет одной из них, добавьте её в network */
  network: [
    { c: "at", ru: "Австрия", en: "Austria", cities: [["Грац", "Graz", 47.07, 15.44], ["Вена", "Vienna", 48.21, 16.37]] },
    { c: "az", ru: "Азербайджан", en: "Azerbaijan", cities: [["Баку", "Baku", 40.41, 49.87]] },
    { c: "be", ru: "Бельгия", en: "Belgium", cities: [["Брюссель", "Brussels", 50.85, 4.35], ["Льеж", "Liège", 50.63, 5.57]] },
    { c: "ba", ru: "Босния и Герцеговина", en: "Bosnia and Herzegovina", cities: [["Сараево", "Sarajevo", 43.86, 18.41]] },
    { c: "bg", ru: "Болгария", en: "Bulgaria", cities: [["София", "Sofia", 42.7, 23.32]] },
    { c: "hr", ru: "Хорватия", en: "Croatia", cities: [["Загреб", "Zagreb", 45.81, 15.98]] },
    { c: "cy", flag: "nc", ru: "Северный Кипр", en: "Northern Cyprus", cities: [["Фамагуста", "Famagusta", 35.12, 33.94]] },
    { c: "ee", ru: "Эстония", en: "Estonia", cities: [["Таллин", "Tallinn", 59.44, 24.75]] },
    { c: "fi", ru: "Финляндия", en: "Finland", cities: [["Хельсинки", "Helsinki", 60.17, 24.94], ["Лаппеэнранта", "Lappeenranta", 61.06, 28.19], ["Оулу", "Oulu", 65.01, 25.47], ["Тампере", "Tampere", 61.5, 23.76], ["Вааса", "Vaasa", 63.1, 21.62]] },
    { c: "fr", ru: "Франция", en: "France", cities: [["Овернь", "Auvergne", 45.78, 3.08], ["Гренобль", "Grenoble", 45.19, 5.72], ["Лион", "Lyon", 45.76, 4.84]] },
    { c: "de", ru: "Германия", en: "Germany", cities: [["Аахен", "Aachen", 50.78, 6.08], ["Берлин", "Berlin", 52.52, 13.4], ["Брауншвейг", "Braunschweig", 52.27, 10.52], ["Бремен", "Bremen", 53.08, 8.8], ["Дармштадт", "Darmstadt", 49.87, 8.65], ["Дортмунд", "Dortmund", 51.51, 7.47], ["Дрезден", "Dresden", 51.05, 13.74], ["Гамбург", "Hamburg", 53.55, 9.99], ["Ильменау", "Ilmenau", 50.69, 10.91], ["Кайзерслаутерн", "Kaiserslautern", 49.44, 7.77], ["Карлсруэ", "Karlsruhe", 49.01, 8.4], ["Мюнхен", "Munich", 48.14, 11.58], ["Падерборн", "Paderborn", 51.72, 8.75], ["Зиген", "Siegen", 50.87, 8.02]] },
    { c: "gr", ru: "Греция", en: "Greece", cities: [["Пирей", "Piraeus", 37.94, 23.65], ["Ксанти", "Xanthi", 41.14, 24.89]] },
    { c: "hu", ru: "Венгрия", en: "Hungary", cities: [["Будапешт", "Budapest", 47.5, 19.04]] },
    { c: "it", ru: "Италия", en: "Italy", cities: [["Калабрия", "Calabria", 39.33, 16.18], ["Кассино", "Cassino", 41.49, 13.83], ["Мессина", "Messina", 38.1938, 15.5540]] },
    { c: "mk", ru: "Северная Македония", en: "North Macedonia", cities: [["Скопье", "Skopje", 41.99, 21.43]] },
    { c: "nl", ru: "Нидерланды", en: "Netherlands", cities: [["Делфт", "Delft", 52.01, 4.36], ["Эйндховен", "Eindhoven", 51.44, 5.47], ["Гронинген", "Groningen", 53.22, 6.57]] },
    { c: "no", ru: "Норвегия", en: "Norway", cities: [["Тронхейм", "Trondheim", 63.43, 10.39], ["Берген", "Bergen", 60.3913, 5.3221]] },
    { c: "pl", ru: "Польша", en: "Poland", cities: [["Краков", "Kraków", 50.06, 19.94], ["Варшава", "Warsaw", 52.23, 21.01]] },
    { c: "pt", ru: "Португалия", en: "Portugal", cities: [["Авейру", "Aveiro", 40.64, -8.65], ["Коимбра", "Coimbra", 40.21, -8.43], ["Лиссабон", "Lisbon", 38.72, -9.14], ["Минью", "Minho", 41.55, -8.42], ["Порту", "Porto", 41.16, -8.63]] },
    { c: "ro", ru: "Румыния", en: "Romania", cities: [["Бухарест", "Bucharest", 44.43, 26.1], ["Сибиу", "Sibiu", 45.8, 24.15], ["Тыргу-Муреш", "Târgu Mureș", 46.54, 24.56]] },
    { c: "ru", ru: "Россия", en: "Russia", cities: [["Москва", "Moscow", 55.76, 37.62], ["Санкт-Петербург", "Saint Petersburg", 59.93, 30.36]] },
    { c: "rs", ru: "Сербия", en: "Serbia", cities: [["Белград", "Belgrade", 44.79, 20.45], ["Нови-Сад", "Novi Sad", 45.25, 19.84], ["Ниш", "Niš", 43.32, 21.9]] },
    { c: "es", ru: "Испания", en: "Spain", cities: [["Барселона", "Barcelona", 41.39, 2.17], ["Картахена", "Cartagena", 37.6, -0.99], ["Мадрид", "Madrid", 40.42, -3.7], ["Севилья", "Seville", 37.39, -5.98]] },
    { c: "ch", ru: "Швейцария", en: "Switzerland", cities: [["Цюрих", "Zurich", 47.3769, 8.5417]] },
    { c: "se", ru: "Швеция", en: "Sweden", cities: [["Гётеборг", "Gothenburg", 57.71, 11.97], ["Линчёпинг", "Linköping", 58.41, 15.62], ["Лулео", "Luleå", 65.58, 22.15], ["Лунд", "Lund", 55.7, 13.19], ["Стокгольм", "Stockholm", 59.33, 18.07], ["Карлстад", "Karlstad", 59.38, 13.5]] },
    { c: "tr", ru: "Турция", en: "Turkey", cities: [["Анкара (Bilkent)", "Ankara-Bilkent", 39.8713, 32.7500], ["Анкара (METU)", "Ankara-METU", 39.8882, 32.7842], ["Стамбул (Boğaziçi)", "Istanbul-Boğaziçi", 41.0840, 29.0507], ["Стамбул (ITU)", "Istanbul-ITU", 41.0438, 28.9966], ["Стамбул (Yıldız)", "Istanbul-Yıldız", 41.0520, 29.0107], ["Измир (DEU)", "İzmir-DEU", 38.4307, 27.1365], ["Измир (Economy)", "İzmir-Economy", 38.3883, 27.0451]] },
    { c: "ua", ru: "Украина", en: "Ukraine", cities: [["Киев", "Kyiv", 50.45, 30.52]] }
  ],
  merch: {
    contact: "https://t.me/estiemspb",
    items: [
      { id: "tee-heaven", img: "img/merch/tee-heaven.jpg", price: 1578, color: "#f3a6c8", kind: { ru: "Футболка", en: "T-shirt" }, name: { ru: "LG Heaven", en: "LG Heaven" }, desc: { ru: "Белая футболка с ангелом и принтом «Local Group don't need to be saint». Спец-выпуск от VP of Media.", en: "White tee with the angel print “Local Group don't need to be saint”. A special drop from the VP of Media." }, tag: { ru: "Спецвыпуск", en: "Special drop" } },
      { id: "tee-spirit", img: "img/merch/tee-spirit.jpg", price: 1578, color: "#1d5a43", kind: { ru: "Футболка", en: "T-shirt" }, name: { ru: "Feel the SPirit", en: "Feel the SPirit" }, desc: { ru: "Белая футболка с петербургской архитектурой и белыми ночами на спине. Спец-выпуск от VP of Media.", en: "White tee with Saint Petersburg architecture and white nights on the back. A special drop from the VP of Media." }, tag: { ru: "Спецвыпуск", en: "Special drop" } },
      { id: "removka", img: "img/merch/removka.jpg", price: 385, color: "#2c8a5f", kind: { ru: "Ремувка", en: "Keychain strap" }, name: { ru: "ESTIEM Removka", en: "ESTIEM Removka" }, desc: { ru: "Зелёная лента 20 × 130 мм с нерпами и карабином.", en: "Green 20 × 130 mm strap with our seals and a swivel clasp." }, tag: { ru: "Хит", en: "Bestseller" } },
      { id: "mug", img: "img/merch/mug.jpg", price: 255, color: "#8d7bd6", kind: { ru: "Кружка", en: "Mug" }, name: { ru: "LG SPb Mug", en: "LG SPb Mug" }, desc: { ru: "Кружка 330 мл с зелёной ручкой и логотипом ESTIEM.", en: "330 ml mug with a green handle and the ESTIEM logo." }, tag: { ru: "Новинка", en: "New" } },
      { id: "passport", img: "img/merch/passport.jpg", price: 402, color: "#c9a24a", kind: { ru: "Паспорт", en: "Passport" }, name: { ru: "Laissez-passer", en: "Laissez-passer" }, desc: { ru: "Паспорт гражданина мира: позволяет посетить более 10% всей земной суши. Original Gangsta Version.", en: "The citizen-of-the-world passport: lets you visit more than 10% of all land on Earth. Original Gangsta Version." }, tag: { ru: "Коллекционное", en: "Collector's" } }
    ]
  },
  partners: [
    { name: "Heineken", logo: "img/partners/heineken_t.png" },
    { name: "Red Bull", logo: "img/partners/redbull_t.png" }
  ],

  /* --- Видео на главной. Они проигрываются сами, без звука, по кругу, пока видны на экране.
     Основной список заполняет скрипт (js/media.js). Свои видео добавляйте сюда:
     { type: "file",    src: "video/social/clip.mp4", poster: "img/social/clip.jpg", title: { ru: "...", en: "..." } },
     { type: "youtube", id: "КОД_ИЗ_ССЫЛКИ" },
     { type: "vk",      src: "https://vk.com/video_ext.php?oid=...&id=...&hash=..." }
     Звук браузеры сами включать не разрешают: у файлов есть кнопка «звук». --- */
  videos: [],

  /* --- Города. flag — код страны (flagcdn.com), iata — код аэропорта, lat/lng — координаты для карты,
     wiki — название статьи в английской Википедии: если своего фото в img/cities/ нет, сайт сам подставит
     главное фото города из Википедии --- */
  cities: {
    porto:   { name: { ru: "Порту",   en: "Porto" },   country: { ru: "Португалия", en: "Portugal" }, flag: "pt", iata: "OPO", schengen: true, photo: "img/cities/porto.jpg",   tint: "#2f6f8f", wiki: "Porto",   visa: { stars: 2, ru: "Туристическая виза выдаётся, отказов около 3%. Обычно дают одноразовую визу, записаться на подачу лучше за 4–8 недель.", en: "Tourist visas are issued, refusal rate is about 3%. Usually a single-entry visa; book the appointment 4–8 weeks ahead." }, lat: 41.1579, lng: -8.6291 },
    seville: { name: { ru: "Севилья", en: "Seville" }, country: { ru: "Испания",    en: "Spain" },    flag: "es", iata: "SVQ", schengen: true, photo: "img/cities/seville.jpg", tint: "#c9822b", wiki: "Seville", visa: { stars: 2, ru: "Виза выдаётся, отказов около 7%. Обычно одноразовая; запись на подачу лучше сделать за 4–8 недель.", en: "Visas are issued, refusal rate is about 7%. Usually single-entry; book the appointment 4–8 weeks ahead." }, lat: 37.3891, lng: -5.9845 },
    davos:     { name: { ru: "Давос",    en: "Davos" },     country: { ru: "Швейцария",  en: "Switzerland" }, flag: "ch", iata: "ZRH", schengen: true, photo: "img/cities/davos.jpg",     tint: "#3a6ea5", wiki: "Davos",     visa: { stars: 2, ru: "Виза выдаётся, отказов около 5%. Обычно одноразовая; нужно приглашение и подтверждение жилья, подавайте заранее.", en: "Visas are issued, refusal rate is about 5%. Usually single-entry; invitation and proof of accommodation needed, apply early." }, lat: 46.8027, lng: 9.8360 },
    dresden:   { name: { ru: "Дрезден",  en: "Dresden" },   country: { ru: "Германия",   en: "Germany" },     flag: "de", iata: "DRS", schengen: true, photo: "img/cities/dresden.jpg",   tint: "#6b5a3e", wiki: "Dresden",   visa: { stars: 3, ru: "Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.", en: "Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed." }, lat: 51.0504, lng: 13.7373 },
    tallinn:   { name: { ru: "Таллин",   en: "Tallinn" },   country: { ru: "Эстония",    en: "Estonia" },     flag: "ee", iata: "TLL", schengen: true, photo: "img/cities/tallinn.jpg",   tint: "#4a6fa5", wiki: "Tallinn",   visa: { stars: 5, ru: "Эстония приостановила выдачу туристических виз россиянам, а граница сейчас закрыта. Поездка на это мероприятие практически невозможна.", en: "Estonia has suspended tourist visas for Russians and the border is currently closed. Attending this event is practically impossible." }, lat: 59.4370, lng: 24.7536 },
    eindhoven: { name: { ru: "Эйндховен", en: "Eindhoven" }, country: { ru: "Нидерланды", en: "Netherlands" }, flag: "nl", iata: "EIN", schengen: true, photo: "img/cities/eindhoven.jpg", tint: "#c2570c", wiki: "Eindhoven", visa: { stars: 4, ru: "Обычные туристические визы для россиян Нидерланды сейчас почти не выдают, отказов около 12%. Нужно заранее уточнить в визовом центре, подойдёт ли приглашение на мероприятие.", en: "The Netherlands has largely restricted routine tourist visas for Russians, refusal rate is about 12%. Check with the visa centre in advance whether an event invitation is accepted." }, lat: 51.4416, lng: 5.4697 },
    cologne:   { name: { ru: "Кёльн",    en: "Cologne" },   country: { ru: "Германия",   en: "Germany" },     flag: "de", iata: "CGN", schengen: true, photo: "img/cities/cologne.jpg",   tint: "#7a3b3b", wiki: "Cologne",   visa: { stars: 3, ru: "Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.", en: "Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed." }, lat: 50.9375, lng: 6.9603 },
    hamburg:   { name: { ru: "Гамбург",  en: "Hamburg" },   country: { ru: "Германия",   en: "Germany" },     flag: "de", iata: "HAM", schengen: true, photo: "img/cities/hamburg.jpg",   tint: "#2f5d7c", wiki: "Hamburg",   visa: { stars: 3, ru: "Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.", en: "Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed." }, lat: 53.5511, lng: 9.9937 },
    gothenburg: { name: { ru: "Хэрюда (Гётеборг)", en: "Härryda (Gothenburg)" }, country: { ru: "Швеция", en: "Sweden" }, flag: "se", iata: "GOT", schengen: true, photo: "img/cities/gothenburg.jpg", tint: "#3a6ea5", wiki: "Gothenburg", visa: { stars: 3, ru: "Виза выдаётся, но с проверкой документов; отказов около 8%. Нужны приглашение, страховка и подтверждение связей с Россией. Подавайте заранее.", en: "Visas are issued but documents are checked; refusal rate is about 8%. Invitation, insurance and proof of ties to Russia are needed. Apply early." }, lat: 57.6933, lng: 12.2992 },
    munich: { name: { ru: "Мюнхен", en: "Munich" }, country: { ru: "Германия", en: "Germany" }, flag: "de", iata: "MUC", schengen: true, photo: "img/cities/munich.jpg", tint: "#2f6f8f", wiki: "Munich", visa: { stars: 3, ru: "Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.", en: "Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed." }, lat: 48.1351, lng: 11.582 },
    zagreb: { name: { ru: "Загреб", en: "Zagreb" }, country: { ru: "Хорватия", en: "Croatia" }, flag: "hr", iata: "ZAG", schengen: true, photo: "img/cities/zagreb.jpg", tint: "#2f5d7c", wiki: "Zagreb", visa: { stars: 3, ru: "Виза выдаётся, отказов около 6%. Нужны приглашение, страховка и подтверждение связей с Россией; запись на подачу лучше сделать заранее.", en: "Visas are issued, refusal rate is about 6%. Invitation, insurance and proof of ties to Russia are needed; book the appointment early." }, lat: 45.815, lng: 15.9819 },
    istanbul: { name: { ru: "Стамбул", en: "Istanbul" }, country: { ru: "Турция", en: "Turkey" }, flag: "tr", iata: "IST", schengen: false, visaFree: true, photo: "img/cities/istanbul.jpg", tint: "#9c3b2e", wiki: "Istanbul", lat: 41.0082, lng: 28.9784 },
    cartagena: { name: { ru: "Картахена", en: "Cartagena" }, country: { ru: "Испания", en: "Spain" }, flag: "es", iata: "RMU", schengen: true, photo: "img/cities/cartagena.jpg", tint: "#c9822b", wiki: "Cartagena,_Spain", visa: { stars: 2, ru: "Виза выдаётся, отказов около 7%. Обычно одноразовая; запись на подачу лучше сделать за 4–8 недель.", en: "Visas are issued, refusal rate is about 7%. Usually single-entry; book the appointment 4–8 weeks ahead." }, lat: 37.6257, lng: -0.9966 },
    paderborn: { name: { ru: "Падерборн", en: "Paderborn" }, country: { ru: "Германия", en: "Germany" }, flag: "de", iata: "PAD", schengen: true, photo: "img/cities/paderborn.jpg", tint: "#6b5a3e", wiki: "Paderborn", visa: { stars: 3, ru: "Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.", en: "Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed." }, lat: 51.7189, lng: 8.7544 },
    badgastein: { name: { ru: "Бад-Гастайн", en: "Bad Gastein" }, country: { ru: "Австрия", en: "Austria" }, flag: "at", iata: "SZG", schengen: true, photo: "", tint: "#3a6ea5", wiki: "Bad_Gastein", visa: { stars: 3, ru: "Виза выдаётся, отказов около 8%. Нужны приглашение, страховка и подтверждение жилья.", en: "Visas are issued, refusal rate is about 8%. Invitation, insurance and proof of accommodation are needed." }, lat: 47.1167, lng: 13.1333 },
    famagusta: { name: { ru: "Фамагуста", en: "Famagusta" }, country: { ru: "Северный Кипр", en: "Northern Cyprus" }, flag: "nc", iata: "ECN", schengen: false, visaFree: true, photo: "img/cities/famagusta.jpg", tint: "#c9822b", wiki: "Famagusta", lat: 35.125, lng: 33.94 },
    warsaw: { name: { ru: "Варшава", en: "Warsaw" }, country: { ru: "Польша", en: "Poland" }, flag: "pl", iata: "WAW", schengen: true, photo: "img/cities/warsaw.jpg", tint: "#7a3b3b", wiki: "Warsaw", visa: { stars: 5, ru: "Польша сейчас не выдаёт россиянам туристические визы и ограничивает въезд. Поездка на это мероприятие практически невозможна.", en: "Poland currently does not issue tourist visas to Russians and restricts entry. Attending this event is practically impossible." }, lat: 52.2297, lng: 21.0122 },
    lulea: { name: { ru: "Лулео", en: "Luleå" }, country: { ru: "Швеция", en: "Sweden" }, flag: "se", iata: "LLA", schengen: true, photo: "img/cities/lulea.jpg", tint: "#4a6fa5", wiki: "Luleå", visa: { stars: 3, ru: "Виза выдаётся, но с проверкой документов; отказов около 8%. Нужны приглашение, страховка и подтверждение связей с Россией. Подавайте заранее.", en: "Visas are issued but documents are checked; refusal rate is about 8%. Invitation, insurance and proof of ties to Russia are needed. Apply early." }, lat: 65.5848, lng: 22.1547 },
    trondheim: { name: { ru: "Тронхейм", en: "Trondheim" }, country: { ru: "Норвегия", en: "Norway" }, flag: "no", iata: "TRD", schengen: true, photo: "img/cities/trondheim.jpg", tint: "#2f5d7c", wiki: "Trondheim", visa: { stars: 5, ru: "Норвегия не выдаёт туристические визы россиянам, а сухопутная граница закрыта. Уточните у организаторов, возможен ли альтернативный вариант.", en: "Norway does not issue tourist visas to Russians and the land border is closed. Check with the organisers whether an alternative is possible." }, lat: 63.4305, lng: 10.3951 },
    coimbra: { name: { ru: "Коимбра", en: "Coimbra" }, country: { ru: "Португалия", en: "Portugal" }, flag: "pt", iata: "OPO", schengen: true, photo: "img/cities/coimbra.jpg", tint: "#c9822b", wiki: "Coimbra", visa: { stars: 2, ru: "Туристическая виза выдаётся, отказов около 3%. Обычно дают одноразовую визу, записаться на подачу лучше за 4–8 недель.", en: "Tourist visas are issued, refusal rate is about 3%. Usually a single-entry visa; book the appointment 4–8 weeks ahead." }, lat: 40.2033, lng: -8.4103 }
  },

  /* --- Мероприятия (журнал). Добавляйте новые объекты по образцу.
     city: ключ из cities или null (если город ещё неизвестен).
     dates: точные даты "ГГГГ-ММ-ДД"; suggest: примерные даты для расчёта.
     status: "ok" подтверждено | "candidate" заявка хоста | "tbd" уточняется --- */
  events: [
    {
      id: "peak-saw-xviii", tag: "personal", type: "PEAK", city: "davos", logo: "img/events/peak-saw.jpg", status: "ok",
      title:     { ru: "PEAK: Rocking the Alps — SAW Edition XVIII", en: "PEAK: Rocking the Alps — SAW Edition XVIII" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-03", end: "2027-01-10" }, suggest: null, fee: 525,
      feeText: { ru: "525 €", en: "€525" },
      org: "LG Darmstadt",
      desc: { ru: "Неделя в Альпах, Давос (Швейцария). Формат PEAK — личное развитие. Программу и условия размещения смотрите у организаторов. Цена на портале: 525 €.",
              en: "A week in the Alps, Davos (Switzerland). A PEAK personal-development event. Check the programme and accommodation with the organisers. Price on the portal: €525." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "lss-dresden", tag: "academic", type: "LSS", city: "dresden", logo: "img/events/lss-dresden.jpg", status: "ok",
      title:     { ru: "LSS Central Course Dresden", en: "LSS Central Course Dresden" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-05", end: "2027-01-11" }, suggest: null, fee: 120,
      feeText: { ru: "120 €", en: "€120" },
      org: "",
      desc: { ru: "Курс Lean Six Sigma Green Belt в Дрездене (Германия): академический формат ESTIEM, семь дней обучения. Взнос на портале: 120 €.",
              en: "Lean Six Sigma Green Belt course in Dresden (Germany): an ESTIEM academic event, seven days of training. Fee on the portal: €120." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "societal-impact", tag: "other", type: "ONLINE", city: null, online: true, logo: "img/events/societal-impact.jpg", status: "ok",
      title:     { ru: "ESTIEM's Societal Impact: Shaping Europe's Future", en: "ESTIEM's Societal Impact: Shaping Europe's Future" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-13", end: "2027-01-13" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "",
      desc: { ru: "Онлайн-событие 13 января 2027 с участием Reinier van Lanschot (член Европарламента) и Denitsa Simeonova (бывший депутат парламента Болгарии). Взнос на портале не указан.",
              en: "Online event on 13 January 2027 with Reinier van Lanschot (Member of the European Parliament) and Denitsa Simeonova (former Member of the Bulgarian Parliament). No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "iem-ai-webinar", tag: "academic", type: "IEM", city: null, online: true, logo: "img/events/iem-ai.jpg", status: "ok",
      title:     { ru: "Beyond the Basics: Build Your Own AI Skills", en: "Beyond the Basics: Build Your Own AI Skills" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-13", end: "2027-01-13" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "IEM Academy",
      desc: { ru: "Вебинар IEM Academy про развитие навыков работы с ИИ. На плакате указана дата 13 января 2027, 19:00 CET, а на портале 14 января: время уточните перед регистрацией.",
              en: "An IEM Academy webinar on building your own AI skills. The poster says 13 January 2027, 19:00 CET, while the portal says 14 January: please check before registering." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "europe3d-estonia", tag: "cultural", type: "EU3D", city: "tallinn", logo: "img/events/europe3d.jpg", status: "ok",
      title:     { ru: "Europe3D Estonia", en: "Europe3D Estonia" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-21", end: "2027-01-26" }, suggest: null, fee: 130,
      feeText: { ru: "130 €", en: "€130" },
      org: "LG Tallinn",
      desc: { ru: "Культурная неделя в Эстонии (Таллин), которую проводит LG Tallinn. Взнос на портале: 130 €. Таллин близко к Санкт-Петербургу, поэтому удобнее всего ехать автобусом.",
              en: "A cultural week in Estonia (Tallinn) hosted by LG Tallinn. Fee on the portal: €130. Tallinn is close to Saint Petersburg, so the bus is usually the easiest way." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "peak-partner-program", tag: "personal", type: "PEAK", city: null, online: true, logo: "img/events/peak-partner.jpg", status: "ok",
      title:     { ru: "PEAK Partner Program", en: "PEAK Partner Program" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-24", end: "2027-04-18" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "PEAK",
      desc: { ru: "Онлайн-программа PEAK Reach higher, together: ставишь цели, растёшь вместе с командой и борешься за призы. Идёт с 24 января по 18 апреля 2027.",
              en: "PEAK online programme «Reach higher, together»: set goals, grow with your team and win prizes. Runs from 24 January to 18 April 2027." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "carnaval-activity-week", tag: "cultural", type: "CAW", city: "eindhoven", logo: "img/events/carnaval.jpg", status: "ok",
      title:     { ru: "Carnaval Activity Week", en: "Carnaval Activity Week" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-03", end: "2027-02-08" }, suggest: null, fee: 130,
      feeText: { ru: "130 €", en: "€130" },
      org: "LG Eindhoven",
      desc: { ru: "Неделя карнавала в Эйндховене (Нидерланды) от LG Eindhoven. Взнос на портале: 130 €.",
              en: "Carnival week in Eindhoven (Netherlands) by LG Eindhoven. Fee on the portal: €130." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "tampere-visits-seville", tag: "exchange", type: "LGX", city: "seville", logo: "img/events/tampere-seville.jpg", status: "ok",
      title:     { ru: "LGX Tampere visits Seville", en: "LGX Tampere visits Seville" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-04", end: "2027-02-08" }, suggest: null, fee: 110,
      feeText: { ru: "110 €", en: "€110" },
      org: "",
      desc: { ru: "Обмен между локальными группами: LG Tampere приезжает в гости в Севилью. Взнос на портале: 110 €.",
              en: "A Local Group exchange: LG Tampere visits Seville. Fee on the portal: €110." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-karneval-cologne", tag: "alumni", type: "ALM", city: "cologne", logo: "img/events/cologne.jpg", status: "ok",
      title:     { ru: "Alumni Karneval in Cologne", en: "Alumni Karneval in Cologne" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-04", end: "2027-02-07" }, suggest: null, fee: 180,
      feeText: { ru: "180 €", en: "€180" },
      org: "",
      desc: { ru: "Встреча alumni ESTIEM на карнавале в Кёльне (Германия). Взнос на портале: 180 €.",
              en: "ESTIEM alumni meet at the carnival in Cologne (Germany). Fee on the portal: €180." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "activities-coordination-meeting", tag: "central", type: "ACM", city: "hamburg", logo: "img/events/acm.jpg", status: "ok",
      title:     { ru: "Activities Coordination Meeting", en: "Activities Coordination Meeting" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-10", end: "2027-02-15" }, suggest: null, fee: 100,
      feeText: { ru: "100 €", en: "€100" },
      org: "",
      desc: { ru: "Центральное мероприятие сети: встреча по координации активностей ESTIEM в Гамбурге (Германия). Взнос на портале: 100 €.",
              en: "A central network event: the Activities Coordination Meeting in Hamburg (Germany). Fee on the portal: €100." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "cm-spring-2027", tag: "central", type: "CM", city: "porto", logo: "img/events/cm.png", status: "candidate",
      title:     { ru: "Council Meeting LXXIV", en: "Council Meeting LXXIV" },
      datesText: { ru: "Весна 2027, около апреля", en: "Spring 2027, around April" },
      dates: { start: null, end: null },
      suggest: { start: "2027-04-19", end: "2027-04-25" },
      fee: 130,
      feeText: { ru: "≈130 € по прошлым Council Meeting", en: "≈€130 based on previous Council Meetings" },
      desc: { ru: "Главное собрание сети: General Assembly, тренинги, рабочие группы и нетворкинг примерно на неделю. От группы едут до двух делегатов. Заявку на проведение подавала LG Porto.",
              en: "The network's statutory meeting: General Assembly, trainings, working groups and networking for about a week. Up to two delegates per group. LG Porto applied to host." },
      link: "https://estiem.org/lxxii-council-meeting-bogazici/"
    },
    {
      id: "times-final-2027", tag: "academic", type: "TIMES", city: "seville", logo: "img/events/times.jpg", status: "candidate",
      title:     { ru: "T.I.M.E.S. Final 2027", en: "T.I.M.E.S. Final 2027" },
      datesText: { ru: "2027, даты уточняются", en: "2027, dates to be confirmed" },
      dates: { start: null, end: null },
      suggest: null,
      fee: null,
      feeText: { ru: "Взнос объявят позже", en: "Fee to be announced" },
      desc: { ru: "Бизнес-кейс чемпионат ESTIEM: после локальных отборов лучшие команды встречаются на финале. Заявку на проведение подавала LG Seville.",
              en: "ESTIEM's business case competition: after local qualifications the best teams meet at the final. LG Seville applied to host." },
      link: "https://estiem.org/lxxii-council-meeting-bogazici/"
    },
    {
      id: "cm-fall-2027", tag: "central", type: "CM", city: "zagreb", logo: "img/events/cm.png", status: "candidate",
      title:     { ru: "Council Meeting LXXV", en: "Council Meeting LXXV" },
      datesText: { ru: "Осень 2027: конец октября — середина ноября", en: "Fall 2027: late October – mid-November" },
      dates: { start: null, end: null }, suggest: null, fee: 130,
      feeText: { ru: "≈130 € по прошлым Council Meeting", en: "≈€130 based on previous Council Meetings" },
      desc: { ru: "Осенний Council Meeting: отчёт прошлого борда и первые итоги нового. Принимает LG Zagreb (Хорватия).",
              en: "Fall Council Meeting: the previous board is discharged and the new one presents its first results. Hosted by LG Zagreb (Croatia)." },
      link: "https://estiem.org/lxxiii-council-meeting-zlatibor/"
    },
    {
      id: "language-buddy", tag: "cultural", type: "LBS", city: null, online: true, logo: "img/events/lbs.jpg", status: "ok",
      title:     { ru: "Language Buddy System: Autumn & Winter", en: "Language Buddy System: Autumn & Winter" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-10-01", end: "2027-03-01" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "Language Programme",
      desc: { ru: "Онлайн-программа языковых партнёров на шесть месяцев: общаешься с участником из другой страны и практикуешь язык. На портале указано 16 участников.",
              en: "A six-month online language programme: you are paired with a buddy from another country and practise a language together. 16 participants on the portal." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "eos", tag: "central", type: "EQC", city: null, online: true, logo: "img/events/eos.jpg", status: "ok",
      title:     { ru: "Event Organization School", en: "Event Organization School" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-11", end: "2026-12-13" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "Event Quality Committee",
      desc: { ru: "Онлайн-школа от Event Quality Committee о том, как организовывать мероприятия ESTIEM. Проходит 11–13 декабря.",
              en: "An online school by the Event Quality Committee on how to organise ESTIEM events. Runs 11–13 December." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "hanseatic", tag: "regional", type: "HMW", city: "gothenburg", logo: "img/events/hanseatic.jpg", status: "ok",
      title:     { ru: "Hanseatic Motivational Week(beginning)end", en: "Hanseatic Motivational Week(beginning)end" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-13", end: "2026-12-16" }, suggest: null, fee: 70,
      feeText: { ru: "70 €", en: "€70" },
      org: "LG Gothenburg",
      desc: { ru: "Региональный мотивационный уикенд в Швеции (Хэрюда рядом с Гётеборгом). Взнос на портале: 70 €.",
              en: "A regional motivational weekend in Sweden (Härryda near Gothenburg). Fee on the portal: €70." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-munich", tag: "alumni", type: "ALM", city: "munich", logo: "img/events/munich.jpg", status: "ok",
      title:     { ru: "Alumni Christmas Roundtable — Munich", en: "Alumni Christmas Roundtable — Munich" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-14", end: "2026-12-14" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "ESTIEM Alumni",
      desc: { ru: "Рождественская встреча alumni ESTIEM в Мюнхене, место: Gans Woanders. Взнос не указан.",
              en: "An ESTIEM alumni Christmas get-together in Munich at Gans Woanders. No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "lgx-zagreb", tag: "exchange", type: "LGX", city: "zagreb", logo: "img/events/lapp-zagreb.jpg", status: "ok",
      title:     { ru: "Lappeenranta and Hamburg visit Zagreb", en: "Lappeenranta and Hamburg visit Zagreb" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-14", end: "2026-12-19" }, suggest: null, fee: 120,
      feeText: { ru: "120 €", en: "€120" },
      org: "LG Zagreb",
      desc: { ru: "Обмен между группами: LG Lappeenranta и LG Hamburg приезжают в гости в Загреб. Взнос на портале: 120 €.",
              en: "A Local Group exchange: LG Lappeenranta and LG Hamburg visit Zagreb. Fee on the portal: €120." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-hamburg", tag: "alumni", type: "ALM", city: "hamburg", logo: "img/events/hamburg-alumni.jpg", status: "ok",
      title:     { ru: "ESTIEM Alumni Christmas Roundtable 2026 — Hamburg", en: "ESTIEM Alumni Christmas Roundtable 2026 — Hamburg" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-18", end: "2026-12-18" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "ESTIEM Alumni",
      desc: { ru: "Рождественская встреча alumni ESTIEM в Гамбурге. Взнос не указан.",
              en: "An ESTIEM alumni Christmas get-together in Hamburg. No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-istanbul", tag: "alumni", type: "ALM", city: "istanbul", logo: "img/events/istanbul-alumni.jpg", status: "ok",
      title:     { ru: "ESTIEM Alumni Christmas Roundtable — Istanbul", en: "ESTIEM Alumni Christmas Roundtable — Istanbul" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-26", end: "2026-12-26" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "ESTIEM Alumni",
      desc: { ru: "Рождественская встреча alumni ESTIEM в Стамбуле, 26 декабря, 20:00. Взнос не указан.",
              en: "An ESTIEM alumni Christmas get-together in Istanbul on 26 December at 20:00. No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-cartagena", tag: "alumni", type: "ALM", city: "cartagena", logo: "img/events/cartagena.jpg", status: "ok",
      title:     { ru: "Alumni Christmas Roundtable — Cartagena", en: "Alumni Christmas Roundtable — Cartagena" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-27", end: "2026-12-27" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "ESTIEM Alumni",
      desc: { ru: "Рождественская встреча alumni ESTIEM в Картахене (Испания). Взнос не указан.",
              en: "An ESTIEM alumni Christmas get-together in Cartagena (Spain). No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "zagreb-paderborn", tag: "exchange", type: "LGX", city: "paderborn", logo: "img/events/zagreb-paderborn.jpg", status: "ok",
      title:     { ru: "Zagreb visits Paderborn", en: "Zagreb visits Paderborn" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-29", end: "2027-01-02" }, suggest: null, fee: 69,
      feeText: { ru: "69 €", en: "€69" },
      org: "LG Paderborn",
      desc: { ru: "Обмен между группами: LG Zagreb приезжает в Падерборн. Взнос на портале: 69 €.",
              en: "A Local Group exchange: LG Zagreb visits Paderborn. Fee on the portal: €69." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "silvexitus", tag: "regional", type: "NYE", city: "paderborn", logo: "img/events/silvexitus.jpg", status: "ok",
      title:     { ru: "Silvexitus — NYE", en: "Silvexitus — NYE" },
      datesText: { ru: "", en: "" },
      dates: { start: "2026-12-31", end: "2027-01-01" }, suggest: null, fee: 50,
      feeText: { ru: "50 €", en: "€50" },
      org: "LG Paderborn",
      desc: { ru: "Встреча Нового года в Падерборне от LG Paderborn. Взнос на портале: 50 €.",
              en: "New Year's Eve party in Paderborn by LG Paderborn. Fee on the portal: €50." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-skiing", tag: "alumni", type: "ALM", city: "badgastein", logo: "img/events/alumni-skiing.jpg", status: "ok",
      title:     { ru: "Alumni Skiing 2027", en: "Alumni Skiing 2027" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-01-09", end: "2027-01-16" }, suggest: null, fee: 400,
      feeText: { ru: "400 €", en: "€400" },
      org: "ESTIEM Alumni",
      desc: { ru: "Неделя катания на лыжах для alumni ESTIEM в Бад-Гастайне (Австрия). Взнос на портале: 400 €.",
              en: "A ski week for ESTIEM alumni in Bad Gastein (Austria). Fee on the portal: €400." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "four-seas-recom", tag: "regional", type: "RECOM", city: "famagusta", logo: "img/events/four-seas.jpg", status: "ok",
      title:     { ru: "Four Seas Regional Coordination Meeting", en: "Four Seas Regional Coordination Meeting" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-11", end: "2027-02-16" }, suggest: null, fee: 90,
      feeText: { ru: "90 €", en: "€90" },
      org: "Four Seas Region",
      desc: { ru: "Региональная встреча по координации Four Seas в Фамагусте (Северный Кипр). Взнос на портале: 90 €.",
              en: "The Four Seas Regional Coordination Meeting in Famagusta (Northern Cyprus). Fee on the portal: €90." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "estiem-college", tag: "central", type: "COL", city: "tallinn", logo: "img/events/estiem-college.jpg", status: "ok",
      title:     { ru: "ESTIEM College", en: "ESTIEM College" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-18", end: "2027-02-24" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "LG Tallinn",
      desc: { ru: "Центральное мероприятие сети в Таллине: ESTIEM College, 18–24 февраля. Взнос не указан.",
              en: "A central network event in Tallinn: ESTIEM College, 18–24 February. No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "danubian-horizon", tag: "regional", type: "BTE", city: "warsaw", logo: "img/events/danubian.jpg", status: "ok",
      title:     { ru: "Danubian & Horizon Board Training Event", en: "Danubian & Horizon Board Training Event" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-24", end: "2027-02-28" }, suggest: null, fee: 90,
      feeText: { ru: "90 €", en: "€90" },
      org: "Danubian & Horizon regions",
      desc: { ru: "Тренинг для бордов групп регионов Danubian и Horizon в Варшаве. Взнос на портале: 90 €.",
              en: "A board training for the Danubian and Horizon regions in Warsaw. Fee on the portal: €90." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "peak-breaking-ice", tag: "personal", type: "PEAK", city: "lulea", logo: "img/events/breaking-ice.jpg", status: "ok",
      title:     { ru: "PEAK: Breaking The Ice II", en: "PEAK: Breaking The Ice II" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-25", end: "2027-03-01" }, suggest: null, fee: 110,
      feeText: { ru: "110 €", en: "€110" },
      org: "PEAK",
      desc: { ru: "Зимнее мероприятие PEAK в Лулео (Швеция), личное развитие. Взнос на портале: 110 €.",
              en: "A winter PEAK personal-development event in Luleå (Sweden). Fee on the portal: €110." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "trondheim-hygge", tag: "cultural", type: "HYG", city: "trondheim", logo: "img/events/trondheim.jpg", status: "ok",
      title:     { ru: "Trondheim HYGGE Activity Week", en: "Trondheim HYGGE Activity Week" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-02-28", end: "2027-03-05" }, suggest: null, fee: 130,
      feeText: { ru: "130 €", en: "€130" },
      org: "LG Trondheim",
      desc: { ru: "Уютная зимняя неделя активностей в Тронхейме (Норвегия). Взнос на портале: 130 €.",
              en: "A cosy winter activity week in Trondheim (Norway). Fee on the portal: €130." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "leaders-weekend", tag: "central", type: "LMW", city: "lulea", logo: "img/events/leaders.jpg", status: "ok",
      title:     { ru: "Leaders Motivational Weekend 2027 Part I", en: "Leaders Motivational Weekend 2027 Part I" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-03-04", end: "2027-03-07" }, suggest: null, fee: 75,
      feeText: { ru: "75 €", en: "€75" },
      org: "Northernmost LG",
      desc: { ru: "Мотивационный уикенд для лидеров в самой северной локальной группе, Лулео (Швеция). Взнос на портале: 75 €.",
              en: "A motivational weekend for leaders in the northernmost Local Group, Luleå (Sweden). Fee on the portal: €75." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "consultiem-cm", tag: "central", type: "CIEM", city: "eindhoven", logo: "img/events/consultiem.jpg", status: "ok",
      title:     { ru: "ConsultIEM Coordination Meeting", en: "ConsultIEM Coordination Meeting" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-03-12", end: "2027-03-14" }, suggest: null, fee: 60,
      feeText: { ru: "60 €", en: "€60" },
      org: "ConsultIEM",
      desc: { ru: "Встреча по координации ConsultIEM в Эйндховене (Нидерланды). Взнос на портале: 60 €.",
              en: "The ConsultIEM Coordination Meeting in Eindhoven (Netherlands). Fee on the portal: €60." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "iem-workflow", tag: "academic", type: "IEM", city: null, online: true, logo: "img/events/redesign.jpg", status: "ok",
      title:     { ru: "Redesign your Workflow AI-First", en: "Redesign your Workflow AI-First" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-03-17", end: "2027-03-17" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "IEM Academy",
      desc: { ru: "Вебинар IEM Academy о том, как перестроить рабочие процессы вокруг ИИ. 17 марта 2027.",
              en: "An IEM Academy webinar on redesigning your workflow around AI. 17 March 2027." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "solaris-recom", tag: "regional", type: "RECOM", city: "coimbra", logo: "img/events/solaris.jpg", status: "ok",
      title:     { ru: "Solaris Regional Coordination Meeting", en: "Solaris Regional Coordination Meeting" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-03-17", end: "2027-03-21" }, suggest: null, fee: 90,
      feeText: { ru: "90 €", en: "€90" },
      org: "Solaris Region",
      desc: { ru: "Региональная встреча по координации Solaris в Коимбре (Португалия). Взнос на портале: 90 €.",
              en: "The Solaris Regional Coordination Meeting in Coimbra (Portugal). Fee on the portal: €90." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "alumni-osterlauf", tag: "alumni", type: "ALM", city: "paderborn", logo: "img/events/osterlauf.jpg", status: "ok",
      title:     { ru: "Alumni Roundtable meets Paderborner Osterlauf", en: "Alumni Roundtable meets Paderborner Osterlauf" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-03-26", end: "2027-03-27" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "ESTIEM Alumni",
      desc: { ru: "Встреча alumni и пасхальный забег Paderborner Osterlauf в Падерборне. Взнос не указан.",
              en: "An alumni get-together combined with the Paderborner Osterlauf run in Paderborn. No fee shown." },
      link: "https://my.estiem.org/events"
    },
    {
      id: "wings-for-life", tag: "personal", type: "PEAK", city: null, online: true, logo: "img/events/wings.jpg", status: "ok", placeText: { ru: "Вся Европа", en: "All over Europe" },
      title:     { ru: "ESTIEM goes Wings for Life", en: "ESTIEM goes Wings for Life" },
      datesText: { ru: "", en: "" },
      dates: { start: "2027-05-09", end: "2027-05-09" }, suggest: null, fee: null,
      feeText: { ru: "Не указан", en: "Not specified" },
      org: "PEAK",
      desc: { ru: "Благотворительный забег Wings for Life: бежишь в своём темпе там, где находишься. 9 мая 2027.",
              en: "The Wings for Life charity run: run at your own pace wherever you are. 9 May 2027." },
      link: "https://my.estiem.org/events"
    }
  ],

  /* --- Как добираться. Цена и время считаются автоматически по расстоянию (это оценка, не расписание).
     legs — этапы пути туда: [откуда, куда, "air" | "bus" | "train"], "$" — город мероприятия.
     returnRoutes — варианты возвращения, tail — путь после Вильнюса или Гданьска.
     mult — поправка на цену: 1 — среднее, больше 1 — дороже. --- */
  fareModel: { air: { base: 35, perKm: 0.045 }, bus: { base: 20, perKm: 0.035 }, train: { base: 25, perKm: 0.04 }, ferry: { base: 15, perKm: 0.08 } },
  transport: {
    ist: { name: { ru: "Самолёт через Стамбул", en: "Flight via Istanbul" }, mult: 1.09, legs: [["led", "ist", "air"]] },
    beg: { name: { ru: "Самолёт через Белград", en: "Flight via Belgrade" }, mult: 1.26, legs: [["led", "beg", "air"]] },
  },
  returnRoutes: {
    same: { name: {ru: "Тем же путём", en: "Same route"}, note: {ru: "В обратном порядке", en: "In reverse order"} },
    vno: { name: {ru: "Вильнюс → Минск", en: "Vilnius → Minsk"}, note: {ru: "Автобус, затем поезд", en: "Bus, then train"},
           tail: [["vno","msq","bus"],["msq","led","train"]] },
    gdn: { name: {ru: "Гданьск → Калининград", en: "Gdańsk → Kaliningrad"}, note: {ru: "Автобус, затем самолёт", en: "Bus, then flight"},
           tail: [["gdn","kgd","bus"],["kgd","led","air"]] }
  },
  /* Путь от первой пересадки до города мероприятия ($).
     Для обратного пути можно уточнить первый участок до Вильнюса (vnoBack) или Гданьска (gdnBack).
     В остальных случаях поиск начинается в аэропорту прибытия и допускает пересадки. */
  cityRoutes: {
    porto:     { ist: [["ist","$","air"]], beg: [["beg","$","air"]], vnoBack: [["$","fra","air"],["fra","vno","air"]] },
    seville:   { ist: [["ist","$","air"]], beg: [["beg","mad","air"],["mad","$","train"]] },
    davos:     { ist: [["ist","zrh","air"],["zrh","$","train"]], beg: [["beg","zrh","air"],["zrh","$","train"]] },
    dresden:   { ist: [["ist","muc","air"],["muc","$","air"]], beg: [["beg","muc","air"],["muc","$","air"]], vnoBack: [["$","fra","air"],["fra","vno","air"]] },
    tallinn:   { ist: [["ist","$","air"]], beg: [["beg","hel","air"],["hel","$","air"]], vnoBack: [["$","vno","bus"]] },
    eindhoven: { ist: [["ist","$","air"]], beg: [["beg","ams","air"],["ams","$","train"]] },
    cologne:   { ist: [["ist","$","air"]], beg: [["beg","$","air"]] },
    hamburg:   { ist: [["ist","$","air"]], beg: [["beg","fra","air"],["fra","$","air"]], vnoBack: [["$","fra","air"],["fra","vno","air"]] },
    gothenburg:{ ist: [["ist","$","air"]], beg: [["beg","fra","air"],["fra","$","air"]], vnoBack: [["$","fra","air"],["fra","vno","air"]] },
    munich:    { ist: [["ist","$","air"]], beg: [["beg","$","air"]], vnoBack: [["$","vno","air"]] },
    zagreb:    { ist: [["ist","$","air"]], beg: [["beg","vie","air"],["vie","$","air"]], vnoBack: [["$","fra","air"],["fra","vno","air"]] },
    istanbul:  { ist: [], beg: [["beg","$","air"]] },
    cartagena: { ist: [["ist","mad","air"],["mad","$","bus"]], beg: [["beg","mad","air"],["mad","$","bus"]] },
    paderborn: { ist: [["ist","dus","air"],["dus","$","train"]], beg: [["beg","cgn","air"],["cgn","$","train"]] },
    badgastein:{ ist: [["ist","szg","air"],["szg","$","train"]], beg: [["beg","vie","air"],["vie","$","train"]] },
    famagusta: { ist: [["ist","$","air"]], beg: [["beg","lca","air"],["lca","$","bus"]] },
    warsaw:    { gdnBack: [["$","gdn","train"]], ist: [["ist","$","air"]], beg: [["beg","$","air"]], vnoBack: [["$","vno","air"]] },
    lulea:     { ist: [["ist","arn","air"],["arn","$","air"]], beg: [["beg","arn","air"],["arn","$","air"]], vnoBack: [["$","arn","air"],["arn","vno","air"]] },
    trondheim: { ist: [["ist","osl","air"],["osl","$","air"]], beg: [["beg","arn","air"],["arn","$","air"]], vnoBack: [["$","arn","air"],["arn","vno","air"]] },
    coimbra:   { ist: [["ist","opo","air"],["opo","$","train"]], beg: [["beg","opo","air"],["opo","$","train"]] }
  },
  /* Пункты маршрута для карты */
  hubs: {
    led: { name: { ru: "Санкт-Петербург", en: "Saint Petersburg" }, lat: 59.9311, lng: 30.3609 },
    ist: { name: { ru: "Стамбул",         en: "Istanbul" },         lat: 41.0082, lng: 28.9784 },
    beg: { name: { ru: "Белград",         en: "Belgrade" },         lat: 44.7866, lng: 20.4489 },
    tll: { name: { ru: "Таллин",          en: "Tallinn" },          lat: 59.4370, lng: 24.7536 },
    gdn: { name: { ru: "Гданьск", en: "Gdańsk" }, lat: 54.3520, lng: 18.6466 },
    kgd: { name: { ru: "Калининград", en: "Kaliningrad" }, lat: 54.7104, lng: 20.4522 },
    msq: { name: { ru: "Минск",           en: "Minsk" },            lat: 53.9006, lng: 27.5590 },
    vno: { name: { ru: "Вильнюс",         en: "Vilnius" },          lat: 54.6872, lng: 25.2797 },
    fra: { name: { ru: "Франкфурт",       en: "Frankfurt" },        lat: 50.0379, lng: 8.5622 },
    muc: { name: { ru: "Мюнхен",          en: "Munich" },           lat: 48.3538, lng: 11.7861 },
    vie: { name: { ru: "Вена",            en: "Vienna" },           lat: 48.1103, lng: 16.5697 },
    zrh: { name: { ru: "Цюрих",           en: "Zurich" },           lat: 47.4647, lng: 8.5492 },
    ams: { name: { ru: "Амстердам",       en: "Amsterdam" },        lat: 52.3105, lng: 4.7683 },
    mad: { name: { ru: "Мадрид",          en: "Madrid" },           lat: 40.4983, lng: -3.5676 },
    hel: { name: { ru: "Хельсинки",       en: "Helsinki" },         lat: 60.3172, lng: 24.9633 },
    arn: { name: { ru: "Стокгольм",       en: "Stockholm" },        lat: 59.6498, lng: 17.9238 },
    osl: { name: { ru: "Осло",            en: "Oslo" },             lat: 60.1976, lng: 11.1004 },
    dus: { name: { ru: "Дюссельдорф",     en: "Düsseldorf" },       lat: 51.2895, lng: 6.7668 },
    cgn: { name: { ru: "Кёльн",           en: "Cologne" },          lat: 50.8659, lng: 7.1427 },
    szg: { name: { ru: "Зальцбург",       en: "Salzburg" },         lat: 47.7933, lng: 13.0043 },
    opo: { name: { ru: "Порту",           en: "Porto" },            lat: 41.2481, lng: -8.6814 },
    lca: { name: { ru: "Ларнака",         en: "Larnaca" },          lat: 34.8751, lng: 33.6249 }
  },
  baggage: { cabin: 0, checked: 60 },   // доплата за багаж, €
  visaRub: 12400,                       // шенгенская виза: консульский сбор 90 € + визовый центр, ориентир

  /* --- Комитеты. Укажите главу: name, handle (Telegram без @), photo --- */
  committees: {
    cr: {
      abbr: "CR", tint: "#f78f1e",
      title:   { ru: "CR — Corporate Relations", en: "CR — Corporate Relations" },
      tagline: { ru: "Мост между студентами и компаниями", en: "The bridge between students and companies" },
      about:   { ru: "Комитет отвечает за отношения группы с компаниями, университетами и другими организациями: ищет партнёров, договаривается о поддержке и совместных мероприятиях.",
                 en: "The committee manages the group's relations with companies, universities and other organisations: it finds partners and agrees on support and joint events." },
      does: { ru: ["Поиск и ведение партнёров", "Письма и предложения компаниям", "Лекции, мастер-классы и встречи с бизнесом", "Привлечение средств на мероприятия"],
              en: ["Finding and managing partners", "Letters and proposals to companies", "Lectures, workshops and meetings with business", "Fundraising for events"] },
      gain: { ru: ["Навыки переговоров и деловой переписки", "Контакты в компаниях", "Опыт проектной работы"],
              en: ["Negotiation and business writing skills", "Contacts in companies", "Project experience"] },
      head: { name: { ru: "София Потапова", en: "Sofia Potapova" }, handle: "sf_potapova", photo: "img/committees/cr-head.jpg" },
      docs: [{ file: "docs/cr-smeta-templates.xlsx", type: "XLSX", title: { ru: "Шаблоны смет", en: "Budget templates" },
               desc: { ru: "Продуктовая, эйчарская и обычная смета, план-факт. Скопируйте и подставьте свои цифры.", en: "Food, HR and general budgets plus a plan-vs-actual sheet. Copy and plug in your numbers." } }]
    },
    hr: {
      abbr: "HR", tint: "#205e44",
      title:   { ru: "HR — Human Resources", en: "HR — Human Resources" },
      tagline: { ru: "Люди и команда", en: "People and team" },
      about:   { ru: "Комитет привлекает новых участников, помогает им освоиться и поддерживает командный дух группы.",
                 en: "The committee recruits new members, helps them settle in and keeps the team spirit of the group alive." },
      does: { ru: ["Набор и адаптация новых участников", "Командные активности и традиции", "Обратная связь и вовлечённость", "Распределение ролей и ротация"],
              en: ["Recruiting and onboarding new members", "Team activities and traditions", "Feedback and engagement", "Roles and rotation"] },
      gain: { ru: ["Организация команды и лидерство", "Коммуникации", "Новые друзья в сети ESTIEM"],
              en: ["Team organisation and leadership", "Communication skills", "New friends across the ESTIEM network"] },
      head: { name: { ru: "Карина Лосянская", en: "Karina Losyanskaya" }, handle: "carina_ll", photo: "img/committees/hr-head.jpg" }
    },
    media: {
      abbr: "M", tint: "#0c2b5e",
      title:   { ru: "Media", en: "Media" },
      tagline: { ru: "Лицо группы", en: "The face of the group" },
      about:   { ru: "Комитет рассказывает о группе и событиях сети: соцсети, фото и видео, дизайн, тексты и этот сайт.",
                 en: "The committee tells the story of the group and network events: social media, photo and video, design, copy and this website." },
      does: { ru: ["Ведение Telegram, Instagram и ВК", "Фото и видео мероприятий", "Афиши и презентации", "Тексты, анонсы и сайт"],
              en: ["Running Telegram, Instagram and VK", "Event photo and video", "Posters and presentations", "Copy, announcements and the website"] },
      gain: { ru: ["Портфолио в дизайне и видео", "Копирайтинг и SMM", "Работа в команде над реальными проектами"],
              en: ["A design and video portfolio", "Copywriting and SMM", "Teamwork on real projects"] },
      head: { name: { ru: "Александра Бобырь", en: "Alexandra Bobyr" }, handle: "may3fluid", photo: "img/committees/media-head.jpg" },
      docs: [{ file: "docs/media-presentation-template.pptx", type: "PPTX", title: { ru: "Шаблон презентации ESTIEM (Green)", en: "ESTIEM presentation template (Green)" },
               desc: { ru: "Фирменный шаблон на 9 слайдов: титул, повестка, разделы, контакты.", en: "The branded 9-slide template: title, agenda, sections, contacts." } }]
    }
  },

  /* --- Полезные ссылки внизу страниц комитетов --- */
  useful: [
    { title: { ru: "Официальный сайт ESTIEM",           en: "Official ESTIEM website" },      url: "https://estiem.org/" },
    { title: { ru: "Структура и локальные группы",      en: "Structure and Local Groups" },   url: "https://estiem.org/structure/" },
    { title: { ru: "О сети ESTIEM",                      en: "About ESTIEM" },                 url: "https://estiem.org/about-us/" },
    { title: { ru: "Мероприятия на портале ESTIEM",     en: "Events on the ESTIEM portal" },  url: "https://my.estiem.org/events" }
  ]
};
