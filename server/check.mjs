// Local checks. No credentials or external requests required.
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {normalize} from './data.mjs';
import {schedule,updated} from './calendar-data.mjs';
import subscription from '../netlify/functions/calendar.mjs';
import {readCbrXml} from '../netlify/functions/rate.mjs';
import assistant from '../netlify/functions/assistant.mjs';
import { verifyTelegramPayload, signSessionToken, verifySessionToken } from '../netlify/functions/auth-telegram.mjs';
import crypto from 'node:crypto';
import group from '../estiem-site/js/group-archive.js';
globalThis.window={};
await import('../estiem-site/js/data.js');
await import('../estiem-site/js/guide.js');
await import('../estiem-site/js/media.js');
await import('../estiem-site/js/events.js');
await import('../estiem-site/js/event-details.js');
const local=window.SITE;
const fallback=window.EVENT_FEED;
import portal from '../estiem-site/js/portal.js';
import catalog from '../estiem-site/js/catalog.js';
import calendar from '../estiem-site/js/calendar.js';
import fares from '../netlify/functions/fares.mjs';
import {bestFare,validate,quote} from './prices.mjs';
const plus=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
const trip={to:'OPO',mode:'return',depart:plus(30),back:plus(35)};
const settings=q=>new URLSearchParams(q);
assert.deepEqual(validate(settings(trip)),trip);
for(const invalid of [{to:'XYZ'},{depart:'2027-02-30'},{back:plus(5)},{depart:plus(-5)},{mode:'other'}])assert.equal(validate(settings({...trip,...invalid})),null);
assert.equal((await fares(new Request('http://localhost/?to=XYZ'))).status,400);
assert.equal((await quote(trip,'')).status,'estimate');
const sample={origin:'LED',destination:'OPO',price:34000,departure_at:trip.depart+'T09:10:00+03:00',return_at:trip.back};
const results={success:true,currency:'rub',data:[sample,{...sample,price:1,return_at:plus(34)},{...sample,price:2,expires_at:'2024-01-01'},{...sample,price:3,destination:'MAD'}]};
assert.equal(bestFare(results,'LED','OPO',trip.depart,trip.back),34000);
assert.equal(bestFare(results,'LED','OPO',trip.depart,null),null);
assert.equal(bestFare({...results,currency:'eur'},'LED','OPO',trip.depart,trip.back),null);
let partial=false;
globalThis.fetch=async (url,opts)=>{
  const u=new URL(url),p=u.searchParams;
  assert.equal(u.hostname,'api.travelpayouts.com');
  assert.equal(opts.headers['X-Access-Token'],'mock-only');
  assert(!u.search.includes('mock-only'));
  const origin=p.get('origin'),destination=p.get('destination');
  return Response.json({success:true,data:partial && destination==='VNO'?[]:[{origin,destination,
      departure_at:p.get('departure_at'),return_at:p.get('return_at'),price:origin==='LED'?26000:13000}]});
};
assert.equal((await quote(trip,'mock-only')).rub,26000);
assert.equal((await quote({...trip,mode:'mixed'},'mock-only')).rub,39000);
partial=true;
assert.equal((await quote({...trip,mode:'mixed',to:'HAM'},'mock-only')).status,'partial');
const row={id:8119,name:'Future event',place:'Online',startDate:trip.depart,endDate:trip.back,adminUserId:10,email:'private',description:'secret',participationFee:50};
const sanitized=normalize([row,row]);
assert.equal(sanitized.events.length,1);
assert(!JSON.stringify(sanitized).includes('private'));
assert(!JSON.stringify(sanitized).includes('secret'));
const newEvent=portal.build(local,sanitized,plus(0)).events[0];
assert(newEvent.online && newEvent.fee===0 && newEvent.feeText.ru==='Бесплатно' && newEvent.feeText.en==='Free' && newEvent.link.endsWith('/8119/'));
// Exercise every origin and both outward routings against the two return corridors.
globalThis.location={protocol:'file:'};
await import('../estiem-site/js/fares.js');
const {Fares}=window;
const site=portal.build(local,fallback,plus(0));
let count=0;
for(const [key,routes] of Object.entries(site.cityRoutes)) {
  assert(site.cities[key], 'Route city missing from site.cities: ' + key);
  for(const [outbound,via] of Object.entries(local.transport)){
    const out=via.legs.concat(routes[outbound]);
    for(let i=0;i<out.length;i++){
      for(const node of out[i].slice(0,2))assert(node==='$'||site.hubs[node], 'Missing out hub ' + node + ' for ' + key);
      if(i>0)assert.equal(out[i][0],out[i-1][1], 'Discontinuous out route for ' + key);
    }
    const airport=out.filter(l=>l[2]==='air').at(-1)[1];
    const to=airport==='$'?site.cities[key].iata:airport.toUpperCase();
    for(const way of ['vno','gdn']){
      const back=Fares.returnPath(out,routes,way,local.returnRoutes);
      assert.equal(back[0][0],out.at(-1)[1],key);
      assert.deepEqual(back.slice(-2),local.returnRoutes[way].tail);
      for(let i=0;i<back.length;i++){
        for(const node of back[i].slice(0,2))assert(node==='$'||site.hubs[node], 'Missing back hub ' + node + ' for ' + key);
        if(i>0)assert.equal(back[i][0],back[i-1][1]);
      }
      const query=Fares.search({via:way,out:[{type:'air',b:{iata:to}}],back:back.map(x=>({type:x[2]}))},{dep:trip.depart, ret:trip.back,last:plus(36)});
      assert.deepEqual(validate(settings(query)),query,key+' '+outbound+' '+way);
      assert.equal(query.mode,way==='gdn'?'gdansk':key==='tallinn'?'outbound':'mixed');
      count++;
    }
  }
}
console.log('Checked',count,'return itineraries across',Object.keys(site.cityRoutes).length,'cities');
const gdansk={...trip,mode:'gdansk',last:plus(36)};
for(const last of [plus(34),'2027-02-30',plus(451),''])assert.equal(validate(settings({...gdansk,last})),null);
const calls=[];
let missing='';
globalThis.fetch=async(url,opts)=>{
  const p=new URL(url).searchParams, origin=p.get('origin'), destination=p.get('destination');
  assert.equal(opts.headers['X-Access-Token'],'mock-only');
  assert.equal(p.get('one_way'),'true');assert.equal(p.has('return_at'),false);
  calls.push([origin,destination,p.get('departure_at')]);
  return Response.json({success:true,data:origin===missing?[]:[{origin,destination,departure_at:p.get('departure_at'),price:origin==='LED'?21000:origin==='KGD'?6000:10000}]});
};
assert.equal((await quote(gdansk,'mock-only')).rub,37000);
assert.deepEqual(calls,[['LED','OPO',trip.depart],['OPO','GDN',trip.back],['KGD','LED',plus(36)]]);
calls.length=0;
assert.equal((await quote({...gdansk,to:'WAW'},'mock-only')).rub,27000);
assert.deepEqual(calls,[['LED','WAW',trip.depart],['KGD','LED',plus(36)]]);
missing='KGD';
const incomplete=await quote({...gdansk,last:plus(37)},'mock-only');
assert.equal(incomplete.status,'partial');
assert.deepEqual(incomplete.parts,{out:21000,back:10000,last:null});
const combined=Fares.splitFare({ground:50,air:{out:250,back:80,last:60}},incomplete,100);
assert.equal(combined.cost,420);
assert.deepEqual(combined.rows.map(x=>x.estimated),[false,false,true]);
missing='LED';
assert.equal((await quote({...trip,mode:'outbound',to:'TLL'},'mock-only')).status,'missing');

const {events}=portal.build(local,fallback,plus(0));
assert(!('schedule' in portal.build(local,sanitized,plus(0))));
assert.deepEqual(schedule,group.merge(local.schedule).sort((a,b)=>a.start.localeCompare(b.start)));
assert(schedule.every(e=>!e.portalId && e.archive!=='network' && !/^CM /.test(e.title.en)));
assert.equal(new Set(events.map(x=>x.id)).size,events.length);
assert(events.filter(e=>e.online).every(e=>e.fee===0 && e.feeText.ru==='Бесплатно' && e.feeText.en==='Free'));
assert(!schedule.some(e=>e.link?.includes('my.estiem.org/event/')));
assert.equal(schedule.filter(e=>e.archive==='local').length,15);
assert.equal(schedule.find(e=>e.start==='2026-05-22').end,'2026-05-24');
assert.equal(schedule.filter(e=>e.start==='2026-02-08').length,1);
assert.equal(schedule.find(e=>e.start==='2026-02-08').title.en,'Skiing informal meeting');
const {default:detail,excerpt}=await import('../netlify/functions/event.mjs');
assert.equal((await detail(new Request('http://localhost/?id=bad'))).status,400);
assert.equal(excerpt('Contact the group via hello@example.org to ask about the program.'),'');
assert.equal(excerpt('<p>Team members will meet to discuss the future of the local group.</p><p>https://example.org</p>'),'Team members will meet to discuss the future of the local group.');
const ics=calendar(schedule,'ru',updated);
assert.equal(await (await subscription(new Request('http://localhost/events.ics'))).text(),ics);
assert(!/my\.estiem\.org|estiem-spb-portal-|Council Meeting|CM Zlatibor|CM Boğaziçi/i.test(ics));
assert.equal(ics,await readFile(new URL('../estiem-site/events.ics',import.meta.url),'utf8'));
assert(ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
assert.equal(new Set(ics.match(/^UID:.+/gm)).size,schedule.length);

// Regression checks: data integrity, 77-LG & 26-country coverage, smart city matcher, synthetic live events, media files, holiday CBR window, assistant security.
assert(local.events.every(Boolean), 'SITE.events contains sparse holes');
assert(!local.network.some(c => c.c === 'ua' || /ukrain/i.test(c.en)), 'Excluded country should not appear in SITE.network');
assert(!site.cities.kyiv && !site.visa.countries.Ukraine, 'Excluded destination should not appear in catalog');
for (const city of Object.values(site.cities)) {
  assert(site.visa.countries[city.country.en], 'Missing visa guide for ' + city.country.en);
}
let lgChecked = 0;
for (const country of local.network) {
  assert(site.visa.countries[country.en], 'Missing network visa guide for ' + country.en);
  for (const [, en, lat, lng] of country.cities) {
    const key = catalog.matchCity(en, en, [lat, lng]);
    assert(key && site.cities[key], 'LG did not resolve to a catalog city: ' + en);
    if (country.en !== 'Russia') {
      assert(site.cityRoutes[key], 'Missing flight routes for international LG city: ' + key);
    } else {
      assert(!site.cityRoutes[key], 'Domestic city should not have IST/BEG routes: ' + key);
    }
    lgChecked++;
  }
}
assert.equal(lgChecked, 77, 'Expected 77 LGs in SITE.network');

// Smart matcher edge cases from real api.estiem.org payloads
assert.equal(catalog.matchCity('Bad Gastein, Austria', '', null), 'badgastein');
assert.equal(catalog.matchCity('Cologne, Germany', '', null), 'cologne');
assert.equal(catalog.matchCity('Split (region - exact marina TBD)', '', null), 'split');
assert.equal(catalog.matchCity('La Manga, Cartagena', '', null), 'lamanga');
assert.equal(catalog.matchCity('Northernmost LG AHA!', 'Lulea', [65.618, 22.14]), 'lulea');
assert.equal(catalog.matchCity('Davos', 'Darmstadt', [49.87, 8.65]), 'davos');
assert.equal(catalog.matchCity('All over Europe', 'Famagusta', [35.125, 33.94]), null);
assert.equal(catalog.matchCity('Online', 'Hamburg', [53.55, 9.99]), null);
assert.equal(catalog.matchCity('Secret Mountain Cabin', '', [41.2, -8.6]), 'porto');

// Synthetic brand-new events in cities never listed in data.js get full routing, visa, and Aviasales validation automatically
const syntheticRaw = [
  { id: 99001, name: 'TIMES Final Berlin', place: 'Berlin, Germany', localGroupName: 'Berlin', eventType: 4, startDate: trip.depart, endDate: trip.back, participationFee: 85, maxparticipants: 30, numRegisteredParticipants: 42, description: '<p>Teams from across Europe gather in Berlin for a week of case studies and company visits.</p>' },
  { id: 99002, name: 'Activity Week Budapest', place: 'Budapest', localGroupName: 'Budapest', eventType: 10, startDate: trip.depart, endDate: trip.back, participationFee: 70 },
  { id: 99003, name: 'Europe3D Serbia', place: 'Belgrade', localGroupName: 'Belgrade', eventType: 1, startDate: trip.depart, endDate: trip.back, participationFee: 60 },
  { id: 99004, name: 'Baku Vision', place: 'Baku, Azerbaijan', localGroupName: 'Baku', eventType: 3, startDate: trip.depart, endDate: trip.back, participationFee: 50 },
  { id: 99005, name: 'Lisbon Summer Academy', place: 'Lisboa', localGroupName: 'Lisbon', eventType: 5, startDate: trip.depart, endDate: trip.back, participationFee: 110 },
  { id: 99006, name: 'Skopje Exchange', place: 'Skopje', localGroupName: 'Skopje', eventType: 9, startDate: trip.depart, endDate: trip.back, participationFee: 45 },
  { id: 99007, name: 'Moscow Case Days', place: 'Moscow', localGroupName: 'Moscow', eventType: 3, startDate: trip.depart, endDate: trip.back, participationFee: 20 }
];
const synSite = portal.build(local, normalize(syntheticRaw), plus(0));
const synById = new Map(synSite.events.map(e => [e.portalId, e]));
assert.equal(synById.get(99001).city, 'berlin');
assert.equal(synById.get(99001).tag, 'academic');
assert.equal(synById.get(99001).registered, 42);
assert(synById.get(99001).descAuto && synById.get(99001).desc.en.includes('case studies'));
assert.equal(synById.get(99002).city, 'budapest');
assert.equal(synById.get(99003).city, 'belgrade');
assert.equal(synSite.cities.belgrade.visaFree, true);
assert.equal(synById.get(99004).city, 'baku');
assert.equal(synSite.cities.baku.visaFree, true);
assert.equal(synById.get(99005).city, 'lisbon');
assert.equal(synById.get(99006).city, 'skopje');
assert.equal(synSite.visa.countries['North Macedonia'].type, 'national');
assert.equal(synById.get(99007).city, 'moscow');
assert(!synSite.cityRoutes.moscow);
for (const pid of [99001, 99002, 99003, 99004, 99005, 99006]) {
  const key = synById.get(pid).city;
  assert(synSite.cityRoutes[key], 'Expected auto-route for ' + key);
  const to = synSite.cities[key].iata;
  assert.deepEqual(validate(settings({ ...trip, to })), { ...trip, to }, 'Expected Travelpayouts IATA support for ' + to);
}
const siteRoot = new URL('../estiem-site/', import.meta.url);
const mediaPaths = [
  ...(window.MEDIA.photos || []).map(x => x.src),
  ...(window.MEDIA.videos || []).map(x => x.src),
  ...(window.MEDIA.intro || []),
  ...(window.MEDIA.matthew?.src ? [window.MEDIA.matthew.src] : [])
];
for (const rel of mediaPaths) {
  await access(new URL(rel, siteRoot));
}
for (const c of local.network) {
  await access(new URL('passports/' + c.c + (c.c === 'gr' ? '.svg' : '.webp'), siteRoot));
}
for (const svg of ['contours.svg', 'journey.svg', 'planner.svg', 'partnership.svg', 'partners-hero.svg', 'committees.svg', 'guide-eu3d.svg', 'guide-lgx.svg', 'spb-bridges.svg', 'compass-stamp.svg']) {
  await access(new URL('img/brand/' + svg, siteRoot));
}
for (const [id, det] of Object.entries(window.EVENT_DETAILS || {})) {
  assert.equal(new Set(det.photos).size, det.photos.length, 'Duplicate photos in EVENT_DETAILS[' + id + ']');
  for (const rel of det.photos) await access(new URL(rel, siteRoot));
}
const sampleCbr = '<ValCurs Date="30.12.2026"><Valute><Nominal>1</Nominal><CharCode>EUR</CharCode><Value>98,50</Value></Valute></ValCurs>';
const holidayRate = readCbrXml(sampleCbr, Date.parse('2027-01-12T12:00:00Z'));
assert.equal(holidayRate.eurRub, 98.5);
assert.equal(holidayRate.date, '2026-12-30');
assert.throws(() => readCbrXml(sampleCbr, Date.parse('2027-01-20T12:00:00Z')));

const prevKey = process.env.OPENAI_API_KEY, prevLocal = process.env.ESTIEM_LOCAL_MODEL;
delete process.env.ESTIEM_LOCAL_MODEL;
process.env.OPENAI_API_KEY = 'test-key';
try {
  assert.equal((await assistant(new Request('https://estiem.example/.netlify/functions/assistant', {
    method: 'POST', headers: {'content-type': 'application/json', 'sec-fetch-site': 'cross-site'}, body: '{}'
  }))).status, 403);
  assert.equal((await assistant(new Request('https://estiem.example/.netlify/functions/assistant', {
    method: 'POST', headers: {'content-type': 'application/json'}, body: '{}'
  }))).status, 403);
  assert.equal((await assistant(new Request('https://estiem.example/.netlify/functions/assistant', {
    method: 'POST', headers: {'content-type': 'application/json', 'origin': 'https://estiem.example'}, body: '{bad'
  }))).status, 400);
} finally {
  if (prevKey === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = prevKey;
  if (prevLocal === undefined) delete process.env.ESTIEM_LOCAL_MODEL; else process.env.ESTIEM_LOCAL_MODEL = prevLocal;
}
// Telegram Login HMAC-SHA256 & Session Token checks
{
  const botToken = '123456:TEST_BOT_TOKEN_FOR_CHECK';
  const now = Math.floor(Date.now() / 1000);
  const fields = { id: 424242, first_name: 'Alex', username: 'alex_estiem', auth_date: now };
  const checkStr = Object.keys(fields).sort().map(k => `${k}=${fields[k]}`).join('\n');
  const secretKey = crypto.createHash('sha256').update(botToken).digest();
  const validHash = crypto.createHmac('sha256', secretKey).update(checkStr).digest('hex');
  assert.equal(verifyTelegramPayload({ ...fields, hash: validHash }, botToken, now).ok, true);
  assert.equal(verifyTelegramPayload({ ...fields, first_name: 'Evil', hash: validHash }, botToken, now).ok, false);
  assert.equal(verifyTelegramPayload({ ...fields, auth_date: now - 90000, hash: validHash }, botToken, now).ok, false);
  const tok = signSessionToken(fields, 'session-secret-1234567890', now);
  assert.equal(verifySessionToken(tok, 'session-secret-1234567890', now)?.id, 424242);
  assert.equal(verifySessionToken(tok + 'x', 'session-secret-1234567890', now), null);
}
console.log('OK. Calendar, sanitized event list, fare filters, mixed trip, visa/media integrity, CBR holiday window, assistant guards, and Telegram auth.');
