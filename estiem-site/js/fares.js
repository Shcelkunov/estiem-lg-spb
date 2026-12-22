(function(root) {
  'use strict';
  const online = /^https?:$/.test(location.protocol);
  const observations=new Map();
  let trend=root.PRICE_TRENDS, lastTrend=0;
  // On a split journey, retrace any local train/bus to the arrival airport.
  // A single search segment can include a connection.
  function returnPath(out, cityRoutes, via, options) {
    if(via==='same')return null;
    let first=cityRoutes[via+'Back'];
    if(!first){
      const local=[];
      let airport=null;
      for(let i=out.length-1;i>=0;i--){
        const [a,b,mode]=out[i];
        if(mode==='air'){airport=b;break;}
        local.push([b,a,mode]);
      }
      if(!airport)throw Error('Missing arrival airport');
      first=local.concat([[airport,via,'air']]);
    }
    return first.concat(options[via].tail);
  }
  function cost(out,back,mult,price,rate,state) {
    let euros=0, ground=0, profile=[],rub=0;
    const air={};
    function leg(l,date,factor,section) {
      // Reference bus fares from ECOLINES and Kaliningrad bus station, not live quotes.
      let base=price(l.type,l.km)*factor;
      if(l.type==='bus' && l.a.iata==='VNO' && l.b.iata==='MSQ')base=45;
      if(l.type==='bus' && l.a.iata==='GDN' && l.b.iata==='KGD')base=(back.some(x=>x.type==='air' && x.b.iata==='GDN')?4700:4500)/rate;
      if(l.type!=='air')ground+=base;
      const code=l.a.iata+'-'+l.b.iata;
      const month=date && +date.slice(5,7);
      const entry=l.type==='air' && trend?.pairs?.[code]?.[month];
      if(entry && Number.isFinite(entry.rub) && entry.rub>0) {
        rub+=entry.rub;
        profile.push({code,year:entry.year});
        base=entry.rub/rate;
      }else euros+=base;
      if(l.type==='air')air[section]=(air[section]||0)+base;
    }
    out.forEach(l=>leg(l,state?.dep,mult,'out'));
    back.forEach(l=>{
      const last=l.a.iata==='KGD';
      leg(l,last?state?.last:state?.ret,state?.via && state.via!=='same'?1:mult,last?'last':'back');
    });
    return {cost:profile.length ? euros+rub/rate : Math.round(euros/5)*5,ground,profile,air};
  }
  // Each price covers one whole air journey, even when there is a connection.
  function splitFare(info,quote,rate) {
    const labels={out:'LED → '+quote.to,back:quote.to+(quote.mode==='gdansk'?' → GDN':' → VNO'),last:'KGD → LED'};
    const rows=Object.keys(info.air).map(key=>{
      const value=quote.parts[key];
      return {label:labels[key],estimated:value==null,rub:value??(info.air[key]*rate)};
    });
    return {rows,cost:info.ground+rows.reduce((sum,row)=>sum+row.rub,0)/rate};
  }
  function search(info,state) {
    const air=info.out.filter(leg=>leg.type==='air');
    const to=air.at(-1)?.b.iata;
    if(!to)return null;
    const query={to,mode:'return',depart:state.dep,back:state.ret};
    if(info.via==='gdn'){
      query.mode='gdansk';
      query.last=state.last;
    }else if(info.via==='vno'){
      query.mode=info.back.some(l=>l.type==='air')?'mixed':'outbound';
    }
    return query;
  }
  async function load(query) {
    const r=await fetch('/.netlify/functions/fares?'+query,{signal:AbortSignal.timeout(8500)});
    if(!r.ok)throw Error('No fare data');
    return r.json();
  }
  async function refreshTrend(redraw) {
    if(!online || Date.now()-lastTrend<3600000)return;
    lastTrend=Date.now();
    try{
      const data=await load('type=monthly');
      if(data?.pairs && Date.parse(data.updated)>=Date.parse(trend.updated)){
        trend={updated:data.updated,pairs:{...trend.pairs,...data.pairs}};
        redraw();
      }
    }catch{lastTrend=Date.now()-3540000;}
  }
  async function lookup(q) {
    if(!online)return {status:'estimate'};
    const key=new URLSearchParams(q).toString();
    const saved=observations.get(key);
    if(saved?.until>Date.now())return saved.data;
    try{
      const data=await load(key);
      if(data.status==='found' && !(Number.isFinite(data.rub)&&data.rub>0))throw Error('Bad price');
      if(data.status==='partial' && (!data.parts || !Object.values(data.parts).every(v=>v===null || Number.isFinite(v)&&v>0)))throw Error('Bad components');
      if(['found','partial'].includes(data.status) && (
        !Object.keys(q).every(key=>q[key]===data[key]) ||
        !(Math.abs(Date.now()-Date.parse(data.updated))<3600000)))throw Error('Unrelated price');
      if(!['found','partial','missing','estimate'].includes(data.status))throw Error('No data');
      observations.set(key,{data,until:Date.now()+600000});
      return data;
    }catch{return {status:'unavailable'};}
  }
  root.Fares={returnPath,cost,splitFare,search,lookup,refreshTrend,stamp:()=>trend.updated};
})(window);
