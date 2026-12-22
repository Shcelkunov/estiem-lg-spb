import fs from 'node:fs/promises';
import {events, get, excerpt} from '../server/data.mjs';
import {trends} from '../server/prices.mjs';
import catalog from '../estiem-site/js/catalog.js';

const BLOB_RE = /^https:\/\/estiem\.blob\.core\.windows\.net\/[^\s?#]+$/i;
const save = (name, variable, data) => fs.writeFile(
  new URL('../estiem-site/js/' + name + '.js', import.meta.url),
  'window.' + variable + ' = ' + JSON.stringify(data, null, 2) + ';\n'
);

async function enrichNewEvents(list) {
  globalThis.window = globalThis.window || {};
  try { await import('../estiem-site/js/event-details.js'); } catch {}
  const details = globalThis.window.EVENT_DETAILS || {};
  const needCover = e => !details[e.id]?.photos?.length;
  const needExcerpt = e => !e.excerpt && !details[e.id]?.note;
  const targets = list.filter(e => needCover(e) || needExcerpt(e));
  let covers = 0, excerpts = 0;
  for (let i = 0; i < targets.length; i += 6) {
    await Promise.all(targets.slice(i, i + 6).map(async e => {
      const tasks = [];
      if (needCover(e)) {
        const lgId = Number.isSafeInteger(e.groupId) ? e.groupId : 0;
        tasks.push(
          get(`https://api.estiem.org/api/files/eventhead/${e.id}?lgId=${lgId}&resolution=bg`, {}, 4500)
            .then(r => r.json())
            .then(data => {
              const url = (data?.imageUrls || []).find(s => typeof s === 'string' && BLOB_RE.test(s));
              if (url) { e.cover = url; covers++; }
            }).catch(() => {})
        );
      }
      if (needExcerpt(e)) {
        tasks.push(
          get(`https://api.estiem.org/api/events/${e.id}`, {}, 4500)
            .then(r => r.json())
            .then(row => {
              const text = excerpt(row?.description);
              if (text) { e.excerpt = text; excerpts++; }
            }).catch(() => {})
        );
      }
      await Promise.all(tasks);
    }));
  }
  return { covers, excerpts };
}

try {
  const feed = await events();
  const { covers, excerpts } = await enrichNewEvents(feed.events);
  const mapped = feed.events.filter(e => !/^online$/i.test(e.place) && catalog.matchCity(e.place, e.lg, e.gps)).length;
  const online = feed.events.filter(e => /^online$/i.test(e.place)).length;
  await save('events', 'EVENT_FEED', feed);
  console.log(`ESTIEM: ${feed.events.length} events (${mapped} mapped to city, ${online} online, ${covers} covers, ${excerpts} excerpts)`);
  await import('./make_ics.js');
} catch (err) {
  console.error('Не удалось обновить календарь ESTIEM. Проверьте подключение.', err?.message || '');
  process.exitCode = 1;
}

try {
  const pricing = await trends();
  if (Object.keys(pricing.pairs).length === 4) {
    await save('prices', 'PRICE_TRENDS', pricing);
    console.log('Обновлены месячные ориентиры для четырёх направлений.');
  } else console.log('Неполные данные по ценам. Сохранён предыдущий снимок.');
} catch {
  console.log('Сохранены предыдущие ориентиры цен.');
}
