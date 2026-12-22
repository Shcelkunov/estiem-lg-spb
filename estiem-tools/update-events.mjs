import fs from 'node:fs/promises';
import {events} from '../server/data.mjs';
import {trends} from '../server/prices.mjs';
const save=(name,variable,data)=>fs.writeFile(new URL('../estiem-site/js/'+name+'.js',import.meta.url),
  'window.'+variable+' = '+JSON.stringify(data,null,2)+';\n');
try {
  const feed=await events();
  await save('events','EVENT_FEED',feed);
  console.log('ESTIEM:',feed.events.length);
  await import('./make_ics.js');
} catch {
  console.error('Не удалось обновить календарь ESTIEM. Проверьте подключение.');
  process.exitCode=1;
}
try {
  const pricing=await trends();
  if(Object.keys(pricing.pairs).length===4) {
    await save('prices','PRICE_TRENDS',pricing);
    console.log('Обновлены месячные ориентиры для четырёх направлений.');
  } else console.log('Неполные данные по ценам. Сохранён предыдущий снимок.');
}catch {console.log('Сохранены предыдущие ориентиры цен.')}
