const version='estiem-voyage-35';
const shell=['./index.html','./css/style.css','./css/voyage.css','./css/polish.css','./css/playground.css','./manifest.webmanifest','./img/logo.png','./img/app192.png','./img/app512.png','./img/brand/bridge-day.webp','./img/brand/bridge-night.webp','./img/brand/bridge-wing-l.webp','./img/brand/bridge-wing-r.webp','./js/vendor/three-suitcase.min.js',...('app calendar catalog data europe event-details events fares geomap group-archive guide i18n media nerpa-ai playground portal prices suitcase-logos suitcase3d wrapped'.split(' ').map(x=>'./js/'+x+'.js'))];
const staticAsset=/\.(woff2?|ttf|webp|png|svg|jpg|jpeg)$/i;
self.addEventListener('install',e=>{
 self.skipWaiting();
 e.waitUntil(caches.open(version).then(c=>c.addAll(shell)));
});
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('estiem-voyage-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||req.headers.has('range')||u.search||!(/\.(js|css|woff2?|ttf|webmanifest|html|webp|png|svg|jpg|jpeg)$/i.test(u.pathname)||u.pathname==='/')||u.pathname.includes('/.netlify/'))return;
 e.respondWith((async()=>{
   const c=await caches.open(version);
   const update=()=>fetch(req).then(r=>{
     if(r.ok&&r.status===200&&!r.redirected)c.put(req,r.clone()).catch(()=>{});
     return r;
   });
   if(staticAsset.test(u.pathname)){
     const hit=await c.match(req);
     if(hit){e.waitUntil(update().catch(()=>{}));return hit;}
     try{return await update();}catch{return Response.error();}
   }
   try{return await update();}
   catch{return await c.match(req)||(req.mode==='navigate'&&await c.match('./index.html'))||Response.error();}
 })());
});
