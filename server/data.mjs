// Shared by the local preview, Netlify and the offline snapshot builder.
const cache = new Map();
export function cached(key, lifetime, load) {
  const entry = cache.get(key);
  if (entry?.until > Date.now()) return entry.data;
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  const data = load().catch(error => { cache.delete(key); throw error; });
  cache.set(key, {until:Date.now()+lifetime, data});
  return data;
}
export async function get(url, headers={}, ms=6500) {
  const response = await fetch(url,{signal:AbortSignal.timeout(ms),redirect:'error',headers});
  if (!response.ok) throw Error('Upstream unavailable');
  return response;
}
export function iso(v) {
  const day = String(v || '').slice(0,10);
  return /^20\d\d-\d\d-\d\d$/.test(day) && !isNaN(Date.parse(day)) && new Date(day).toISOString().slice(0,10)===day ? day : '';
}
// Keep only public prose. Never forward HTML, form URLs or contact fields.
export function excerpt(html) {
  if(typeof html!=='string')return '';
  return html.slice(0,16000).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<\/?(?:div|p|br|li|h\d)\b[^>]*>/ig,'\n').replace(/<[^>]*>/g,' ')
    .replace(/&(?:nbsp|#160);/g,' ').replace(/&amp;/g,'&').replace(/&(?:#39|apos);/g,"'")
    .replace(/&quot;/g,'"').split('\n').map(x=>x.replace(/\s+/g,' ').trim())
    .filter(x=>x.length>=45 && !/https?:|www\.|@|&#|\.com\b|\.org\b|(?:\d[\s()+-]*){7}|contact|whatsapp|e-?mail|telegram|click here|this form/i.test(x))
    .slice(0,3).join(' ').match(/^.{0,640}(?:[.!?](?=\s|$)|$)/u)?.[0] || '';
}
export function parseGps(raw) {
  if (typeof raw !== 'string') return null;
  const m = raw.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0)) return null;
  return [Math.round(lat * 10000) / 10000, Math.round(lng * 10000) / 10000];
}
export function normalize(rows) {
  const map = new Map();
  for (const row of rows) {
    const id = row?.id;
    const start=iso(row?.startDate), end=iso(row?.endDate);
    if (!Number.isSafeInteger(id) || id<=0 || !start || end<start || !row.name?.trim()) continue;
    const label = v => typeof v==='string'? v.trim().slice(0,150) : '';
    const lg=label(row.localGroupName);
    if (/ukrain|украин|kyiv|kiev|киев/i.test([label(row.name), label(row.place), lg].join(' '))) continue;
    const note = excerpt(row.description);
    const gps = parseGps(row.parentGroupGpslocation);
    const groupId = Number.isSafeInteger(row.parentGroupId) && row.parentGroupId>0 ? row.parentGroupId : null;
    const registered = Number.isSafeInteger(row.numRegisteredParticipants) && row.numRegisteredParticipants>0 ? row.numRegisteredParticipants : null;
    const item = {id,name:label(row.name),place:label(row.place),lg:lg==='No Local Group'?'':lg,
      type:Number(row.eventType),start,end,opens:iso(row.applicationStartDate),deadline:iso(row.applicationEndDate),
      max:Number.isSafeInteger(row.maxparticipants) && row.maxparticipants>0?row.maxparticipants:null,cancel:iso(row.retireDeadline),
      fee:/^online$/i.test(label(row.place)) ? 0 : Number.isFinite(row.participationFee) && row.participationFee>0 ? row.participationFee : null};
    if (groupId) item.groupId = groupId;
    if (gps) item.gps = gps;
    if (registered) item.registered = registered;
    if (note) item.excerpt = note;
    map.set(id, item);
  }
  if (!map.size) throw Error('Empty calendar');
  return {updated:new Date().toISOString(), events:[...map.values()].sort((a,b)=>a.start.localeCompare(b.start)||a.id-b.id)};
}
export function events() {
  return cached('events',900000, async()=>{
    const lists=await Promise.all(['','/alumni'].map(async path=>(await get('https://api.estiem.org/api/events/future'+path)).json()));
    if (!lists.every(Array.isArray) || !lists[0].length) throw Error('Incomplete calendar');
    return normalize(lists.flat());
  });
}
export function json(body, status=200, ttl=300) {
  return Response.json(body,{status,headers:{'Cache-Control':status===200?'public, max-age=60, s-maxage='+ttl:'no-store'}});
}
