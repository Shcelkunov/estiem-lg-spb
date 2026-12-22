/* =====================================================================
   ГИД ПО ESTIEM (страница «Гид»). Тексты из внутренних документов группы:
   «ESTIEM for a newbie», «ESTIEM vocabulary», «ARS 2026».
   Чтобы изменить текст, правь строки ru / en ниже.
   ===================================================================== */
window.SITE.guide = {
  history: [
    { y: "1989", t: { ru: "Идея: на встрече студентов VWI в Дармштадте Арнольд Петцольд предлагает собрать студентов со всей Европы.", en: "The idea: at a VWI student event in Darmstadt, Arnold Petzold proposes a gathering for students from all over Europe." } },
    { y: "1990", t: { ru: "26 января в Дармштадте четверо студентов из Германии, Австрии и Финляндии придумывают ESTIEM: European Students of Industrial Engineering and Management.", en: "On 26 January in Darmstadt four students from Germany, Austria and Finland come up with ESTIEM: European Students of Industrial Engineering and Management." } },
    { y: "1993", t: { ru: "Основана Local Group Saint Petersburg, первая из двух локальных групп в России.", en: "Local Group Saint Petersburg is founded, the first of two local groups in Russia." } },
    { y: "1997", t: { ru: "Санкт-Петербургу доверяют самое большое событие сети, Council Meeting. Сломался единственный фотоаппарат, и в приглашениях использовали открытки родителей.", en: "Saint Petersburg is trusted with the network's biggest event, the Council Meeting. The only camera broke, so parents' postcards were used for the invitations." } },
    { y: "2025", t: { ru: "ESTIEM исполняется 35 лет. Сеть объединяет десятки локальных групп в 26 странах.", en: "ESTIEM turns 35. The network unites dozens of local groups in 26 countries." } }
  ],
  structure: [
    { h: { ru: "Council Meeting", en: "Council Meeting" }, t: { ru: "Главные решения сети принимаются дважды в год, осенью и весной. Каждая локальная группа отправляет двух делегатов.", en: "The network's main decisions are made twice a year, in autumn and spring. Each local group sends two delegates." } },
    { h: { ru: "Central Board", en: "Central Board" }, t: { ru: "Центральное руководство из шести человек. Его выбирают голосованием на весеннем Council Meeting.", en: "The central leadership of six people, elected by vote at the spring Council Meeting." } },
    { h: { ru: "4 департамента", en: "4 departments" }, t: { ru: "Academic, Career, Intercultural и Personal Development помогают локальным группам делать мероприятия.", en: "Academic, Career, Intercultural and Personal Development help local groups run events." } },
    { h: { ru: "8 регионов", en: "8 regions" }, t: { ru: "Каждая группа входит в регион со своим Regional Coordinator. Мы в регионе Four Seas.", en: "Every group belongs to a region with its own Regional Coordinator. We are in the Four Seas region." } }
  ],
  /* Четыре моря: клик по группе открывает окно с фото города и университетом.
     uni: название вуза (пусто = «уточняется»), city: город, wiki: статья Википедии для фото.
     Если две группы в одном городе, у них разные wiki (разные фото). */
  fourLG: [
    { n: "Ankara-METU", city: { ru: "Анкара", en: "Ankara" }, wiki: ["Ankara", "Anıtkabir"], uni: { ru: "Ближневосточный технический университет (METU)", en: "Middle East Technical University (METU)" } },
    { n: "Baku", city: { ru: "Баку", en: "Baku" }, wiki: ["Baku", "Flame Towers"], uni: { ru: "Азербайджанский технический университет", en: "Azerbaijan Technical University" } },
    { n: "Sibiu", city: { ru: "Сибиу", en: "Sibiu" }, wiki: ["Sibiu", "Council Tower of Sibiu"], uni: { ru: "Университет имени Лучиана Благи", en: "Lucian Blaga University of Sibiu" } },
    { n: "Famagusta", city: { ru: "Фамагуста", en: "Famagusta" }, img: "img/lg/famagusta.jpg", wiki: ["Lala Mustafa Pasha Mosque", "Famagusta"], uni: { ru: "Восточно-Средиземноморский университет", en: "Eastern Mediterranean University" } },
    { n: "Izmir-Economy", city: { ru: "Измир", en: "Izmir" }, wiki: ["İzmir", "Izmir Clock Tower"], uni: { ru: "Измирский экономический университет", en: "Izmir University of Economics" } },
    { n: "Istanbul-ITU", city: { ru: "Стамбул", en: "Istanbul" }, wiki: ["Istanbul", "Hagia Sophia"], uni: { ru: "Стамбульский технический университет (ITU)", en: "Istanbul Technical University (ITU)" } },
    { n: "Istanbul-Yıldız", city: { ru: "Стамбул", en: "Istanbul" }, wiki: ["Ortaköy Mosque", "Bosphorus"], uni: { ru: "Технический университет Йылдыз", en: "Yıldız Technical University" } },
    { n: "Moscow", city: { ru: "Москва", en: "Moscow" }, wiki: ["Moscow", "Saint Basil's Cathedral"], uni: { ru: "МГТУ имени Баумана", en: "Bauman Moscow State Technical University" } },
    { n: "Sofia", city: { ru: "София", en: "Sofia" }, wiki: ["Sofia", "Alexander Nevsky Cathedral, Sofia"], uni: { ru: "Технический университет Софии", en: "Technical University of Sofia" } },
    { n: "Saint Petersburg", city: { ru: "Санкт-Петербург", en: "Saint Petersburg" }, wiki: ["Saint Petersburg", "Church of the Savior on Blood"], uni: { ru: "СПбГЭУ", en: "SPbSUE (Saint Petersburg State University of Economics)" } },
    { n: "Bucharest", city: { ru: "Бухарест", en: "Bucharest" }, wiki: ["Bucharest", "Palace of the Parliament"], uni: { ru: "Политехнический университет Бухареста", en: "Politehnica University of Bucharest" } }
  ],

  /* Статистика ARS (без имён). Данные из таблицы ARS ЛГ СПб. Обновляй числа здесь. */
  stats: {
    members: 94, scored: 69, total: 407,
    by: [["Media", 191], ["Common", 106], ["CR", 43], ["HR", 37], ["LR", 30]],
    dist: [["1–4", 43], ["5–9", 17], ["10–19", 4], ["20+", 5]],
    top: [40, 38, 32, 29, 24]
  },
  fourSeas: ["Ankara-METU", "Baku", "Sibiu", "Famagusta", "Izmir-Economy", "Istanbul-ITU", "Istanbul-Yıldız", "Moscow", "Sofia", "Saint Petersburg", "Bucharest"],
  board: [
    { h: "President", t: { ru: "Глава локальной группы. Координирует комитеты и отвечает за связь с университетом (мы часть Совета обучающихся СПбГЭУ).", en: "Head of the local group. Coordinates the committees and the link with the university (we are part of the SPbSUE Student Council)." } },
    { h: "LR (Local Responsible)", t: { ru: "Связующее звено между группой и центральным уровнем ESTIEM: подачи на проекты, общение с другими группами и регионом.", en: "The link between the group and central ESTIEM: project applications, contact with other groups and the region." } },
    { h: "VP of HR", t: { ru: "Набор новичков, менторы, неформальные встречи и мероприятия внутри группы.", en: "Recruiting newbies, mentors, informal meetings and events inside the group." } },
    { h: "VP of Media", t: { ru: "Соцсети, видео, афиши, продвижение группы в университете и в сети.", en: "Social media, video, posters, promoting the group in the university and the network." } },
    { h: "VP of CR", t: { ru: "Бюджет, спонсоры и партнёры, долгосрочные связи с компаниями.", en: "Budget, sponsors and partners, long-term relationships with companies." } },
    { h: "VP of Administration", t: { ru: "Секретарь группы: документы, работа с администрацией вуза и Google-диск.", en: "The group's secretary: documents, work with the university administration and the Google Drive." } }
  ],
  committees: [
    { h: "HR", t: { ru: "Неформальные встречи, день рождения группы, Language Exchange Circle, тренинги, менторство, ARS.", en: "Informal meetings, the group's birthday, Language Exchange Circle, trainings, mentoring, ARS." } },
    { h: "Media", t: { ru: "Продвижение группы, оформление мероприятий, соцсети, мерч, помощь HR и CR с публикациями.", en: "Promotion, event design, social media, merch, help to HR and CR with publications." } },
    { h: "CR", t: { ru: "Поиск спонсоров, долгосрочное партнёрство, бюджет группы.", en: "Finding sponsors, long-term partnerships, the group's budget." } }
  ],
  projects: [
    { c: { ru: "Культурные", en: "Cultural" }, l: ["Activity Week", "Language Programme", "Language Buddy System", "Europe 3D", "Local Group Exchange"] },
    { c: { ru: "Академические", en: "Academic" }, l: ["Lean Six Sigma", "Vision"] },
    { c: { ru: "Карьерные", en: "Career" }, l: ["Business Booster", "Be X for X", "TIMES"] },
    { c: { ru: "Личностный рост", en: "Personal growth" }, l: ["BrainTrainer", "Summer / Winter Academy", "K.I.S.S.", "PEAK"] }
  ],
  spirit: {
    t: { ru: "У ESTIEM много традиций: танцы, песни и игры. Хака, Baby Shark и Meidänlaivassa танцуют на собраниях, в метро и на экскурсиях. Поначалу многие стесняются, и это нормально: через это прошёл почти каждый. Главная песня всей сети: Climb up sunshine mountain.", en: "ESTIEM has plenty of traditions: dances, songs and games. The Haka, Baby Shark and Meidänlaivassa are danced at meetings, in the metro and on city tours. At first many people feel shy, and that is normal: nearly everyone has been through it. The network's main song is Climb up sunshine mountain." },
    tags: ["Haka", "Baby Shark", "Meidänlaivassa", "Climb up sunshine mountain", "ESTIEM song book"]
  },
  glossary: [
    ["LG (Local Group)", { ru: "Основная единица организации, привязанная к университету. В одном университете может быть только одна локальная группа.", en: "The basic unit of the organisation, tied to a university. A university can have only one local group." }],
    ["Board", { ru: "Управляющий состав группы. В LG SPb шесть позиций: President, LR, VP of Administration, VP of Media, VP of HR, VP of CR.", en: "The governing team of a group. LG SPb has six positions: President, LR, VP of Administration, VP of Media, VP of HR, VP of CR." }],
    ["President", { ru: "Глава локальной группы.", en: "Head of the local group." }],
    ["Vice President (VP)", { ru: "Заместитель президента, отвечает за конкретную сферу работы.", en: "Deputy of the president, responsible for one area of work." }],
    ["LR (Local Responsible)", { ru: "Отвечает за связи группы с центральным уровнем ESTIEM.", en: "Responsible for the group's links with central ESTIEM." }],
    ["VP of Administration (Admin)", { ru: "Секретарская работа внутри группы.", en: "Secretarial work inside the group." }],
    ["VP of Media", { ru: "Медиа и соцсети группы.", en: "The group's media and social networks." }],
    ["VP of HR", { ru: "Работа с людьми и подготовка мероприятий.", en: "Work with people and event preparation." }],
    ["VP of CR (Corporate Relations)", { ru: "Бюджет и сотрудничество с коммерческими компаниями.", en: "Budget and cooperation with commercial companies." }],
    ["Newbies", { ru: "Те, кто на испытательном сроке или только вступил.", en: "Those on probation or who have just joined." }],
    ["Oldies", { ru: "Те, кто состоит в организации больше года.", en: "Those who have been in the organisation for over a year." }],
    ["Alumni", { ru: "Выпустились из университета, но остаются членами организации.", en: "Graduated from the university but still members of the organisation." }],
    ["PL (Project Leader)", { ru: "Ведущий проекта, направленного на проведение мероприятия.", en: "The leader of a project aimed at running an event." }],
    ["ESTIEM Portal", { ru: "Официальный сайт организации: estiem.org.", en: "The organisation's official website: estiem.org." }],
    ["Central Board", { ru: "Центральное руководство ESTIEM из шести человек, выбирается на весеннем Council Meeting.", en: "ESTIEM's central leadership of six people, elected at the spring Council Meeting." }],
    ["CM (Council Meeting)", { ru: "Мероприятие, на котором принимаются основные решения всей сети. Проходит дважды в год, осенью и весной.", en: "The event where the network's main decisions are made. Held twice a year, in autumn and spring." }],
    ["CM Delegate", { ru: "Представитель группы на Council Meeting.", en: "The group's representative at the Council Meeting." }],
    ["(Party) Crasher", { ru: "Едет на CM и участвует в дополнительных мероприятиях, но не голосует как делегат.", en: "Goes to the CM and joins the side events but does not vote as a delegate." }],
    ["College · LG Saint Petersburg", { ru: "Совместный выезд группы с тренингами и командными играми. Обычно проходит перед летними и зимними каникулами.", en: "A local retreat with workshops and team activities, usually before the summer and winter breaks." }],
    ["ESTIEM College", { ru: "Стратегическая встреча участников из разных стран с правлением сети ESTIEM.", en: "A strategy meeting for members from different countries and the ESTIEM Board." }],
    ["Formal Meeting", { ru: "Регулярная встреча группы, где обсуждают новости, поездки и планы команд.", en: "A regular meeting for group news, travel reports and team plans." }],
    ["GA (General Assembly)", { ru: "Отчётно-выборное собрание локальной группы в июне и декабре.", en: "The group’s reporting and election meeting in June and December." }],
    ["BPD (Best Practice Document)", { ru: "Памятка следующей команде организаторов. В неё записывают сроки, задачи, что сработало и что стоит изменить.", en: "A handover document covering tasks, timing, what worked and what to change next time." }],
    ["ReCoM (Regional Coordination Meeting)", { ru: "Встреча локальных групп одного региона для совместной работы и обмена опытом.", en: "A meeting for local groups from the same region to plan together and compare experiences." }],
    ["LGX (Local Group Exchange)", { ru: "Обмен между локальными группами. Одна группа принимает гостей из другой и готовит для них программу.", en: "An exchange where one group hosts members of another and prepares a programme for them." }],
    ["TIMES", { ru: "Tournament in Management and Engineering Skills. Командное соревнование по решению бизнес-кейсов.", en: "Tournament in Management and Engineering Skills, a competition where teams solve business cases." }],
    ["ARS (Activity Rating System)", { ru: "Рейтинг активности, который составляет Board, чтобы видеть самых и наименее активных участников.", en: "An activity rating compiled by the Board to see the most and least active members." }],
    ["Agenda", { ru: "Повестка мероприятия.", en: "The agenda of an event." }],
    ["ESTIEM Spirit", { ru: "Общая система ценностей и установок: всё то, что нас объединяет.", en: "A shared system of values and attitudes: everything that unites us." }]
  ],
  ars: {
    updated: "15.02.2026",
    blocks: [
      { h: { ru: "Для всех", en: "For everyone" }, l: [["+1", { ru: "пришёл на мероприятие, на которое записался, на LG Meeting или GA", en: "attended an event you signed up for, an LG Meeting or the GA" }], ["0", { ru: "не пришёл, но предупредил", en: "skipped but gave notice" }], ["−1", { ru: "не пришёл и не предупредил", en: "skipped without notice" }]] },
      { h: "HR", l: [["+1", { ru: "встреча или тренинг HR", en: "an HR meeting or training" }], ["+2", { ru: "быть PL мероприятия", en: "being the PL of an event" }], ["+1", { ru: "помочь в организации", en: "helping to organise" }]] },
      { h: "CR", l: [["+3", { ru: "выстроить долгосрочное партнёрство с компанией", en: "building a long-term partnership with a company" }], ["+2", { ru: "найти партнёра со скидкой или бесплатными вещами", en: "finding a partner with a discount or free items" }], ["+2", { ru: "встреча или тренинг CR; PL или Co-PL мероприятия", en: "a CR meeting or training; PL or Co-PL of an event" }]] },
      { h: "Media", l: [["+1", { ru: "рилс, текст или картинка", en: "a reel, text or picture" }], ["+1,5", { ru: "презентация", en: "a presentation" }], ["+3", { ru: "активное участие в создании мерча", en: "active part in creating merch" }]] },
      { h: { ru: "Центральный уровень", en: "Central level" }, l: [["+3", { ru: "PL центрального мероприятия; офлайн-мероприятия", en: "PL of a central event; offline events" }], ["+4", { ru: "работа на центральном уровне", en: "working at the central level" }], ["+1", { ru: "онлайн-мероприятия", en: "online events" }]] }
    ]
  }
};

/* =====================================================================
   ВИЗА: как получить (кнопка «Виза» у мероприятия на странице «Путешествия»).
   Данные: ориентир на февраль 2026 для граждан РФ. Правила часто меняются,
   поэтому в окне есть напоминание проверить сайт консульства.
   type: free (без визы) | schengen | closed (въезд закрыт / визы не выдают)
   ===================================================================== */
window.SITE.visa = {
  updated: "02.2026",
  steps: [
    { ru: "Выясните, принимает ли страна заявки от россиян и где. Подробности для вашей страны ниже.", en: "Find out whether the country accepts applications from Russians and where. See the details for your country below." },
    { ru: "Запросите у организаторов письмо-приглашение и подтверждение участия. Напишите в чат события или своему LR.", en: "Ask the organisers for an invitation letter and a participation confirmation. Write in the event chat or to your LR." },
    { ru: "Запишитесь в визовый центр или консульство на сайте. Места заканчиваются быстро, записывайтесь за 1–3 месяца до поездки.", en: "Book a slot at the visa centre or consulate online. Slots run out fast, so book 1–3 months before the trip." },
    { ru: "Соберите документы: загранпаспорт (действует минимум 3 месяца после возвращения, две пустые страницы), анкета латиницей, два фото 3,5×4,5 см, билеты и бронь жилья, страховка на всю поездку, справка из СПбГЭУ и подтверждение средств (выписка или письмо от родителей с выпиской).", en: "Gather documents: a passport (valid at least 3 months after return, two blank pages), a form in Latin letters, two 3.5×4.5 cm photos, tickets and accommodation booking, insurance for the whole trip, a certificate from SPbSUE and proof of funds (a statement or a letter from parents with a statement)." },
    { ru: "Подайте документы лично: сдадите отпечатки пальцев. Консульский сбор около 90 €, плюс сервисный сбор визового центра.", en: "Submit the documents in person and give fingerprints. The consular fee is about €90, plus the visa centre's service fee." },
    { ru: "Ждите решения: обычно от 15 до 45 дней. Невозвратные билеты до получения визы лучше не покупать.", en: "Wait for the decision: usually 15 to 45 days. Avoid non-refundable tickets before you have the visa." },
    { ru: "Получив паспорт, сразу проверьте даты, страну и количество въездов.", en: "When you get the passport back, check the dates, the country and the number of entries right away." }
  ],
  countries: {
    "Germany": { type: "schengen", where: { ru: "Санкт-Петербург: Генеральное консульство Германии, документы принимает VFS Global. Если записи нет, смотрите Москву: посольство Германии и центр VFS.", en: "Saint Petersburg: German Consulate General, documents are taken by VFS Global. If there are no slots, look at Moscow: the German embassy and the VFS centre." }, note: { ru: "Страховка должна быть от европейской компании. Понадобятся билеты туда и обратно и подтверждение жилья.", en: "Insurance must come from a European company. You will need return tickets and accommodation proof." }, links: [["Посольство Германии", "https://russland.diplo.de/"], ["VFS Global", "https://www.vfsglobal.com/"]] },
    "Spain": { type: "schengen", where: { ru: "Санкт-Петербург: Генеральное консульство Испании, заявки через визовый центр BLS. Москва: посольство Испании и BLS.", en: "Saint Petersburg: Spanish Consulate General, applications through the BLS visa centre. Moscow: Spanish embassy and BLS." }, note: { ru: "Заявку удобно начать онлайн. При хорошей визовой истории иногда дают многолетнюю визу.", en: "It is convenient to start the application online. With a good visa history a multi-year visa is sometimes issued." }, links: [["Консульство в СПб", "https://www.exteriores.gob.es/Consulados/sanpetersburgo/ru/ServiciosConsulares/Paginas/Consular/Visados-Schengen.aspx"], ["BLS Spain", "https://www.spain-vac.ru/"]] },
    "Portugal": { type: "schengen", where: { ru: "Визовый центр BLS Portugal работает в Москве и Санкт-Петербурге. Краткосрочные визы идут через посольство в Москве, иногда нужно письменное подтверждение от консульского отдела.", en: "The BLS Portugal visa centre works in Moscow and Saint Petersburg. Short-term visas go through the embassy in Moscow, and sometimes a written confirmation from the consular department is needed first." }, note: { ru: "Условия меняются, перед записью прочитайте FAQ на сайте BLS.", en: "Conditions change, so read the FAQ on the BLS site before booking." }, links: [["BLS Portugal", "https://blsportugalrussia.ru/faq.php"]] },
    "Switzerland": { type: "schengen", where: { ru: "Подавайте через посольство Швейцарии в Москве и его визовый центр. Уточните на сайте посольства, принимают ли документы в Санкт-Петербурге.", en: "Apply through the Swiss embassy in Moscow and its visa centre. Check on the embassy site whether documents are accepted in Saint Petersburg." }, note: { ru: "Процент отказов у Швейцарии относительно низкий.", en: "Switzerland's refusal rate is relatively low." }, links: [["Посольство Швейцарии", "https://www.eda.admin.ch/moscow"]] },
    "Sweden": { type: "schengen", where: { ru: "Подавайте в посольство Швеции в Москве. Уточните на сайте посольства, принимают ли заявки в Санкт-Петербурге; если нет, планируйте поездку в Москву.", en: "Apply at the Swedish embassy in Moscow. Check on the embassy site whether Saint Petersburg takes applications; if not, plan a trip to Moscow." }, note: { ru: "Запись и правила смотрите на сайте посольства.", en: "See the embassy site for booking and rules." }, links: [["Посольство Швеции", "https://www.swedenabroad.se/ru/embassies/russia-moscow/"]] },
    "Croatia": { type: "schengen", where: { ru: "Документы принимает визовый центр Хорватии (VFS Global). Проверьте город подачи при записи: если в Санкт-Петербурге нет, выбирайте Москву.", en: "Documents are taken by the Croatian visa centre (VFS Global). Check the city when booking: if Saint Petersburg is not offered, choose Moscow." }, note: { ru: "Хорватская виза при нескольких въездах даёт право ездить и в другие страны Шенгена.", en: "A multi-entry Croatian visa also lets you travel to other Schengen countries." }, links: [["VFS Global", "https://www.vfsglobal.com/"]] },
    "Austria": { type: "schengen", where: { ru: "Подавайте через посольство Австрии в Москве. Условия строгие, поэтому готовьте полный комплект документов.", en: "Apply through the Austrian embassy in Moscow. The conditions are strict, so prepare a full set of documents." }, note: { ru: "Подтверждение участия в мероприятии и жильё особенно важны.", en: "Proof of participation and accommodation matter especially." }, links: [["Посольство Австрии", "https://www.bmeia.gv.at/oeb-moskau"]] },
    "Belgium": { type: "closed", where: { ru: "Бельгия ограничила выдачу краткосрочных туристических виз гражданам РФ. Проверьте актуальные исключения для студенческих/образовательных поездок в визовом центре VFS Global или посольстве Бельгии в Москве.", en: "Belgium has restricted short-stay tourist visas for Russian citizens. Check current exceptions for student or educational trips with VFS Global or the Belgian embassy in Moscow." }, note: { ru: "Уточните у организаторов, подходит ли официальное приглашение университета.", en: "Ask the organisers whether an official university invitation is accepted." }, links: [["Посольство Бельгии", "https://russia.diplomatie.belgium.be/"], ["VFS Global", "https://www.vfsglobal.com/"]] },
    "Greece": { type: "schengen", where: { ru: "Санкт-Петербург: Генеральное консульство Греции, подача через визовый центр GVCW. Москва: посольство Греции и центр GVCW.", en: "Saint Petersburg: Greek Consulate General, applications through GVCW. Moscow: Greek embassy and GVCW." }, note: { ru: "Обычно выдают визу под даты поездки. Потребуются приглашение, выкупленные билеты, бронь жилья и страховка.", en: "Visas are usually issued for the trip dates. You will need an invitation, paid tickets, accommodation proof and insurance." }, links: [["GVCW Russia", "https://ru-gr.gvcworld.eu/"]] },
    "Estonia": { type: "closed", where: { ru: "Эстония приостановила выдачу туристических виз россиянам и ограничила въезд через границу. Очное участие обычно невозможно.", en: "Estonia has suspended tourist visas for Russians and restricts border entry. In-person attendance is usually not possible." }, note: { ru: "Проверьте, предусмотрен ли онлайн-формат или другие мероприятия сети.", en: "Check whether an online format or another network event is available." }, links: [] },
    "Netherlands": { type: "closed", where: { ru: "Нидерланды сейчас не выдают туристические визы россиянам. Спросите у организаторов, возможно ли приглашение по другой категории, и при необходимости рассмотрите другую страну.", en: "The Netherlands does not currently issue tourist visas to Russians. Ask the organisers whether an invitation in another category is possible and consider another country if needed." }, note: { ru: "Правила могут измениться, проверьте на сайте посольства.", en: "Rules may change, check the embassy site." }, links: [] },
    "Poland": { type: "closed", where: { ru: "Польша закрыта для въезда россиян по туристическим целям. Поехать на мероприятие обычно не получится.", en: "Poland is closed to tourist entry for Russians. Going to the event is usually not possible." }, note: { ru: "Проверьте, нет ли онлайн-формата.", en: "Check whether there is an online format." }, links: [] },
    "Norway": { type: "closed", where: { ru: "Норвегия не выдаёт туристические визы россиянам, а сухопутная граница с Россией закрыта. Заезд через другую страну Шенгена всё равно требует визы.", en: "Norway does not issue tourist visas to Russians and the land border with Russia is closed. Entering via another Schengen country still requires a visa." }, note: { ru: "Уточните у организаторов, возможен ли альтернативный вариант.", en: "Ask the organisers whether an alternative is possible." }, links: [] },
    "Turkey": { type: "free", where: { ru: "Виза не нужна. Для россиян безвизовое пребывание обычно до 60 дней.", en: "No visa needed. Russians can usually stay up to 60 days without a visa." }, note: { ru: "Нужны загранпаспорт, обратный билет и бронь жилья. Страховку лучше оформить заранее.", en: "You need a passport, a return ticket and an accommodation booking. Better to arrange insurance beforehand." }, links: [["МИД Турции", "https://www.mfa.gov.tr/"]] },
    "Northern Cyprus": { type: "free", where: { ru: "Для россиян обычно без визы. Прямых рейсов из России в Эрджан нет: летят с пересадкой в Турции, поэтому следите за правилами въезда в Турцию.", en: "Usually visa-free for Russians. There are no direct flights from Russia to Ercan: you connect in Turkey, so follow Turkey's entry rules." }, note: { ru: "Проверьте условия перед вылетом, они могут меняться.", en: "Check the conditions before departure, they can change." }, links: [] }
  }
};

/* ---------- страница PEAK ---------- */
window.SITE.peak = {
  tag: { ru: "Self & Wellbeing · личностный рост", en: "Self & Wellbeing · personal growth" },
  lead: { ru: "PEAK — проект ESTIEM про личное развитие и заботу о себе: энергия, привычки, баланс учёбы и жизни. Встречи, события в разных городах и сообщество людей, которые вместе растут.",
          en: "PEAK is the ESTIEM project about personal development and looking after yourself: energy, habits, balance between studies and life. Events in different cities and a community of people who grow together." },
  about: [
    { h: { ru: "Чем занимается PEAK", en: "What PEAK does" },
      t: { ru: "Организует события для личностного роста на уровне сети ESTIEM, делится идеями о здоровье и благополучии и помогает участникам заботиться о себе в разгар учёбы и проектов.",
           en: "Runs personal-growth events across the ESTIEM network, shares ideas about health and well-being and helps members take care of themselves in the middle of studies and projects." } },
    { h: { ru: "В нашей локальной группе", en: "In our local group" },
      t: { ru: "Координатор сообщества PEAK в LG Saint Petersburg — Карина Лосянская. Она ведёт тематические активности группы и рассказывает о проекте в журнале ESTIEM.",
           en: "The PEAK Community Coordinator in LG Saint Petersburg is Karina Losyanskaya. She leads the group's themed activities and writes about the project in the ESTIEM magazine." } },
    { h: { ru: "Как присоединиться", en: "How to join" },
      t: { ru: "Следите за событиями PEAK в расписании, пишите нам в Telegram и вступайте в группу PEAK по QR-коду из статьи Карины в журнале.",
           en: "Follow PEAK events in the schedule, message us on Telegram and join the PEAK group via the QR code in Karina's magazine article." } }
  ],
  karina: {
    name: "Karina Losyanskaya",
    role: { ru: "VP of HR · LG Saint Petersburg", en: "VP of HR · LG Saint Petersburg" },
    role2: { ru: "Community Coordinator of PEAK", en: "Community Coordinator of PEAK" },
    bio: { ru: "Карина — вице-президент по HR локальной группы Санкт-Петербурга и координатор сообщества PEAK. Отвечает за людей в группе: новички, менторы, неформальные встречи. А в PEAK — за то, чтобы участникам было не только интересно, но и хорошо.",
           en: "Karina is the VP of HR of the Saint Petersburg local group and the Community Coordinator of PEAK. She looks after the people in the group: newbies, mentors and informal meetings. In PEAK she makes sure members not only have a good time, but feel good." },
    photo: "img/peak/karina.jpg"
  },
  article: {
    title: "PEAK your energy: Healthy Body, Happy Soul",
    where: { ru: "ESTIEM Magazine · 71-й выпуск «What Nobody Tells You?» · рубрика Self & Wellbeing · стр. 26–27",
             en: "ESTIEM Magazine · 71st issue “What Nobody Tells You?” · Self & Wellbeing · pp. 26–27" },
    intro: { ru: "Исследования всё чаще показывают: то, что мы едим, влияет не только на тело, но и на настроение, эмоции и общее самочувствие. Карина ссылается на клинического нутрициолога Эфи Морфью-Лу из Center for Nutritional Psychology: связь между питанием и тем, как мы думаем, чувствуем и действуем, подтверждена серьёзной доказательной базой.",
             en: "Research increasingly shows that what we eat affects not only the body but also mood, emotions and overall well-being. Karina cites Ephi Morphew-Lu, a clinical nutritionist from the Center for Nutritional Psychology: the link between nutrition and how we think, feel and behave rests on a robust evidence base." },
    body: { ru: "Жизнь занята, и не у всех есть время готовить или спокойно сесть поесть. Но даже быстрый перекус или обед с собой, если питаться регулярно и прислушиваться к себе, многое меняют. Поэтому Карина делится своим любимым рецептом: средиземноморский салат с фасолью. Он готовится около 15 минут, сытный, свежий и очень простой.",
            en: "Life gets busy and not everyone has time to cook or sit down to eat. But even a quick snack or a meal to go makes a difference when you eat regularly and listen to your body. So Karina shares her go-to recipe: a Mediterranean-inspired bean salad. It takes about 15 minutes and is simple, fresh and filling." },
    recipe: {
      h: { ru: "Средиземноморский салат с фасолью", en: "Mediterranean bean salad" },
      time: { ru: "≈ 15 минут · 1 порция", en: "≈ 15 min · 1 serving" },
      groups: [
        { h: { ru: "Заправка", en: "The dressing" }, l: [
          { ru: "2 ст. л. оливкового масла", en: "2 tbsp olive oil" }, { ru: "1–2 ст. л. лимонного сока", en: "1–2 tbsp lemon juice" },
          { ru: "½ ч. л. зиры", en: "½ tsp cumin" }, { ru: "½ ч. л. сумаха", en: "½ tsp sumac" },
          { ru: "½ ч. л. сушёного укропа", en: "½ tsp dried dill" }, { ru: "½ ч. л. сушёной мяты", en: "½ tsp dried mint" },
          { ru: "¼ ч. л. чесночного порошка", en: "¼ tsp garlic powder" }, { ru: "¼ ч. л. чёрного перца, соль по вкусу", en: "¼ tsp black pepper, salt to taste" } ] },
        { h: { ru: "Салат", en: "The salad" }, l: [
          { ru: "каннеллини и нут, промытые (240 г)", en: "cannellini beans and chickpeas, rinsed (240 g)" },
          { ru: "черри, половинками (150 г)", en: "cherry tomatoes, halved (150 g)" },
          { ru: "огурец кубиками (100 г)", en: "cucumber, diced (100 g)" },
          { ru: "красный лук мелко (40 г)", en: "red onion, finely chopped (40 g)" },
          { ru: "2 ст. л. петрушки или укропа", en: "2 tbsp fresh parsley or dill" },
          { ru: "сыр фета, крошкой (35 г)", en: "feta cheese, crumbled (35 g)" } ] },
        { h: { ru: "Йогуртовый соус", en: "The yogurt sauce" }, l: [
          { ru: "густой процеженный йогурт (120 г)", en: "thick strained yogurt (120 g)" },
          { ru: "1 небольшой зубчик чеснока", en: "1 small garlic clove" },
          { ru: "цедра ½ лимона", en: "zest of ½ lemon" },
          { ru: "¼ ч. л. соли, 1 ст. л. оливкового масла", en: "¼ tsp salt, 1 tbsp olive oil" },
          { ru: "по желанию: тосты", en: "optional: toasted bread" } ] }
      ],
      steps: [
        { ru: "Смешайте все ингредиенты заправки в небольшой миске и отставьте.", en: "Mix all the dressing ingredients in a small bowl and set aside." },
        { ru: "Смешайте ингредиенты йогуртового соуса, уберите в холодильник до подачи.", en: "Stir the yogurt sauce ingredients together and keep in the fridge until serving." },
        { ru: "В большой миске соедините фасоль, нут, помидоры, огурец, лук и зелень. Часть феты оставьте для подачи. Полейте заправкой и аккуратно перемешайте, при необходимости добавьте соль или лимон.", en: "In a large bowl combine beans, chickpeas, tomatoes, cucumber, onion and herbs. Reserve some feta. Pour over the dressing and toss gently, adding salt or lemon if needed." },
        { ru: "Перед подачей намажьте йогурт на дно тарелки, добавьте каплю оливкового масла, выложите салат и посыпьте фетой.", en: "To serve, spread the yogurt over the base of a plate, add a drizzle of olive oil, top with the salad and the crumbled feta." },
        { ru: "Подавайте с тостами. Приятного аппетита!", en: "Serve with toasted bread if you like. Enjoy!" }
      ],
      nutri: { h: { ru: "Пищевая ценность на порцию", en: "Nutritional value per serving" }, l: [["~650", "kcal"], ["~30", "protein, g"], ["~80", "carbs, g"], ["~25", "fat, g"], ["~20", "fiber, g"]] }
    },
    outro: { ru: "Любите готовить и печь? Группа PEAK в WhatsApp, куда можно вступить по QR-коду из журнала, — место, где делятся рецептами и идеями.",
             en: "Love cooking and baking? The PEAK WhatsApp group, joined via the QR code in the magazine, is where members share recipes and ideas." }
  }
};
window.SITE.peak.stars = ["img/peak/deco/star1.webp","img/peak/deco/star2.webp","img/peak/deco/star3.webp","img/peak/deco/star4.webp","img/peak/deco/star5.webp","img/peak/deco/star6.webp","img/peak/stars/s01.png", "img/peak/stars/s02.png", "img/peak/stars/s03.png", "img/peak/stars/s04.png", "img/peak/stars/s05.png", "img/peak/stars/s06.png", "img/peak/stars/s07.png", "img/peak/stars/s08.png", "img/peak/stars/s09.png", "img/peak/stars/s10.png", "img/peak/stars/s11.png", "img/peak/stars/s12.png", "img/peak/stars/s13.png", "img/peak/stars/s14.png", "img/peak/stars/s15.png", "img/peak/stars/s16.png", "img/peak/stars/s17.png", "img/peak/stars/s18.png", "img/peak/stars/s19.png", "img/peak/stars/s20.png", "img/peak/stars/s21.png", "img/peak/stars/s22.png", "img/peak/stars/s23.png", "img/peak/stars/s24.png", "img/peak/stars/s25.png", "img/peak/stars/s26.png", "img/peak/stars/s27.png", "img/peak/stars/s28.png", "img/peak/stars/s29.png", "img/peak/stars/s30.png", "img/peak/stars/s31.png", "img/peak/stars/s32.png", "img/peak/stars/s33.png", "img/peak/stars/s34.png", "img/peak/stars/s35.png", "img/peak/stars/s36.png", "img/peak/stars/s37.png", "img/peak/stars/s38.png", "img/peak/stars/s39.png", "img/peak/stars/s40.png", "img/peak/stars/s41.png", "img/peak/stars/s42.png", "img/peak/stars/s43.png", "img/peak/stars/s44.png", "img/peak/stars/s45.png", "img/peak/stars/s46.png", "img/peak/stars/s47.png", "img/peak/stars/s48.png"];
window.SITE.peak.quote = { ru: "То, что мы едим, влияет не только на тело, но и на настроение, эмоции и общее самочувствие.", en: "What we eat affects not only our body, but also our mood, emotions and overall well-being." };

window.SITE.peak.matthew = {
  name: { ru: "Матвей Круглов", en: "Matthew Kruglov" },
  photo: "img/peak/sport/matthew.jpg",
  event: { ru: "PEAK: Dive into the Aegean Sea · Измир, 14–18 марта 2026", en: "PEAK: Dive into the Aegean Sea · Izmir, 14–18 March 2026" },
  quote: {
    ru: "Измирская поездка для меня стала буквально самым ярким событием за последние лет 5. За 4 дня я успел посмотреть измирский футбол, поиграть в баскет и волейбол, замерзнуть на скуба дайвинге, прорекламировать туризм на яхте, бахнуть острый суп 3 раза, 3 раза искать пьяного Илюху, выучить экоигры, доигрывать в уно в 5 утра и набрать 35 подписчиков турков в инстаграме. Спасибо Измиру, дофаминовая яма была огромной.",
    en: "The Izmir trip was literally the brightest event of the last five years for me. In four days I got to watch Izmir football, play basketball and volleyball, freeze while scuba diving, promote tourism on a yacht, knock back spicy soup three times, go looking for drunk Ilyusha three times, learn eco games, keep playing UNO at 5 a.m. and gain 35 Turkish followers on Instagram. Thank you, Izmir: the dopamine crash was huge."
  },
  marks: {
    ru: ["самым ярким событием за последние лет 5", "замерзнуть на скуба дайвинге", "набрать 35 подписчиков турков в инстаграме", "дофаминовая яма была огромной"],
    en: ["the brightest event of the last five years", "freeze while scuba diving", "gain 35 Turkish followers on Instagram", "the dopamine crash was huge"]
  },
  chips: [[{ ru: "4", en: "4" }, { ru: "дня в Измире", en: "days in Izmir" }], [{ ru: "3×", en: "3×" }, { ru: "острый суп", en: "spicy soup" }], [{ ru: "5:00", en: "5 a.m." }, { ru: "доигрывали в уно", en: "still playing UNO" }], [{ ru: "+35", en: "+35" }, { ru: "подписчиков-турков", en: "Turkish followers" }]],
  soon: { ru: "Статья о Матвее скоро появится здесь вместе с видео.", en: "Matthew’s article is coming soon, with a video." },
  /* Видео к статье. Примеры (раскомментируйте одно):
     video: { type: "youtube", id: "ID_РОЛИКА" },
     video: { type: "vk", src: "https://vk.com/video_ext.php?oid=...&id=...&hd=2" },
     video: { type: "file", src: "video/matthew.mp4" }  */
  video: null
};

/* Ссылки для логотипов из папки peak-logos: "имя_файла.png": "https://…" */
window.SITE.peak.logoLinks = {};

/* Полезные книги IEM. file — путь к PDF в папке books/ (если у вас есть право его раздавать); link — официальная страница. */
window.SITE.guide.books = [
  { title: "Time Management: Set Priorities to Get the Right Things Done", author: "John Hoover", pages: 162, tag: "Best Practices",
    desc: { ru: "Практическое руководство по приоритетам: как отделять важное от срочного и планировать день и неделю так, чтобы успевать главное.", en: "A practical guide to priorities: how to separate the important from the urgent and plan your day and week so the key things get done." },
    file: null, link: null },
  { title: "T-Kit 6: Training Essentials", author: "Council of Europe & European Commission youth partnership", pages: 124, tag: "T-Kit",
    desc: { ru: "Основы тренерской работы с молодёжью: как строить обучение, группы, методы и оценку. Бесплатный выпуск серии T-Kit.", en: "The basics of training young people: designing learning, working with groups, methods and evaluation. A free issue of the T-Kit series." },
    file: null, link: "https://www.training-youth.net" },
  { title: "101 Ways to Make Training Active", author: "Mel Silberman", pages: 333, tag: "Active training",
    desc: { ru: "101 приём для активного обучения: открытие занятия, командная работа, обсуждения, закрепление. К каждому приёму есть пример.", en: "101 active-learning strategies: openings, teamwork, discussion and review, each with a case example." },
    file: null, link: null }
];

/* PEAK: манифест из трёх картинок проекта */
window.SITE.peak.manifest = {
  chip: { ru: "Что значит PEAK", en: "What PEAK stands for" },
  title: { ru: "Результат. Выносливость. Ловкость. Знания.", en: "Performance. Endurance. Agility. Knowledge." },
  text: { ru: "Четыре буквы проекта — четыре привычки: двигаться, не сдаваться, гибко менять планы и всё время узнавать новое. А ещё это когда трудности вдруг начинают приносить удовольствие.", en: "Four letters, four habits: keep moving, keep going, stay flexible and keep learning. And it is also when struggling actually makes you feel alive." },
  n1: { ru: "вот это форма", en: "now that's form" },
  n2: { ru: "любовь — это…", en: "love is…" }
};
