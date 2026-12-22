import {cached,get,iso,json} from '../../server/data.mjs';

const officialURL = 'https://www.cbr.ru/scripts/XML_daily.asp';
const mirrorURL = 'https://www.cbr-xml-daily.ru/daily_json.js';

export function readCbrXml(xml, now = Date.now()) {
  const date = xml.match(/<ValCurs\b[^>]*\bDate="(\d{2})\.(\d{2})\.(\d{4})"/);
  const eur = [...xml.matchAll(/<Valute\b[^>]*>([\s\S]*?)<\/Valute>/g)]
    .find(row => /<CharCode>\s*EUR\s*<\/CharCode>/.test(row[1]))?.[1];
  if (!date || !eur) throw Error('EUR not present');
  const value = Number(eur.match(/<Value>([^<]+)<\/Value>/)?.[1].trim().replace(',', '.'));
  const nominal = Number(eur.match(/<Nominal>([^<]+)<\/Nominal>/)?.[1].trim());
  return verified(value / nominal, date[3] + '-' + date[2] + '-' + date[1], now);
}

function verified(eurRub, date, now = Date.now()) {
  const effective = iso(date);
  const age = now - Date.parse(effective);
  if (!effective || eurRub < 20 || eurRub > 400 || !Number.isFinite(eurRub) ||
      age > 18 * 86400000 || age < -2 * 86400000) throw Error('Invalid EUR rate');
  return {eurRub, date: effective};
}

async function load() {
  try {
    return {...readCbrXml(await (await get(officialURL, {}, 4800)).text()), source: 'cbr'};
  } catch {
    const payload = await (await get(mirrorURL, {}, 4800)).json();
    const eur = payload?.Valute?.EUR;
    return {...verified(eur?.Value / eur?.Nominal, payload?.Date), source: 'cbr-mirror'};
  }
}

export default async function rate(req) {
  if (req.method !== 'GET') return json({}, 405);
  try {
    return json(await cached('EUR-RUB', 30 * 60000, load), 200, 1800);
  } catch {
    return json({status: 'unavailable'}, 503);
  }
}

