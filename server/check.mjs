// Local checks. No credentials or external requests required.
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {normalize} from './data.mjs';
import {schedule,updated} from './calendar-data.mjs';
import subscription from '../netlify/functions/calendar.mjs';
import {readCbrXml} from '../netlify/functions/rate.mjs';
import assistant from '../netlify/functions/assistant.mjs';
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
  for(const [outbound,via] of Object.entries(local.transport)){
    const out=via.legs.concat(routes[outbound]);
    const airport=out.filter(l=>l[2]==='air').at(-1)[1];
    const to=airport==='$'?site.cities[key].iata:airport.toUpperCase();
    for(const way of ['vno','gdn']){
      const back=Fares.returnPath(out,routes,way,local.returnRoutes);
      assert.equal(back[0][0],out.at(-1)[1],key);
      assert.deepEqual(back.slice(-2),local.returnRoutes[way].tail);
      for(let i=0;i<back.length;i++){
        for(const node of back[i].slice(0,2))assert(node==='$'||site.hubs[node],node);
        if(i>0)assert.equal(back[i][0],back[i-1][1]);
      }
      const query=Fares.search({via:way,out:[{type:'air',b:{iata:to}}],back:back.map(x=>({type:x[2]}))},{dep:trip.depart, ret:trip.back,last:plus(36)});
      assert.deepEqual(validate(settings(query)),query,key+' '+outbound+' '+way);
      assert.equal(query.mode,way==='gdn'?'gdansk':key==='tallinn'?'outbound':'mixed');
      count++;
    }
  }
}
console.log('Checked',count,'return itineraries');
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

// Regression checks: data integrity, visa coverage, media files, holiday CBR window, assistant security.
assert(local.events.every(Boolean), 'SITE.events contains sparse holes');
for (const city of Object.values(site.cities)) {
  assert(local.visa.countries[city.country.en], 'Missing visa guide for ' + city.country.en);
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
console.log('OK. Calendar, sanitized event list, fare filters, mixed trip, visa/media integrity, CBR holiday window, and assistant guards.');
