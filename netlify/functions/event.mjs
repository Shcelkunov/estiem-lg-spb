import {events,get,cached,json,iso} from '../../server/data.mjs';
const api='https://api.estiem.org/api/';
const read=async path=>(await get(api+path,{},4500)).json();
const photoList=async path=>{
  try{
    const {imageUrls}=await read(path);
    return imageUrls.filter(s=>typeof s==='string' && /^https:\/\/estiem\.blob\.core\.windows\.net\/[^\s?#]+$/i.test(s));
  }catch{return []}
};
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
export default async function handler(req) {
  if(req.method!=='GET')return json({},405);
  const key=new URL(req.url).searchParams.get('id');
  if(!/^[1-9]\d{0,7}$/.test(key))return json({},400);
  const id=Number(key);
  try{
    const feed=await events();
    if(!feed.events.some(e=>e.id===id))return json({},404);
    const data=await cached('detail-'+id,900000,async()=>{
      const row=await read('events/'+id);
      if(row.id!==id)throw Error();
      const group=Number.isSafeInteger(row.parentGroupId)?row.parentGroupId:0;
      const [heads,album]=await Promise.all([photoList('files/eventhead/'+id+'?lgId='+group+'&resolution=bg'),photoList('files/event/'+id)]);
      return {id,photos:[...new Set([...heads.slice(0,1),...album])].slice(0,16),text:excerpt(row.description),
        max:Number.isSafeInteger(row.maxparticipants)?row.maxparticipants:null,cancel:iso(row.retireDeadline)};
    });
    return json(data,200,900);
  }catch{return json({},503)}
}
