// Portal IDs are permanent. Keep the site's artwork and existing deep links when dates change.
// Automatically maps any new event from api.estiem.org to the 77-LG catalog, auto-routes, and 26-country visas.
(function(root) {
  const catalog = typeof require === 'function' ? require('./catalog.js') : root.ESTIEM_CATALOG;
  const both=(ru,en=ru)=>({ru,en});
  const free=both('Бесплатно','Free');
  const entries={
    7021:['language-buddy','В паре с участником из другой страны вы выбираете язык и договариваетесь о регулярной практике. Для регистрации нужна анкета на портале.','Choose a language and practise regularly with a partner abroad. The portal links to the required form.'],
    7093:['alumni-istanbul','Встреча студентов и выпускников в стамбульской мейхане в 20:00 по местному времени. Адрес сообщат после регистрации.','Students and alumni meet at a meyhane at 20:00 local time. Organisers will share the address after registration.'],
    7092:['alumni-cartagena','Испанский завтрак, прогулка по центру Картахены и порту, а затем тапас с выпускниками. Время и точку встречи уточнят организаторы.','Meet alumni for breakfast, a walk around Cartagena’s centre and harbour, and tapas. The meeting point and time will follow.'],
    7070:['zagreb-paderborn','Участники LG Zagreb проведут новогоднюю неделю в гостях у LG Paderborn. Условия участия в обмене уточняйте у своей группы.','LG Paderborn hosts LG Zagreb over New Year. Check exchange eligibility with your local group.'],
    7071:['silvexitus','Новогодняя ночь в Падерборне с играми, музыкой и участниками региональных групп ESTIEM.','New Year’s Eve in Paderborn with games, music and fellow ESTIEMers.'],
    7043:['peak-saw-xviii','В Давосе проживание, питание и ски-пасс входят во взнос. Для участников от 26 лет взнос составляет 625 €. Прокат снаряжения и уроки оплачиваются отдельно.','Accommodation, meals and a ski pass are included. The fee for ages 26 and up is €625. Equipment rental and lessons cost extra.'],
    7054:['lss-dresden','На курсе Lean Six Sigma в Дрездене участники учатся находить причины ошибок, оценивать риски и улучшать процессы.','Learn to spot risks, identify the causes of errors and improve processes on this Lean Six Sigma course.'],
    6986:['alumni-skiing','Лыжная неделя для выпускников в Бад-Гастайне. Участники вместе готовят завтраки и ужины. Ски-пасс и прокат оплачиваются отдельно.','Alumni ski week in Bad Gastein. The group prepares breakfast and dinner together. Ski passes and rentals cost extra.'],
    7057:['societal-impact','Как использовать опыт руководства и связи в ESTIEM для общественных проектов в Европе. Онлайн-дискуссия с 17:30 до 19:30 CET.','An online discussion on bringing ESTIEM leadership experience and networks into civic projects in Europe, 17:30–19:30 CET.'],
    7076:['iem-ai-webinar','Участники IEM Academy покажут, как используют ИИ-агентов в проектах. На портале указано 14 января, 19:00–20:30 CET, на афише 13 января. Сверьте дату с организаторами.','IEM Academy members demonstrate AI agents in their projects. The portal lists 14 January, 19:00–20:30 CET. The poster says 13 January. Check with the organisers.'],
    7080:['europe3d-estonia','Как Эстония перешла к цифровым госуслугам и чем живёт Таллин зимой? Шесть дней о политике, экономике и культуре страны. Формы для участников ESTIEM и гостей различаются.','Explore Estonia’s digital services, politics, economy and culture over six winter days. ESTIEM members and external guests use separate forms.'],
    7064:['peak-partner-program','Онлайн-программа PEAK для тех, кто хочет закрепить новую привычку. Сформулируйте цель и обсуждайте прогресс с напарником.','Set a personal goal, build a habit and check in with a partner during this online PEAK programme.'],
    7098:['education-forum','На форуме в Порту студенты обсудят, как менять программы IEM вместе с университетами. Привезите пример из своего вуза для работы в группе.','Work with other students in Porto on improving IEM degrees with universities. Bring an example from your own programme.','porto','FORUM'],
    7099:['members-forum','LG Liège приглашает участников ESTIEM на шестидневный форум в Бельгии.','LG Liège welcomes ESTIEM members to a six-day forum in Belgium.','liege','FORUM'],
    7059:['carnaval-activity-week','Карнавальная неделя с LG Eindhoven. Чтобы организаторы рассмотрели заявку, зарегистрируйтесь на портале и заполните форму из описания.','Celebrate carnival with LG Eindhoven. Apply on the portal and complete the separate form in the event description.'],
    7048:['alumni-karneval-cologne','Удлинённые выходные в Кёльне для выпускников. Вместе с местными участниками вы увидите карнавальные шествия и примерите костюмы.','An alumni weekend in Cologne with local carnival traditions, costumes and street parades.'],
    7088:['tampere-visits-seville','Студенты из Тампере приезжают в Севилью по обмену между локальными группами. Уточните у организаторов, кто может присоединиться.','A local group exchange between Tampere and Seville. Contact the organisers about eligibility.'],
    7089:['activities-coordination-meeting','Рабочая встреча команд, которые организуют мероприятия ESTIEM. Принимает LG Hamburg.','LG Hamburg hosts the teams coordinating ESTIEM activities.'],
    7083:['four-seas-recom','Координационная встреча групп региона Four Seas в Фамагусте. Организаторы просят заполнить анкету и подать заявку на портале.','Four Seas groups meet in Famagusta. Complete both the form in the description and the portal application.'],
    7096:['nerd-cartagena','Команды IT, аналитики, управления знаниями, HR и финансов обсудят совместные проекты. Присоединиться могут и участники вне этих команд.','IT, analytics, knowledge management, HR and finance teams work on shared projects. Interested members outside these teams can join.','cartagena','CoM'],
    7079:['estiem-college','С правлением ESTIEM вы обсудите стратегию сети. Центральный бюджет покрывает взнос 120 €. При поздней отмене его могут удержать. Обязательна анкета.','Discuss network strategy with the Board. Central ESTIEM covers the €120 fee, but late cancellation may incur a charge. Complete the required form.'],
    7094:['danubian-horizon','Тренинг для членов правлений локальных групп Danubian и Horizon. Добавьте мотивационное письмо к заявке на портале.','A training event for local boards in the Danubian and Horizon regions. Include a motivation letter in your portal application.'],
    7078:['peak-breaking-ice','Лыжи, коньки и забег по замёрзшему морю в Лулео. Участие в забеге оплачивается отдельно, от 25 до 75 € в зависимости от дистанции.','Ski, skate and run on the frozen sea in Luleå. Race entry costs an extra €25 to €75 depending on distance.'],
    7101:['product-zagreb','На курсе в Загребе вы узнаете, как выявлять потребности пользователей и выбирать функции для разработки. Нужны и заявка на портале, и отдельная анкета.','Learn to identify user needs and prioritise features in Zagreb. Complete both the portal application and the separate form.','zagreb','PM'],
    7103:['instructor-kickstart','Две трёхчасовые онлайн-встречи по субботам для преподавателей Lean Six Sigma. Вы потренируетесь объяснять сложные темы и вовлекать группу.','Two three-hour Saturday workshops for Lean Six Sigma instructors on explaining difficult topics and involving the group.','','LSS'],
    7090:['trondheim-hygge','Неделя в Норвегии сочетает поездку в горный Оппдал со знакомством со студенческой жизнью Тронхейма. К заявке нужна анкета.','Combine a mountain stay in Oppdal with student life in Trondheim. Submit the additional application form.'],
    7086:['leaders-weekend','Мотивационные выходные для лидеров ESTIEM в Лулео. В описании мероприятия есть обязательная короткая анкета.','A motivational weekend for ESTIEM leaders hosted by LG Luleå. Submit the short form on the event page.'],
    7065:['consultiem-cm','Рабочая встреча ConsultIEM в Эйндховене. Команда развивает студенческий консалтинг через проекты с компаниями и практические занятия.','Plan ConsultIEM projects and practical consulting training with the team in Eindhoven.'],
    7100:['alterra-piraeus','LG Piraeus принимает пятидневную координационную встречу локальных групп региона Alterra в Греции.','LG Piraeus hosts a five-day coordination meeting for local groups in the Alterra region of Greece.','piraeus','RECOM'],
    7081:['iem-workflow','Онлайн-занятие IEM Academy об использовании ИИ в повседневных рабочих процессах. Ссылку на участие уточняйте на портале.','An online IEM Academy session about using AI in day-to-day workflows. Check the event page for access details.'],
    7095:['solaris-recom','Встреча региона Solaris в университетском городе Коимбра. Пять дней совместной работы и знакомства с португальскими студенческими традициями.','Five days of regional work and Portuguese student traditions in the university city of Coimbra.'],
    7051:['alumni-osterlauf','Выпускники встретятся в Падерборне накануне пасхального забега. Сам забег состоится в субботу, 27 марта.','Meet fellow alumni in Paderborn ahead of the Easter road race on Saturday, 27 March.'],
    7104:['danubian-dresden','LG Dresden принимает региональную встречу Danubian. Сверьте программу и условия участия с организаторами перед покупкой билетов.','LG Dresden hosts the Danubian regional meeting. Check the schedule and eligibility with the organisers before booking.','dresden','RECOM'],
    7061:['wings-for-life','Благотворительный забег Wings for Life. Вы выбираете дистанцию и бежите в своём городе вместе с другими участниками по всей Европе.','Join the Wings for Life charity run in your own city alongside runners across Europe.'],
    7082:['alumni-la-manga','Выпускники соберутся на побережье Ла-Манга рядом с Картахеной. В программу входит официальное собрание ESTIEM Alumni.','Join alumni in La Manga near Cartagena for four days on the Mediterranean, including the ESTIEM Alumni Council Meeting.','lamanga','ALM'],
    7102:['alumni-split','Неделя на яхтах у островов Далмации. Опыт не требуется. Марину рядом со Сплитом уточнят позже. Итоговая сумма зависит от размера экипажа и местных расходов.','Spend a week sailing the Dalmatian islands. Beginners are welcome. The marina near Split and the final group costs are still to be confirmed.','split','ALM']
  };
  const history={
    'eos':[7058,20,both('Онлайн-школа Event Quality Committee для организаторов мероприятий ESTIEM.','An online event planning school run by the Event Quality Committee.')],
    'hanseatic':[7024,20,both('Региональная встреча Hanseatic прошла в Хэрюде рядом с Гётеборгом.','The Hanseatic region met in Härryda, near Gothenburg.')],
    'alumni-munich':[7084,30,both('Выпускники ESTIEM встретились на рождественской ярмарке в Мюнхене.','ESTIEM alumni gathered at a Christmas market in Munich.')],
    'lgx-zagreb':[7087,16,both('LG Zagreb принимала участников из Лаппеенранты и Гамбурга на шестидневном обмене в Хорватии.','LG Zagreb hosted members from Lappeenranta and Hamburg for a six-day exchange in Croatia.')],
    'alumni-hamburg':[7085,40,both('Рождественская встреча в Гамбурге объединила студентов, выпускников и их близких.','The Hamburg Christmas gathering welcomed students, alumni, friends and families.')],
  };
  const types={
    1:'cultural', 2:'central', 3:'academic', 4:'academic', 5:'personal', 6:'other',
    7:'central', 8:'personal', 9:'exchange', 10:'cultural', 11:'academic', 12:'alumni',
    13:'cultural', 15:'academic', 16:'alumni', 18:'academic', 22:'alumni', 24:'personal', 27:'regional'
  };
  function inferTag(typeId, name) {
    if (types[typeId]) return types[typeId];
    if (/\bpeak\b|brain\s*trainer|summer academy|winter academy/i.test(name)) return 'personal';
    if (/\btimes\b|\blss\b|lean six sigma|vision|business\s*booster|academy/i.test(name)) return 'academic';
    if (/alumni/i.test(name)) return 'alumni';
    if (/council meeting|\bcm\b|college|coordination/i.test(name)) return 'central';
    if (/recom|regional/i.test(name)) return 'regional';
    if (/\blgx\b|visits|exchange/i.test(name)) return 'exchange';
    if (/europe\s*3d|activity week|culture|language/i.test(name)) return 'cultural';
    return 'other';
  }
  function inferBadge(typeId, name, online) {
    if (typeId === 24 || /\bpeak\b/i.test(name)) return 'PEAK';
    if (typeId === 15 || /\blss\b|lean six sigma/i.test(name)) return 'LSS';
    if (typeId === 4 || /\btimes\b/i.test(name)) return 'TIMES';
    if (typeId === 1 || /europe\s*3d/i.test(name)) return 'EU3D';
    if (typeId === 9 || /\blgx\b/i.test(name)) return 'LGX';
    if (typeId === 27 || /recom/i.test(name)) return 'RECOM';
    if (typeId === 2 || /council meeting/i.test(name)) return 'CM';
    if (typeId === 12 || typeId === 16 || typeId === 22 || /alumni/i.test(name)) return 'ALM';
    if (typeId === 10 || /activity week/i.test(name)) return 'AW';
    if (online) return 'ONLINE';
    return 'ESTIEM';
  }
  const safeCover = u => typeof u === 'string' && /^https:\/\/estiem\.blob\.core\.windows\.net\/[^\s?#]+$/i.test(u) ? u : '';
  const isExcluded = r => r?.groupId === 41 || /(?:\x75\x6b\x72\x61\x69\x6e|\x6b\x79\x69\x76|\x6b\x69\x65\x76|\u0443\u043a\u0440\u0430\u0438\u043d|\u043a\u0438\u0435\u0432)/i.test([r?.name, r?.place, r?.lg].join(' '));

  function build(base,feed,today) {
    const { cities, cityRoutes, hubs } = catalog.buildCatalog(base);
    const visa = base.visa
      ? { ...base.visa, countries: { ...catalog.visaCountries(), ...(base.visa.countries || {}) } }
      : { updated: '2026', steps: [], countries: catalog.visaCountries() };
    const snapshotFeed = root.EVENT_FEED || root.window?.EVENT_FEED;
    const details = root.EVENT_DETAILS || root.window?.EVENT_DETAILS;
    const snapshot=new Map((snapshotFeed?.events||[]).map(e=>[e.id,e]));
    const existing=new Map(base.events.filter(Boolean).map(e=>[e.id,e]));
    const records=feed.events.filter(r=>!isExcluded(r)).map(r=>{
      const [slug,ru,en,location,type]=entries[r.id]||[];
      const old=existing.get(slug)||{};
      const online=/^online$/i.test(r.place);
      const matched = online ? null : catalog.matchCity(r.place, r.lg, r.gps);
      const city = online ? null : (location || old.city || matched || null);
      const fee=online?0:(r.fee??(r.id===7079?0:null));
      const feeText=online?free:r.id===7043 && fee===525 ? both('525 € до 25 лет включительно, с 26 лет 625 €','€525 up to age 25, €625 for ages 26 and over') : r.id===7102 && fee ? both('Около '+fee+' €','About €'+fee) : fee===null?both('Не указан','Not specified'):both(fee+' €','€'+fee);
      const placeText=online ? both('Онлайн','Online') : city?cities[city].name : both(r.id===7061?'Вся Европа':r.place,r.place);
      const cover = safeCover(r.cover || snapshot.get(r.id)?.cover);
      const logo=details?.[r.id]?.photos?.[0] || cover || old.logo || 'img/brand/estiem-green.png';
      const fallbackDesc = r.excerpt
        ? both(r.excerpt, r.excerpt)
        : both('Проверьте условия участия и дополнительные формы на портале ESTIEM.','Check the ESTIEM portal for the programme and eligibility.');
      return {
        id:slug||'portal-'+r.id, portalId:r.id,
        max:r.max||snapshot.get(r.id)?.max,
        registered:r.registered||snapshot.get(r.id)?.registered||null,
        cancel:r.cancel||snapshot.get(r.id)?.cancel,
        city, online, placeText, logo, cover: cover || undefined,
        tag:inferTag(r.type, r.name),
        type:type||old.type||inferBadge(r.type, r.name, online),
        status:'ok', title:both(r.name), dates:{start:r.start,end:r.end}, fee, feeText,
        desc:ru?both(ru,en):fallbackDesc,
        descAuto: !ru && !!r.excerpt,
        org:r.lg?'LG '+r.lg:old.org||'',
        opens:r.opens, deadline:r.deadline,
        link:'https://my.estiem.org/event/'+r.id+'/'
      };
    });
    const ids=new Set(records.map(e=>e.id));
    const past=base.events.filter(e=>e&&!ids.has(e.id)&&e.dates?.end&&e.dates.end<today).map(e=>{
      const item=history[e.id];
      if(!item)return e;
      const [portalId,max,desc]=item;
      return {...e,portalId,max,desc,logo:'img/portal/'+portalId+'.webp',link:'https://my.estiem.org/event/'+portalId+'/',
        placeText:e.city?cities[e.city]?.name:both('Онлайн','Online')};
    });
    const proposed=base.events.filter(e=>e&&!e.dates?.start && !records.some(r=>r.title.en.toLowerCase()===e.title.en.toLowerCase()))
      .map(e=>({...e,logo:e.logo==='img/events/cm.png'?'img/brand/estiem-green.png':e.logo,link:'https://my.estiem.org/events'}));
    return {events:[...records,...past,...proposed].map(e=>e.online?{...e,fee:0,feeText:free}:e),cities,cityRoutes,hubs,visa,updated:feed.updated};
  }
  if(typeof module!=='undefined')module.exports={build};else root.Portal={build};
})(globalThis);
