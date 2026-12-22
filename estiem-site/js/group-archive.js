// Local meetings from the reports and presentations of LG Saint Petersburg.
(function(root) {
  const bi=(ru,en=ru)=>({ru,en});
  const local=[
    ['2025-02-28','На формальной встрече обсуждали изменения в системе баллов ARS и поездку на Balkan Motivational Weekend в Кушичи.','Members discussed changes to the Activity Rating System and a trip to the Balkan Motivational Weekend in Kušići.'],
    ['2025-09-26','В программе сентябрьской встречи была презентация о выпускниках ESTIEM и сообществе Alumni.','The September meeting included a presentation on ESTIEM graduates and the Alumni network.'],
    ['2025-10-31','Участники разобрали правила группы, а затем выбрали лучшие костюмы на Хэллоуин.','Members reviewed the group’s rules and voted for their favourite Halloween costumes.'],
    ['2026-02-20','Петербургской группе исполнилось 33 года. Участники и выпускники вернулись в атмосферу 2016-го с играми на знакомство и Versus Battle.','The group turned 33. Students and alumni revisited 2016 with icebreakers and a Versus Battle.'],
    ['2026-04-04','Онлайн-тренинг петербургской группы о работе Local Responsible.','An online training session on the role of the Local Responsible.'],
    ['2026-04-22','Как передать проект следующей команде? На тренинге разбирали структуру Best Practice Document, от целей и сроков до интервью и выводов организаторов.','How do you hand over a project? The group explored the structure of a Best Practice Document, from goals and timelines to interviews and lessons learned.'],
    ['2026-05-22','Трёхдневный выезд петербургской группы с командными занятиями и тренингами.','The Saint Petersburg group spent three days together at a retreat with training and team activities.','2026-05-24',bi('Летний College','Summer College')],
    ['2026-06-06','На июньском собрании группа подвела итоги работы и провела выборы Local Responsible. Этот участник связывает группу с международной сетью.','At the June assembly the group reviewed its work and held elections for Local Responsible, the link to the international network.'],
    ['2026-10-10','В октябрьском командном квизе один из раундов посвятили музыке.','The October team quiz included a music round.'],
    ['2026-11-14','Команды решали бизнес-кейсы на соревновании TIMES. Подготовительные тренинги прошли 6, 8, 9 и 12 ноября.','Teams took on business cases at TIMES after training sessions on 6, 8, 9 and 12 November.'],
    ['2026-11-18','Онлайн-телемост о студенческой программе Work & Travel USA.','An online discussion about the Work & Travel USA student programme.'],
    ['2026-11-30','Встреча для участников, которым интересно попробовать себя в правлении локальной группы.','A session for members interested in serving on the local board.'],
    ['2026-12-04','В программу трёхдневного выезда вошли занятия LG Spirit и ESTIEM Spirit, а также школа правления Board School.','The three-day retreat included workshops on LG Spirit and ESTIEM Spirit as well as Board School.'],
    ['2026-12-08','Участники разбирали, как рассказывать истории с учётом аудитории и как это влияет на репутацию.','A workshop on tailoring stories to an audience and how storytelling shapes reputation.'],
    ['2026-12-19','Зимнее отчётно-выборное собрание. В повестке были отчёты правления, вопросы участников и выборы на следующий срок.','The winter assembly included board reports, questions from members and elections for the next term.']
  ];
  function merge(original){
    const out=original.filter(e=>!e.portalId).map(e=>({...e}));
    for(const [start,ru,en,end,title] of local){
      let e=out.find(x=>x.start===start);
      if(!e){e={start,title:bi('Формальная встреча','Formal Meeting')};out.push(e)}
      if(title)e.title=title;
      if(end)e.end=end;
      e.archive='local';e.desc=bi(ru,en);
      if(start==='2026-04-04')e.place=bi('Онлайн','Online');
      if(e.popup)e.popup={...e.popup,note:e.desc};
    }
    return out;
  }
  if(typeof module!=='undefined')module.exports={merge};else root.GroupArchive={merge};
})(globalThis);
