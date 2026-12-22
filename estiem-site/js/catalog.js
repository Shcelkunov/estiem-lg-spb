// Unified ESTIEM network catalog: all 27 countries (visa rules), airport hubs,
// all 78 Local Groups + special event cities, auto-routing, IATA list, and city matcher.
// Shared between the browser (window.ESTIEM_CATALOG) and Node (server/prices.mjs, server/check.mjs).
(function (root) {
  'use strict';
  const bi = (ru, en = ru) => ({ ru, en });

  const countries = {
    'Austria': {
      code: 'at', ru: 'Австрия', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Виза выдаётся, отказов около 8%. Нужны приглашение, страховка и подтверждение жилья.', en: 'Visas are issued, refusal rate is about 8%. Invitation, insurance and proof of accommodation are needed.' },
      guide: { type: 'schengen', where: bi('Подавайте через посольство Австрии в Москве. Условия строгие, поэтому готовьте полный комплект документов.', 'Apply through the Austrian embassy in Moscow. The conditions are strict, so prepare a full set of documents.'), note: bi('Подтверждение участия в мероприятии и жильё особенно важны.', 'Proof of participation and accommodation matter especially.'), links: [['Посольство Австрии', 'https://www.bmeia.gv.at/oeb-moskau']] }
    },
    'Azerbaijan': {
      code: 'az', ru: 'Азербайджан', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Виза не нужна. Граждане РФ могут находиться в Азербайджане без визы до 90 дней.', 'No visa needed. Russian citizens can stay in Azerbaijan visa-free for up to 90 days.'), note: bi('Нужен загранпаспорт. При пребывании дольше 15 дней требуется регистрация по месту пребывания (обычно оформляет отель или хост).', 'A passport is required. Stays over 15 days require registration at your address (usually handled by the hotel or host).'), links: [['Миграционная служба Азербайджана', 'https://migration.gov.az/']] }
    },
    'Belgium': {
      code: 'be', ru: 'Бельгия', schengen: true, visaFree: false,
      visa: { stars: 4, ru: 'Бельгия ограничила выдачу туристических виз россиянам. Уточните у организаторов, подходит ли официальное студенческое приглашение.', en: 'Belgium has restricted tourist visas for Russians. Ask the organisers whether an official student invitation is accepted.' },
      guide: { type: 'closed', where: bi('Бельгия ограничила выдачу краткосрочных туристических виз гражданам РФ. Проверьте актуальные исключения для студенческих поездок в VFS Global или посольстве Бельгии в Москве.', 'Belgium has restricted short-stay tourist visas for Russian citizens. Check current student exceptions with VFS Global or the Belgian embassy in Moscow.'), note: bi('Уточните у организаторов, подходит ли официальное приглашение университета.', 'Ask the organisers whether an official university invitation is accepted.'), links: [['Посольство Бельгии', 'https://russia.diplomatie.belgium.be/'], ['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Bosnia and Herzegovina': {
      code: 'ba', ru: 'Босния и Герцеговина', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Виза не нужна. Безвизовое пребывание для граждан РФ — до 30 дней в течение 60-дневного периода.', 'No visa needed. Russian citizens can stay visa-free for up to 30 days within a 60-day period.'), note: bi('Понадобятся загранпаспорт, обратный билет, подтверждение жилья и страховка.', 'You will need a passport, return ticket, proof of accommodation and travel insurance.'), links: [] }
    },
    'Bulgaria': {
      code: 'bg', ru: 'Болгария', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Болгария входит в Шенген и выдаёт визы россиянам через VFS Global. Подавать документы лучше за 4–8 недель.', en: 'Bulgaria is in Schengen and issues visas to Russians via VFS Global. Apply 4–8 weeks ahead.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург и Москва: визовый центр VFS Global (консульский округ Генерального консульства Болгарии в СПб или посольства в Москве).', 'Saint Petersburg and Moscow: VFS Global visa centre (Bulgarian Consulate General in St Petersburg or embassy in Moscow).'), note: bi('С 2024 года Болгария выдаёт шенгенские визы типа C. Потребуются приглашение, бронь жилья, билеты и страховка.', 'Bulgaria issues Schengen type C visas. You will need an invitation, accommodation booking, tickets and insurance.'), links: [['Посольство Болгарии', 'https://www.mfa.bg/embassies/russia'], ['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Croatia': {
      code: 'hr', ru: 'Хорватия', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Виза выдаётся, отказов около 6%. Нужны приглашение, страховка и подтверждение связей с Россией; запись на подачу лучше сделать заранее.', en: 'Visas are issued, refusal rate is about 6%. Invitation, insurance and proof of ties to Russia are needed; book the appointment early.' },
      guide: { type: 'schengen', where: bi('Документы принимает визовый центр Хорватии (VFS Global). Проверьте город подачи при записи: если в Санкт-Петербурге нет, выбирайте Москву.', 'Documents are taken by the Croatian visa centre (VFS Global). Check the city when booking: if Saint Petersburg is not offered, choose Moscow.'), note: bi('Хорватская виза при нескольких въездах даёт право ездить и в другие страны Шенгена.', 'A multi-entry Croatian visa also lets you travel to other Schengen countries.'), links: [['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Northern Cyprus': {
      code: 'cy', flag: 'nc', ru: 'Северный Кипр', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Для россиян обычно без визы. Прямых рейсов из России в Эрджан нет: летят с пересадкой в Турции, поэтому следите за правилами въезда в Турцию.', 'Usually visa-free for Russians. There are no direct flights from Russia to Ercan: you connect in Turkey, so follow Turkey\'s entry rules.'), note: bi('Проверьте условия перед вылетом, они могут меняться.', 'Check the conditions before departure, they can change.'), links: [] }
    },
    'Estonia': {
      code: 'ee', ru: 'Эстония', schengen: true, visaFree: false,
      visa: { stars: 5, ru: 'Эстония приостановила выдачу туристических виз россиянам, а граница сейчас закрыта. Поездка на это мероприятие практически невозможна.', en: 'Estonia has suspended tourist visas for Russians and the border is currently closed. Attending this event is practically impossible.' },
      guide: { type: 'closed', where: bi('Эстония приостановила выдачу туристических виз россиянам и ограничила въезд через границу. Очное участие обычно невозможно.', 'Estonia has suspended tourist visas for Russians and restricts border entry. In-person attendance is usually not possible.'), note: bi('Проверьте, предусмотрен ли онлайн-формат или другие мероприятия сети.', 'Check whether an online format or another network event is available.'), links: [] }
    },
    'Finland': {
      code: 'fi', ru: 'Финляндия', schengen: true, visaFree: false,
      visa: { stars: 5, ru: 'Финляндия ограничила выдачу туристических виз россиянам, сухопутная граница закрыта. Поездка на мероприятие практически невозможна.', en: 'Finland has restricted tourist visas for Russians and the land border is closed. Attending in person is practically impossible.' },
      guide: { type: 'closed', where: bi('Финляндия приостановила выдачу обычных туристических виз гражданам РФ, пункты пропуска на границе закрыты.', 'Finland has suspended routine tourist visas for Russian citizens and land border crossings are closed.'), note: bi('Уточните у организаторов, возможен ли онлайн-формат.', 'Check with the organisers whether an online option is available.'), links: [['Посольство Финляндии', 'https://finlandabroad.fi/web/rus/']] }
    },
    'France': {
      code: 'fr', ru: 'Франция', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Туристическая и студенческая виза выдаётся через VFS Global. Запись открывается слотами, планируйте подачу за 6–8 недель.', en: 'Tourist and student visas are issued via VFS Global. Appointment slots fill quickly; plan 6–8 weeks ahead.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург и Москва: анкета заполняется на France-Visas, подача документов через визовый центр VFS Global.', 'Saint Petersburg and Moscow: fill out the form on France-Visas and submit documents via VFS Global.'), note: bi('Франция остаётся одной из основных стран Шенгена, принимающих заявки от граждан РФ.', 'France remains one of the main Schengen countries accepting applications from Russian citizens.'), links: [['France-Visas', 'https://france-visas.gouv.fr/'], ['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Germany': {
      code: 'de', ru: 'Германия', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Виза выдаётся, но документы проверяют строго, отказов около 11%. Нужны приглашение, страховка и подтверждение связей с Россией.', en: 'Visas are issued but documents are checked strictly, refusal rate is about 11%. Invitation, insurance and proof of ties to Russia are needed.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург: Генеральное консульство Германии, документы принимает VFS Global. Если записи нет, смотрите Москву: посольство Германии и центр VFS.', 'Saint Petersburg: German Consulate General, documents are taken by VFS Global. If there are no slots, look at Moscow: the German embassy and the VFS centre.'), note: bi('Страховка должна быть от европейской компании. Понадобятся билеты туда и обратно и подтверждение жилья.', 'Insurance must come from a European company. You will need return tickets and accommodation proof.'), links: [['Посольство Германии', 'https://russland.diplo.de/'], ['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Greece': {
      code: 'gr', ru: 'Греция', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Виза выдаётся через визовый центр GVCW в Санкт-Петербурге и Москве. Обычно выдают под даты поездки, подавайте за 4–8 недель.', en: 'Visas are issued via GVCW in Saint Petersburg and Moscow. Usually issued for the trip dates; apply 4–8 weeks ahead.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург: Генеральное консульство Греции, подача через визовый центр GVCW. Москва: посольство Греции и центр GVCW.', 'Saint Petersburg: Greek Consulate General, applications through GVCW. Moscow: Greek embassy and GVCW.'), note: bi('Обычно выдают визу под даты поездки. Потребуются приглашение, выкупленные билеты, бронь жилья и страховка.', 'Visas are usually issued for the trip dates. You will need an invitation, paid tickets, accommodation proof and insurance.'), links: [['GVCW Russia', 'https://ru-gr.gvcworld.eu/']] }
    },
    'Hungary': {
      code: 'hu', ru: 'Венгрия', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Виза выдаётся через VFS Global в Санкт-Петербурге и Москве. Требуются выкупленные билеты, бронь жилья и приглашение.', en: 'Visas are issued via VFS Global in Saint Petersburg and Moscow. Paid tickets, accommodation proof and an invitation are needed.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург: Генеральное консульство Венгрии и визовый центр VFS Global. Москва: посольство Венгрии и VFS Global.', 'Saint Petersburg: Hungarian Consulate General and VFS Global. Moscow: Hungarian embassy and VFS Global.'), note: bi('Венгрия регулярно принимает заявки от граждан РФ; проверяйте требования к оплате жилья перед подачей.', 'Hungary regularly accepts applications from Russian citizens; check accommodation proof requirements before applying.'), links: [['Консульство Венгрии в СПб', 'https://szentpetervar.mfa.gov.hu/'], ['VFS Global', 'https://www.vfsglobal.com/']] }
    },
    'Italy': {
      code: 'it', ru: 'Италия', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Италия активно выдаёт шенгенские визы россиянам через визовый центр VMS. Подавайте за 4–8 недель до поездки.', en: 'Italy actively issues Schengen visas to Russians via VMS. Apply 4–8 weeks before your trip.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург и Москва: визовый центр Италии VMS (или Almaviva для регионов). В СПб работает отделение VMS на Казанской улице.', 'Saint Petersburg and Moscow: VMS Italy visa centre (or Almaviva for regions). VMS operates a centre in Saint Petersburg.'), note: bi('Потребуются билеты, подтверждение проживания, финансовая гарантия и справка из университета.', 'You will need tickets, accommodation booking, proof of funds and a university enrolment certificate.'), links: [['VMS Italy (СПб)', 'https://italy-vms.ru/']] }
    },
    'North Macedonia': {
      code: 'mk', ru: 'Северная Македония', schengen: false, visaFree: false,
      visa: { stars: 3, ru: 'Нужна национальная виза Северной Македонии (либо действующая многократная шенгенская виза типа C). Подача через посольство в Москве.', en: 'A North Macedonian national visa is required (or a valid multi-entry Schengen C visa). Apply via the embassy in Moscow.' },
      guide: { type: 'national', where: bi('Посольство Северной Македонии в Москве. Если у вас уже есть действующая многократная шенгенская виза категории C, по ней обычно допускается краткосрочный въезд — сверьте правило перед поездкой.', 'Embassy of North Macedonia in Moscow. A valid multi-entry Schengen type C visa usually allows short-stay entry — verify current rules before travel.'), note: bi('Потребуется официальное приглашение принимающей локальной группы и страховка.', 'An official invitation from the host Local Group and travel insurance are required.'), links: [['МИД Северной Македонии', 'https://www.mfa.gov.mk/']] }
    },
    'Netherlands': {
      code: 'nl', ru: 'Нидерланды', schengen: true, visaFree: false,
      visa: { stars: 4, ru: 'Обычные туристические визы для россиян Нидерланды сейчас почти не выдают, отказов около 12%. Нужно заранее уточнить в визовом центре, подойдёт ли приглашение на мероприятие.', en: 'The Netherlands has largely restricted routine tourist visas for Russians, refusal rate is about 12%. Check with the visa centre in advance whether an event invitation is accepted.' },
      guide: { type: 'closed', where: bi('Нидерланды сейчас не выдают туристические визы россиянам. Спросите у организаторов, возможно ли приглашение по другой категории, и при необходимости рассмотрите другую страну.', 'The Netherlands does not currently issue tourist visas to Russians. Ask the organisers whether an invitation in another category is possible and consider another country if needed.'), note: bi('Правила могут измениться, проверьте на сайте посольства.', 'Rules may change, check the embassy site.'), links: [] }
    },
    'Norway': {
      code: 'no', ru: 'Норвегия', schengen: true, visaFree: false,
      visa: { stars: 5, ru: 'Норвегия не выдаёт туристические визы россиянам, а сухопутная граница закрыта. Уточните у организаторов, возможен ли альтернативный вариант.', en: 'Norway does not issue tourist visas to Russians and the land border is closed. Check with the organisers whether an alternative is possible.' },
      guide: { type: 'closed', where: bi('Норвегия не выдаёт туристические визы россиянам, а сухопутная граница с Россией закрыта. Заезд через другую страну Шенгена всё равно требует визы.', 'Norway does not issue tourist visas to Russians and the land border with Russia is closed. Entering via another Schengen country still requires a visa.'), note: bi('Уточните у организаторов, возможен ли альтернативный вариант.', 'Ask the organisers whether an alternative is possible.'), links: [] }
    },
    'Poland': {
      code: 'pl', ru: 'Польша', schengen: true, visaFree: false,
      visa: { stars: 5, ru: 'Польша сейчас не выдаёт россиянам туристические визы и ограничивает въезд. Поездка на это мероприятие практически невозможна.', en: 'Poland currently does not issue tourist visas to Russians and restricts entry. Attending this event is practically impossible.' },
      guide: { type: 'closed', where: bi('Польша закрыта для въезда россиян по туристическим целям. Поехать на мероприятие обычно не получится.', 'Poland is closed to tourist entry for Russians. Going to the event is usually not possible.'), note: bi('Проверьте, нет ли онлайн-формата.', 'Check whether there is an online format.'), links: [] }
    },
    'Portugal': {
      code: 'pt', ru: 'Португалия', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Туристическая виза выдаётся, отказов около 3%. Обычно дают одноразовую визу, записаться на подачу лучше за 4–8 недель.', en: 'Tourist visas are issued, refusal rate is about 3%. Usually a single-entry visa; book the appointment 4–8 weeks ahead.' },
      guide: { type: 'schengen', where: bi('Визовый центр BLS Portugal работает в Москве и Санкт-Петербурге. Краткосрочные визы идут через посольство в Москве, иногда нужно письменное подтверждение от консульского отдела.', 'The BLS Portugal visa centre works in Moscow and Saint Petersburg. Short-term visas go through the embassy in Moscow, and sometimes a written confirmation from the consular department is needed first.'), note: bi('Условия меняются, перед записью прочитайте FAQ на сайте BLS.', 'Conditions change, so read the FAQ on the BLS site before booking.'), links: [['BLS Portugal', 'https://blsportugalrussia.ru/faq.php']] }
    },
    'Romania': {
      code: 'ro', ru: 'Румыния', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Румыния входит в Шенген и принимает заявки через портал eVisa и консульство в Санкт-Петербурге или Москве. Планируйте подачу заранее.', en: 'Romania is in Schengen and accepts applications via eVisa and its consulate in Saint Petersburg or Moscow. Apply well ahead.' },
      guide: { type: 'schengen', where: bi('Анкету подают онлайн на портале eVisa МИД Румынии, затем личная подача в Генеральном консульстве в Санкт-Петербурге или посольстве в Москве.', 'Submit the application online on Romania\'s MFA eVisa portal, followed by an in-person appointment in Saint Petersburg or Moscow.'), note: bi('Понадобятся приглашение от принимающей локальной группы, билеты, бронь жилья и страховка.', 'You will need an invitation from the host Local Group, tickets, accommodation booking and insurance.'), links: [['Romania eVisa', 'https://eviza.mae.ro/']] }
    },
    'Russia': {
      code: 'ru', ru: 'Россия', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Поездка по России — виза не нужна.', 'Domestic trip within Russia — no visa needed.'), note: bi('Достаточно внутреннего паспорта РФ.', 'A domestic Russian ID is sufficient.'), links: [] }
    },
    'Serbia': {
      code: 'rs', ru: 'Сербия', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Виза не нужна. Граждане РФ могут находиться в Сербии без визы до 30 дней.', 'No visa needed. Russian citizens can stay in Serbia visa-free for up to 30 days.'), note: bi('Обязательна регистрация по месту пребывания («белый картон») в течение 24 часов после приезда — обычно оформляет отель или хост.', 'Registration at your address ("beli karton") is required within 24 hours of arrival — usually handled by the hotel or host.'), links: [['Посольство Сербии', 'https://moskva.mfa.gov.rs/']] }
    },
    'Spain': {
      code: 'es', ru: 'Испания', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Виза выдаётся, отказов около 7%. Обычно одноразовая; запись на подачу лучше сделать за 4–8 недель.', en: 'Visas are issued, refusal rate is about 7%. Usually single-entry; book the appointment 4–8 weeks ahead.' },
      guide: { type: 'schengen', where: bi('Санкт-Петербург: Генеральное консульство Испании, заявки через визовый центр BLS. Москва: посольство Испании и BLS.', 'Saint Petersburg: Spanish Consulate General, applications through the BLS visa centre. Moscow: Spanish embassy and BLS.'), note: bi('Заявку удобно начать онлайн. При хорошей визовой истории иногда дают многолетнюю визу.', 'It is convenient to start the application online. With a good visa history a multi-year visa is sometimes issued.'), links: [['Консульство в СПб', 'https://www.exteriores.gob.es/Consulados/sanpetersburgo/ru/ServiciosConsulares/Paginas/Consular/Visados-Schengen.aspx'], ['BLS Spain', 'https://www.spain-vac.ru/']] }
    },
    'Sweden': {
      code: 'se', ru: 'Швеция', schengen: true, visaFree: false,
      visa: { stars: 3, ru: 'Виза выдаётся, но с проверкой документов; отказов около 8%. Нужны приглашение, страховка и подтверждение связей с Россией. Подавайте заранее.', en: 'Visas are issued but documents are checked; refusal rate is about 8%. Invitation, insurance and proof of ties to Russia are needed. Apply early.' },
      guide: { type: 'schengen', where: bi('Подавайте в посольство Швеции в Москве. Уточните на сайте посольства, принимают ли заявки в Санкт-Петербурге; если нет, планируйте поездку в Москву.', 'Apply at the Swedish embassy in Moscow. Check on the embassy site whether Saint Petersburg takes applications; if not, plan a trip to Moscow.'), note: bi('Запись и правила смотрите на сайте посольства.', 'See the embassy site for booking and rules.'), links: [['Посольство Швеции', 'https://www.swedenabroad.se/ru/embassies/russia-moscow/']] }
    },
    'Switzerland': {
      code: 'ch', ru: 'Швейцария', schengen: true, visaFree: false,
      visa: { stars: 2, ru: 'Виза выдаётся, отказов около 5%. Обычно одноразовая; нужно приглашение и подтверждение жилья, подавайте заранее.', en: 'Visas are issued, refusal rate is about 5%. Usually single-entry; invitation and proof of accommodation needed, apply early.' },
      guide: { type: 'schengen', where: bi('Подавайте через посольство Швейцарии в Москве и его визовый центр. Уточните на сайте посольства, принимают ли документы в Санкт-Петербурге.', 'Apply through the Swiss embassy in Moscow and its visa centre. Check on the embassy site whether documents are accepted in Saint Petersburg.'), note: bi('Процент отказов у Швейцарии относительно низкий.', 'Switzerland\'s refusal rate is relatively low.'), links: [['Посольство Швейцарии', 'https://www.eda.admin.ch/moscow']] }
    },
    'Turkey': {
      code: 'tr', ru: 'Турция', schengen: false, visaFree: true,
      visa: null,
      guide: { type: 'free', where: bi('Виза не нужна. Для россиян безвизовое пребывание обычно до 60 дней.', 'No visa needed. Russians can usually stay up to 60 days without a visa.'), note: bi('Нужны загранпаспорт, обратный билет и бронь жилья. Страховку лучше оформить заранее.', 'You need a passport, a return ticket and an accommodation booking. Better to arrange insurance beforehand.'), links: [['МИД Турции', 'https://www.mfa.gov.tr/']] }
    },
    'Ukraine': {
      code: 'ua', ru: 'Украина', schengen: false, visaFree: false,
      visa: { stars: 5, ru: 'Въезд для граждан РФ закрыт, прямое авиасообщение отсутствует.', en: 'Entry for Russian citizens is restricted and there are no commercial flights.' },
      guide: { type: 'closed', where: bi('Въезд для граждан РФ ограничен, коммерческое авиасообщение отсутствует.', 'Entry for Russian citizens is restricted and commercial flights are suspended.'), note: bi('Очное участие невозможно; проверяйте онлайн-мероприятия сети.', 'In-person attendance is not possible; check online network events.'), links: [] }
    }
  };

  // Additional airport hubs referenced by non-airport LG cities
  const hubs = {
    bru: { name: bi('Брюссель', 'Brussels'), lat: 50.9014, lng: 4.4844 },
    ath: { name: bi('Афины', 'Athens'), lat: 37.9364, lng: 23.9445 },
    skg: { name: bi('Салоники', 'Thessaloniki'), lat: 40.5197, lng: 22.9709 },
    lys: { name: bi('Лион', 'Lyon'), lat: 45.7256, lng: 5.0811 },
    haj: { name: bi('Ганновер', 'Hanover'), lat: 52.4611, lng: 9.6850 },
    fco: { name: bi('Рим', 'Rome'), lat: 41.8003, lng: 12.2389 },
    suf: { name: bi('Ламеция-Терме', 'Lamezia Terme'), lat: 38.9054, lng: 16.2423 },
    cta: { name: bi('Катания', 'Catania'), lat: 37.4668, lng: 15.0664 },
    clj: { name: bi('Клуж-Напока', 'Cluj-Napoca'), lat: 46.7852, lng: 23.6862 },
    cph: { name: bi('Копенгаген', 'Copenhagen'), lat: 55.6180, lng: 12.6560 }
  };

  // All 78 ESTIEM LGs (grouped into 74 unique cities) + 5 recurring event destinations
  // [ru, en, countryEn, iata, lat, lng, hub?, ground?, wiki?, aliases?]
  const places = {
    // Austria
    graz:       ['Грац', 'Graz', 'Austria', 'GRZ', 47.0707, 15.4395, null, null, 'Graz'],
    vienna:     ['Вена', 'Vienna', 'Austria', 'VIE', 48.2082, 16.3738, null, null, 'Vienna', ['wien']],
    badgastein: ['Бад-Гастайн', 'Bad Gastein', 'Austria', 'SZG', 47.1167, 13.1333, 'szg', 'train', 'Bad_Gastein'],
    // Azerbaijan
    baku:       ['Баку', 'Baku', 'Azerbaijan', 'GYD', 40.4093, 49.8671, null, null, 'Baku', ['baki']],
    // Belgium
    brussels:   ['Брюссель', 'Brussels', 'Belgium', 'BRU', 50.8503, 4.3517, null, null, 'Brussels', ['bruxelles', 'brussel']],
    liege:      ['Льеж', 'Liège', 'Belgium', 'BRU', 50.6326, 5.5797, 'bru', 'train', 'Liège', ['liege', 'luik']],
    // Bosnia and Herzegovina
    sarajevo:   ['Сараево', 'Sarajevo', 'Bosnia and Herzegovina', 'SJJ', 43.8563, 18.4131, null, null, 'Sarajevo'],
    // Bulgaria
    sofia:      ['София', 'Sofia', 'Bulgaria', 'SOF', 42.6977, 23.3219, null, null, 'Sofia'],
    // Croatia
    zagreb:     ['Загреб', 'Zagreb', 'Croatia', 'ZAG', 45.8150, 15.9819, null, null, 'Zagreb'],
    split:      ['Сплит', 'Split', 'Croatia', 'SPU', 43.5081, 16.4402, null, null, 'Split,_Croatia'],
    // Northern Cyprus
    famagusta:  ['Фамагуста', 'Famagusta', 'Northern Cyprus', 'ECN', 35.1250, 33.9400, null, null, 'Famagusta', ['gazimagusa', 'magusa']],
    // Estonia
    tallinn:    ['Таллин', 'Tallinn', 'Estonia', 'TLL', 59.4370, 24.7536, null, null, 'Tallinn'],
    // Finland
    helsinki:     ['Хельсинки', 'Helsinki', 'Finland', 'HEL', 60.1699, 24.9384, null, null, 'Helsinki', ['espoo', 'otaniemi', 'aalto']],
    lappeenranta: ['Лаппеэнранта', 'Lappeenranta', 'Finland', 'HEL', 61.0587, 28.1887, 'hel', 'train', 'Lappeenranta'],
    oulu:         ['Оулу', 'Oulu', 'Finland', 'OUL', 65.0121, 25.4651, null, null, 'Oulu_Cathedral'],
    tampere:      ['Тампере', 'Tampere', 'Finland', 'HEL', 61.4978, 23.7610, 'hel', 'train', 'Tammerkoski'],
    vaasa:        ['Вааса', 'Vaasa', 'Finland', 'VAA', 63.0951, 21.6165, null, null, 'Replot_Bridge'],
    // France
    auvergne:   ['Овернь (Клермон-Ферран)', 'Auvergne', 'France', 'LYS', 45.7772, 3.0870, 'lys', 'train', 'Clermont-Ferrand', ['clermont ferrand', 'clermont-ferrand', 'clermont']],
    grenoble:   ['Гренобль', 'Grenoble', 'France', 'LYS', 45.1885, 5.7245, 'lys', 'train', 'Grenoble'],
    lyon:       ['Лион', 'Lyon', 'France', 'LYS', 45.7640, 4.8357, null, null, 'Lyon'],
    // Germany
    aachen:         ['Аахен', 'Aachen', 'Germany', 'DUS', 50.7753, 6.0839, 'dus', 'train', 'Aachen'],
    berlin:         ['Берлин', 'Berlin', 'Germany', 'BER', 52.5200, 13.4050, null, null, 'Berlin'],
    braunschweig:   ['Брауншвейг', 'Braunschweig', 'Germany', 'HAJ', 52.2689, 10.5268, 'haj', 'train', 'Braunschweig', ['brunswick']],
    bremen:         ['Бремен', 'Bremen', 'Germany', 'BRE', 53.0793, 8.8017, null, null, 'Bremen'],
    cologne:        ['Кёльн', 'Cologne', 'Germany', 'CGN', 50.9375, 6.9603, null, null, 'Cologne', ['koln', 'koeln']],
    darmstadt:      ['Дармштадт', 'Darmstadt', 'Germany', 'FRA', 49.8728, 8.6512, 'fra', 'train', 'Darmstadt'],
    dortmund:       ['Дортмунд', 'Dortmund', 'Germany', 'DUS', 51.5136, 7.4653, 'dus', 'train', 'Dortmund'],
    dresden:        ['Дрезден', 'Dresden', 'Germany', 'DRS', 51.0504, 13.7373, null, null, 'Dresden'],
    hamburg:        ['Гамбург', 'Hamburg', 'Germany', 'HAM', 53.5511, 9.9937, null, null, 'Hamburg'],
    ilmenau:        ['Ильменау', 'Ilmenau', 'Germany', 'FRA', 50.6869, 10.9141, 'fra', 'train', 'Ilmenau'],
    kaiserslautern: ['Кайзерслаутерн', 'Kaiserslautern', 'Germany', 'FRA', 49.4401, 7.7491, 'fra', 'train', 'Kaiserslautern'],
    karlsruhe:      ['Карлсруэ', 'Karlsruhe', 'Germany', 'FRA', 49.0069, 8.4037, 'fra', 'train', 'Karlsruhe'],
    munich:         ['Мюнхен', 'Munich', 'Germany', 'MUC', 48.1351, 11.5820, null, null, 'Munich', ['munchen', 'muenchen']],
    paderborn:      ['Падерборн', 'Paderborn', 'Germany', 'DUS', 51.7189, 8.7544, 'dus', 'train', 'Paderborn'],
    siegen:         ['Зиген', 'Siegen', 'Germany', 'CGN', 50.8748, 8.0243, 'cgn', 'train', 'Siegen'],
    // Greece
    piraeus:    ['Пирей', 'Piraeus', 'Greece', 'ATH', 37.9420, 23.6465, 'ath', 'bus', 'Port_of_Piraeus', ['athens', 'athina', 'piraieus']],
    xanthi:     ['Ксанти', 'Xanthi', 'Greece', 'SKG', 41.1350, 24.8880, 'skg', 'bus', 'Xanthi'],
    // Hungary
    budapest:   ['Будапешт', 'Budapest', 'Hungary', 'BUD', 47.4979, 19.0402, null, null, 'Budapest'],
    // Italy
    calabria:   ['Калабрия (Ренде)', 'Calabria', 'Italy', 'SUF', 39.3330, 16.1830, 'suf', 'bus', 'Rende', ['rende', 'cosenza', 'arcavacata']],
    cassino:    ['Кассино', 'Cassino', 'Italy', 'FCO', 41.4900, 13.8300, 'fco', 'train', 'Cassino'],
    messina:    ['Мессина', 'Messina', 'Italy', 'CTA', 38.1938, 15.5540, 'cta', 'train', 'Messina'],
    // North Macedonia
    skopje:     ['Скопье', 'Skopje', 'North Macedonia', 'SKP', 41.9973, 21.4280, null, null, 'Skopje'],
    // Netherlands
    delft:      ['Делфт', 'Delft', 'Netherlands', 'AMS', 52.0116, 4.3571, 'ams', 'train', 'Delft'],
    eindhoven:  ['Эйндховен', 'Eindhoven', 'Netherlands', 'EIN', 51.4416, 5.4697, null, null, 'Eindhoven'],
    groningen:  ['Гронинген', 'Groningen', 'Netherlands', 'AMS', 53.2194, 6.5665, 'ams', 'train', 'Groningen_(city)'],
    // Norway
    trondheim:  ['Тронхейм', 'Trondheim', 'Norway', 'TRD', 63.4305, 10.3951, null, null, 'Trondheim', ['oppdal']],
    bergen:     ['Берген', 'Bergen', 'Norway', 'BGO', 60.3913, 5.3221, null, null, 'Bergen'],
    // Poland
    krakow:     ['Краков', 'Kraków', 'Poland', 'KRK', 50.0647, 19.9450, null, null, 'Kraków', ['krakow', 'cracow']],
    warsaw:     ['Варшава', 'Warsaw', 'Poland', 'WAW', 52.2297, 21.0122, null, null, 'Warsaw', ['warszawa']],
    // Portugal
    aveiro:     ['Авейру', 'Aveiro', 'Portugal', 'OPO', 40.6405, -8.6538, 'opo', 'train', 'Aveiro,_Portugal'],
    coimbra:    ['Коимбра', 'Coimbra', 'Portugal', 'OPO', 40.2033, -8.4103, 'opo', 'train', 'Coimbra'],
    lisbon:     ['Лиссабон', 'Lisbon', 'Portugal', 'LIS', 38.7223, -9.1393, null, null, 'Lisbon', ['lisboa']],
    minho:      ['Минью (Брага)', 'Minho', 'Portugal', 'OPO', 41.5454, -8.4265, 'opo', 'train', 'Braga', ['braga', 'guimaraes']],
    porto:      ['Порту', 'Porto', 'Portugal', 'OPO', 41.1579, -8.6291, null, null, 'Porto', ['oporto']],
    // Romania
    bucharest:  ['Бухарест', 'Bucharest', 'Romania', 'OTP', 44.4268, 26.1025, null, null, 'Bucharest', ['bucuresti']],
    sibiu:      ['Сибиу', 'Sibiu', 'Romania', 'SBZ', 45.7983, 24.1256, null, null, 'Sibiu'],
    targumures: ['Тыргу-Муреш', 'Târgu Mureș', 'Romania', 'CLJ', 46.5425, 24.5575, 'clj', 'bus', 'Târgu_Mureș', ['targu mures', 'tirgu mures', 'mures']],
    // Russia (domestic — no international IST/BEG flight routing)
    moscow:     ['Москва', 'Moscow', 'Russia', 'MOW', 55.7558, 37.6173, null, null, 'Moscow', ['moskva']],
    spb:        ['Санкт-Петербург', 'Saint Petersburg', 'Russia', 'LED', 59.9311, 30.3609, null, null, 'Saint_Petersburg', ['st petersburg', 'st. petersburg', 'saint-petersburg', 'spb']],
    // Serbia
    belgrade:   ['Белград', 'Belgrade', 'Serbia', 'BEG', 44.7866, 20.4489, null, null, 'Belgrade', ['beograd']],
    novisad:    ['Нови-Сад', 'Novi Sad', 'Serbia', 'BEG', 45.2671, 19.8335, 'beg', 'train', 'Novi_Sad', ['novi sad']],
    nis:        ['Ниш', 'Niš', 'Serbia', 'BEG', 43.3209, 21.8958, 'beg', 'bus', 'Niš', ['nis']],
    // Spain
    barcelona:  ['Барселона', 'Barcelona', 'Spain', 'BCN', 41.3874, 2.1686, null, null, 'Barcelona', ['terrassa']],
    cartagena:  ['Картахена', 'Cartagena', 'Spain', 'MAD', 37.6257, -0.9966, 'mad', 'bus', 'Cartagena,_Spain'],
    lamanga:    ['Ла-Манга', 'La Manga', 'Spain', 'MAD', 37.6600, -0.7200, 'mad', 'bus', 'La_Manga', ['la manga']],
    madrid:     ['Мадрид', 'Madrid', 'Spain', 'MAD', 40.4168, -3.7038, null, null, 'Madrid'],
    seville:    ['Севилья', 'Seville', 'Spain', 'SVQ', 37.3891, -5.9845, null, null, 'Seville', ['sevilla']],
    // Switzerland
    zurich:     ['Цюрих', 'Zurich', 'Switzerland', 'ZRH', 47.3769, 8.5417, null, null, 'Zürich', ['zuerich']],
    davos:      ['Давос', 'Davos', 'Switzerland', 'ZRH', 46.8027, 9.8360, 'zrh', 'train', 'Davos'],
    // Sweden
    gothenburg: ['Гётеборг', 'Gothenburg', 'Sweden', 'GOT', 57.7089, 11.9746, null, null, 'Gothenburg', ['goteborg', 'harryda', 'harra']],
    linkoping:  ['Линчёпинг', 'Linköping', 'Sweden', 'ARN', 58.4108, 15.6214, 'arn', 'train', 'Linköping', ['linkoping']],
    lulea:      ['Лулео', 'Luleå', 'Sweden', 'LLA', 65.5848, 22.1547, null, null, 'Luleå', ['lulea', 'northernmost']],
    lund:       ['Лунд', 'Lund', 'Sweden', 'CPH', 55.7047, 13.1910, 'cph', 'train', 'Lund'],
    stockholm:  ['Стокгольм', 'Stockholm', 'Sweden', 'ARN', 59.3293, 18.0686, null, null, 'Stockholm'],
    karlstad:   ['Карлстад', 'Karlstad', 'Sweden', 'ARN', 59.3793, 13.5036, 'arn', 'train', 'Karlstad'],
    // Turkey
    ankara:     ['Анкара', 'Ankara', 'Turkey', 'ESB', 39.9334, 32.8597, null, null, 'Ankara', ['ankara bilkent', 'ankara metu', 'bilkent', 'metu']],
    istanbul:   ['Стамбул', 'Istanbul', 'Turkey', 'IST', 41.0082, 28.9784, null, null, 'Istanbul', ['istanbul bogazici', 'istanbul itu', 'istanbul yildiz', 'bogazici', 'yildiz']],
    izmir:      ['Измир', 'İzmir', 'Turkey', 'ADB', 38.4237, 27.1428, null, null, 'İzmir', ['izmir deu', 'izmir economy']],
    // Ukraine (no commercial air routing)
    kyiv:       ['Киев', 'Kyiv', 'Ukraine', 'IEV', 50.4501, 30.5234, null, null, 'Kyiv', ['kiev']]
  };

  function norm(s) {
    return String(s || '')
      .replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/ł/g, 'l').replace(/Ł/g, 'L')
      .replace(/ø/g, 'o').replace(/Ø/g, 'O').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-zа-яё0-9]+/g, ' ').trim();
  }

  function isNonTravelPlace(place) {
    const p = norm(place);
    return /^(?:online|remote|virtual|webinar|anywhere|everywhere|worldwide|all over europe|europe|tbd|tba)$/.test(p);
  }

  function autoRoutes(key, countryEn, hub, ground) {
    if (countryEn === 'Russia' || countryEn === 'Ukraine') return null;
    if (key === 'istanbul') return { ist: [], beg: [['beg', '$', 'air']] };
    if (key === 'belgrade') return { ist: [['ist', '$', 'air']], beg: [] };
    const make = via => hub
      ? (hub === via ? [[hub, '$', ground || 'train']] : [[via, hub, 'air'], [hub, '$', ground || 'train']])
      : [[via, '$', 'air']];
    return { ist: make('ist'), beg: make('beg') };
  }

  function buildCatalog(base) {
    const allHubs = { ...(base?.hubs || {}), ...hubs };
    const allCities = {};
    const allRoutes = { ...(base?.cityRoutes || {}) };
    const localCityPhotos = {
      aveiro: 'img/groups/aveiro.webp',
      porto: 'img/groups/porto.webp',
      tallinn: 'img/groups/tallinn.webp',
      famagusta: 'img/lg/famagusta.jpg'
    };
    const tints = ['#2f6f8f', '#285e4a', '#3a6ea5', '#6b5a3e', '#2f5d7c', '#9c3b2e', '#7a3b3b', '#c9822b'];
    let idx = 0;

    for (const [key, row] of Object.entries(places)) {
      const [ru, en, countryEn, iata, lat, lng, hub, ground, wiki] = row;
      const ctry = countries[countryEn];
      const existing = base?.cities?.[key];
      allCities[key] = {
        key,
        name: existing?.name || bi(ru, en),
        country: bi(ctry.ru, countryEn),
        flag: ctry.flag || ctry.code,
        iata: existing?.iata || iata,
        lat: existing?.lat ?? lat,
        lng: existing?.lng ?? lng,
        schengen: ctry.schengen,
        visaFree: ctry.visaFree,
        visa: existing?.visa || ctry.visa || undefined,
        photo: localCityPhotos[key] || (existing?.photo && existing.photo !== 'img/cities/' + key + '.jpg' ? existing.photo : ''),
        wiki: wiki || existing?.wiki || en,
        tint: existing?.tint || tints[idx++ % tints.length]
      };
      if (!allRoutes[key]) {
        const gen = autoRoutes(key, countryEn, hub, ground);
        if (gen) allRoutes[key] = gen;
      }
    }

    // Also keep any custom cities from base not listed above
    for (const [key, c] of Object.entries(base?.cities || {})) {
      if (!allCities[key]) allCities[key] = { key, ...c };
    }

    return { cities: allCities, cityRoutes: allRoutes, hubs: allHubs };
  }

  // Alias index for fast smart matching
  const aliasMap = new Map();
  for (const [key, row] of Object.entries(places)) {
    const [ru, en, , , , , , , , aliases] = row;
    const forms = [key, ru, en, ...(aliases || [])];
    for (const f of forms) {
      const n = norm(f);
      if (n && !aliasMap.has(n)) aliasMap.set(n, key);
    }
  }
  const aliasKeys = [...aliasMap.keys()].sort((a, b) => b.length - a.length);

  function km(lat1, lng1, lat2, lng2) {
    const R = Math.PI / 180, dLa = (lat2 - lat1) * R, dLo = (lng2 - lng1) * R;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(lat1 * R) * Math.cos(lat2 * R) * Math.sin(dLo / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  }

  function lookupText(text) {
    if (!text) return null;
    const full = norm(text);
    if (!full) return null;
    if (aliasMap.has(full)) return aliasMap.get(full);
    // Split segments (before/after parentheses, commas, dashes, slashes)
    const stripped = text.replace(/\([^)]*\)/g, ' ');
    const segments = [stripped, ...stripped.split(/[,;/|–—-]+/)];
    for (const seg of segments) {
      const n = norm(seg);
      if (n && aliasMap.has(n)) return aliasMap.get(n);
    }
    // Whole-word token containment (longest alias first)
    const padded = ' ' + full + ' ';
    for (const alias of aliasKeys) {
      if (alias.length >= 4 && padded.includes(' ' + alias + ' ')) return aliasMap.get(alias);
    }
    return null;
  }

  function matchCity(place, lg, gps) {
    if (isNonTravelPlace(place)) return null;
    const byPlace = lookupText(place);
    if (byPlace) return byPlace;
    const byLg = lookupText(lg);
    if (byLg) return byLg;
    if (Array.isArray(gps) && gps.length === 2 && Number.isFinite(gps[0] + gps[1])) {
      let best = null, bestKm = 120;
      for (const [key, row] of Object.entries(places)) {
        const d = km(gps[0], gps[1], row[4], row[5]);
        if (d < bestKm) { bestKm = d; best = key; }
      }
      if (best) return best;
    }
    return null;
  }

  function visaCountries() {
    const out = {};
    for (const [name, c] of Object.entries(countries)) {
      if (c.guide) out[name] = c.guide;
    }
    return out;
  }

  // All valid international destination IATA codes for Travelpayouts fare API
  const destinationSet = new Set();
  for (const [, row] of Object.entries(places)) {
    const countryEn = row[2], iata = row[3], hub = row[6];
    if (countryEn === 'Russia' || countryEn === 'Ukraine') continue;
    if (iata) destinationSet.add(iata.toUpperCase());
    if (hub) destinationSet.add(hub.toUpperCase());
  }
  for (const code of ['IST', 'BEG', 'MAD', 'DUS', 'CGN', 'ZRH', 'DRS', 'SZG', 'VIE', 'TLL', 'OPO', 'BRU', 'EIN', 'AMS', 'SVQ', 'HAM', 'ECN', 'LCA', 'WAW', 'LLA', 'ZAG', 'TRD', 'ATH', 'SPU', 'GOT', 'MUC', 'FRA', 'HEL', 'ARN', 'OSL']) {
    destinationSet.add(code);
  }

  const api = { countries, hubs, places, buildCatalog, matchCity, isNonTravelPlace, visaCountries, destinations: [...destinationSet].sort(), norm };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ESTIEM_CATALOG = api;
})(globalThis);
