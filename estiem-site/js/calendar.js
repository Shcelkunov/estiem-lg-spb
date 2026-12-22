(function(root) {
  const escape=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
  const compact=s=>s.replaceAll('-','');
  function fold(line) {
    let result='', length=0;
    for(const ch of line){
      const size=new TextEncoder().encode(ch).length;
      if(length+size>75){result+='\r\n '; length=1;}
      result+=ch; length+=size;
    }
    return result;
  }
  function build(list,lang,stamp) {
    const get=x=>typeof x==='string'?x:x?.[lang]||x?.ru||'';
    const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ESTIEM LG Saint Petersburg//RU','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:ESTIEM LG Saint Petersburg','X-WR-TIMEZONE:Europe/Moscow','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H'];
    const dt=new Date(stamp||Date.now()).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    for(const e of list){
      const title=get(e.title);
      const id=e.portalId?'portal-'+e.portalId:compact(e.start)+'-'+String(e.title.en||title).replace(/[^A-Za-z0-9]/g,'').slice(0,24);
      const next=new Date(Date.parse(e.end||e.start)+86400000).toISOString().slice(0,10);
      rows.push('BEGIN:VEVENT','UID:estiem-spb-'+id+'@estiem-spb','DTSTAMP:'+dt,'DTSTART;VALUE=DATE:'+compact(e.start),'DTEND;VALUE=DATE:'+compact(next),'SUMMARY:ESTIEM: '+escape(title));
      if(e.place)rows.push('LOCATION:'+escape(get(e.place)));
      if(e.desc)rows.push('DESCRIPTION:'+escape(get(e.desc)));
      if(e.portalId)rows.push('URL:https://my.estiem.org/event/'+e.portalId+'/');
      rows.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:ESTIEM: '+escape(title),'TRIGGER:-PT15H','END:VALARM','END:VEVENT');
    }
    rows.push('END:VCALENDAR');
    return rows.map(fold).join('\r\n')+'\r\n';
  }
  if(typeof module!=='undefined')module.exports=build;else root.estiemICS=build;
})(globalThis);
