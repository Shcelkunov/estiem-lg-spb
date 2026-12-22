/* =====================================================================
   ИТОГИ ГОДА («Wrapped»). ЭТОТ ФАЙЛ ТЫ МЕНЯЕШЬ САМ.
   Все цифры и имена ниже примерные, замени их на настоящие.
   Слайды показываются сверху вниз; ненужный слайд просто удали (целый блок { ... },),
   а любой слайд можно скопировать и вставить в другое место.
   Тексты на двух языках: ru — по-русски, en — по-английски.

   Типы слайдов (type):
     intro   — обложка: год и подзаголовок
     stat    — крупные цифры: подпись, текст, число, текст, число (любое количество пар)
     bars    — столбики (соцсети и т.п.)
     quote   — «главная фраза» с цифрой (лучший пост)
     award   — награда: категория, эмодзи, победитель, подпись
     text    — просто заголовок и текст
     outro   — финал с кнопками соцсетей
   Фоны (bg): g1 зелёный, g2 розовый, g3 салатовый, g4 жёлтый, g5 фиолетовый,
              g6 оранжевый, g7 голубой, g8 лаймовый
   ===================================================================== */
window.SITE.wrapped = {
  year: 2026,

  /* Музыка на фон. Положи свободный от авторских прав файл в папку audio/ и впиши путь, например "audio/wrapped.mp3".
     Пусто ("") — музыки не будет. */
  music: "",
  musicVolume: 0.5,

  /* сколько секунд показывается один слайд (0 — листать только вручную) */
  seconds: 6.5,

  slides: [
    { type: "intro", bg: "g1",
      text: { ru: "Твой год в ESTIEM Санкт-Петербург. Листай.", en: "Your year in ESTIEM Saint Petersburg. Swipe through." } },

    { type: "stat", bg: "g2", kicker: { ru: "Просмотры в соцсетях", en: "Social media views" },
      items: [
        { text: { ru: "Публикаций и роликов в выборке", en: "Posts and videos in the sample" }, n: 90, size: "huge" },
        { text: { ru: "Сумма просмотров этих публикаций", en: "Combined views on these posts" }, n: 59465, size: "big" }
      ] },

    { type: "bars", bg: "g3", kicker: { ru: "Просмотры в соцсетях по площадкам", en: "Social media views by platform" },
      items: [ { name: "Telegram", n: 35047 }, { name: "Instagram", n: 15243 }, { name: "TikTok", n: 1907 }, { name: "ВКонтакте", n: 7268 } ] },

    { type: "attendance", bg: "g2", kicker: { ru: "События, которые посетила локалка", en: "Events attended by the local group" } },

    { type: "quote", bg: "g4", kicker: { ru: "Самый просматриваемый пост в выборке", en: "Most viewed post in the sample" },
      title: { ru: "Пост о наборе во ВКонтакте", en: "The VK recruitment post" },
      n: 3848, unit: { ru: "просмотров", en: "views" } },

    { type: "award", bg: "g5", cat: { ru: "Нерпа года", en: "Seal of the year" }, emoji: "🦭",
      winner: { ru: "Карина Лосянская", en: "Karina Losyanskaya" },
      text: { ru: "За самый нерпистый вклад в жизнь группы.", en: "For the sealiest contribution to the group." } },

    { type: "award", bg: "g6", cat: { ru: "Фраза года", en: "Quote of the year" }, emoji: "💬",
      winner: { ru: "«Успеем до дедлайна»", en: "“We’ll make the deadline”" },
      text: { ru: "Сказано на одном из собраний. Записано навсегда.", en: "Said at one of the meetings. Recorded forever." } },

    { type: "award", bg: "g7", cat: { ru: "Самый частый гость", en: "Most frequent guest" }, emoji: "☕",
      winner: { ru: "Игорь Синяк", en: "Igor Sinyak" },
      text: { ru: "Был на всех встречах и ни разу не опоздал (почти).", en: "Came to every meeting and was never late (almost)." } },

    { type: "award", bg: "g8", cat: { ru: "Мем года", en: "Meme of the year" }, emoji: "😂",
      winner: { ru: "Вероника Романова", en: "Veronique Romanova" },
      text: { ru: "Разошёлся по всем чатам группы.", en: "Spread through all the group's chats." } },

    { type: "outro", bg: "g1",
      title: { ru: "Спасибо, что ты с нами!", en: "Thanks for being with us!" },
      text: { ru: "Увидимся в новом сезоне. Подписывайся, чтобы не пропустить.", en: "See you next season. Follow us to stay in the loop." } }
  ]
};
