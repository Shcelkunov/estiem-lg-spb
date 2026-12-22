import {cached,get,iso} from './data.mjs';
const destinations = new Set('IST MAD DUS CGN ZRH DRS SZG VIE TLL OPO BRU EIN AMS SVQ HAM ECN LCA WAW LLA ZAG TRD ATH SPU GOT MUC'.split(' '));
const trunk = ['LED-IST','IST-LED','LED-BEG','BEG-LED'];
export function timeline(html, pair) {
  // Public monthly price trend. This is a planning reference, never a quotation.
  const data=html.replaceAll('&quot;','"');
  const [from,to]=pair.split('-');
  if (!data.includes('/routes/'+from.toLowerCase()+'/'+to.toLowerCase()) || !data.includes('"currency":[0,"RUB"]')) return null;
  const months={};
  for(const match of data.matchAll(/"date":\[3,"(20\d\d)-(\d\d)-[^"]+"\],"price":\[0,(\d+)\],"lowestPrice":/g)){
    const month=Number(match[2]), price=Number(match[3]);
    if(month>=1 && month<=12 && price>=300 && price<=500000)months[month]={rub:price,year:Number(match[1])};
  }
  return Object.keys(months).length===12 ? months : null;
}
export function trends() {
  return cached('monthly', 12*3600000,async()=>{
    const pairs = {};
    await Promise.all(trunk.map(async pair=>{
      try {
        const html=await (await get('https://www.aviasales.ru/routes/'+pair.toLowerCase().replace('-','/'),{},6000)).text();
        const data=timeline(html,pair);
        if(data)pairs[pair]=data;
      }catch{}
    }));
    if (!Object.keys(pairs).length) throw Error('Trend unavailable');
    return {updated:new Date().toISOString(),pairs};
  });
}
export function validate(params) {
  const to=params.get('to'), depart=params.get('depart'), back=params.get('back'), mode=params.get('mode');
  const now=Date.now(), first=new Date(now-86400000).toISOString().slice(0,10);
  if (!destinations.has(to) || !['return','mixed','outbound','gdansk'].includes(mode) ||
    !depart || iso(depart)!==depart || !back || iso(back)!==back || depart<first || back<depart ||
    Date.parse(back)>now+450*86400000) return null;
  if(mode==='gdansk'){
    const last=params.get('last');
    if(!last || iso(last)!==last || last<back || Date.parse(last)>now+450*86400000)return null;
    return {to,depart,back,mode,last};
  }
  return {to,depart,back,mode};
}
export function bestFare(payload,from,to,depart,back) {
  if(payload?.success!==true || !Array.isArray(payload.data) || (payload.currency && payload.currency.toLowerCase()!=='rub'))return null;
  const prices=payload.data.filter(t=>
    (t.origin_airport||t.origin)===from && (t.destination_airport||t.destination)===to &&
    iso(t.departure_at)===depart && (back ? iso(t.return_at)===back : !t.return_at) &&
    (!t.expires_at||Date.parse(t.expires_at)>Date.now()) &&
    Number.isFinite(t.price) && t.price>0 && t.price<10000000).map(t=>t.price);
  return prices.length?Math.min(...prices):null;
}
async function fare(from,to,depart,back,token) {
  const query=new URLSearchParams({origin:from,destination:to,departure_at:depart,
    one_way:String(!back),currency:'rub',market:'ru',sorting:'price',unique:'false',limit:'60'});
  if(back)query.set('return_at',back);
  const response=await get('https://api.travelpayouts.com/aviasales/v3/prices_for_dates?'+query,{'X-Access-Token':token});
  const data=await response.json();
  if(!data.success)throw Error('Price API unavailable');
  return bestFare(data,from,to,depart,back);
}
export async function quote(q,token) {
  if(!token)return {status:'estimate'};
  return cached('quote:'+JSON.stringify(q),10*60000,async()=>{
    const one= q.mode!=='return';
    const requests={out:fare('LED',q.to,q.depart,one?null:q.back,token)};
    if(q.mode==='mixed')requests.back= fare(q.to,'VNO',q.back,null,token);
    if(q.mode==='gdansk'){
      // Warsaw to Gdańsk is a train leg, priced on the client with the bus.
      if(q.to!=='WAW')requests.back= fare(q.to,'GDN',q.back,null,token);
      requests.last= fare('KGD','LED',q.last,null,token);
    }
    const parts=Object.fromEntries(await Promise.all(Object.entries(requests).map(async ([key,task])=>[key,await task])));
    const values=Object.values(parts);
    const status=values.every(Boolean)?'found':values.some(Boolean)?'partial':'missing';
    return {...q,status,parts,rub:status==='found'?values.reduce((a,b)=>a+b,0):null,updated:new Date().toISOString()};
  });
}
