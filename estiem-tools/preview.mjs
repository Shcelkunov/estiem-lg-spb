// Same handlers locally and on Netlify. Serve only files in the public directory.
import http from 'node:http';
import {spawn} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {stat,realpath} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readKey} from './macos-key.mjs';
import assistant from '../netlify/functions/assistant.mjs';
import event from '../netlify/functions/event.mjs';
import events from '../netlify/functions/events.mjs';
import fares from '../netlify/functions/fares.mjs';
import rate from '../netlify/functions/rate.mjs';
import calendar from '../netlify/functions/calendar.mjs';
if(!process.env.TRAVELPAYOUTS_TOKEN && process.env.ESTIEM_SKIP_KEYCHAIN!=='1'){
  const key=readKey();
  if(key)process.env.TRAVELPAYOUTS_TOKEN=key;
}
const root=await realpath(fileURLToPath(new URL('../estiem-site/',import.meta.url)));
const handlers=new Map([['/.netlify/functions/assistant',assistant],['/.netlify/functions/event',event],['/.netlify/functions/events',events],['/.netlify/functions/fares',fares],['/.netlify/functions/rate',rate],['/events.ics',calendar]]);
const mime={
  webmanifest:'application/manifest+json',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',
  js:'text/javascript; charset=utf-8',json:'application/json',jpg:'image/jpeg',jpeg:'image/jpeg',
  png:'image/png',webp:'image/webp',svg:'image/svg+xml',gif:'image/gif',ico:'image/x-icon',
  mp4:'video/mp4',m4v:'video/mp4',mov:'video/quicktime',webm:'video/webm',mp3:'audio/mpeg',
  woff:'font/woff',ttf:'font/ttf',woff2:'font/woff2',ics:'text/calendar',pdf:'application/pdf',
  xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};
const srv=http.createServer(async(req,res)=>{
  const stop=status=>{if(!res.headersSent)res.writeHead(status);res.end()};
  try {
    const port=srv.address().port;
    const allowedHosts=new Set(['127.0.0.1:'+port,'localhost:'+port]);
    if(!allowedHosts.has(req.headers.host) || req.headers['sec-fetch-site']==='cross-site')return stop(403);
    const post=req.method==='POST' && req.url==='/.netlify/functions/assistant';
    if(!post&&!['GET','HEAD'].includes(req.method))return stop(405);
    const url=new URL(req.url,'http://'+req.headers.host);
    const path=decodeURIComponent(url.pathname);
    if(handlers.has(path)){
      const chunks=[];
      let size=0;
      if(post)for await(const chunk of req){
        if((size+=chunk.length)>60000)return stop(413);
        chunks.push(chunk);
      }
      try{
        const init=post?{method:'POST',headers:req.headers,body:Buffer.concat(chunks)}:{headers:req.headers};
        const response=await handlers.get(path)(new Request(url,init));
        if(response.ok || path!=='/events.ics'){
          res.writeHead(response.status,Object.fromEntries(response.headers));
          res.end(Buffer.from(await response.arrayBuffer()));return;
        }
      }catch(err){
        console.error('Handler error for',path,err);
        return stop(500);
      }
    }
    const file=await realpath(resolve(root,'.'+(path==='/'?'/index.html':path)));
    if(!file.startsWith(root+sep) || /\/\./.test(path))return stop(404);
    const meta=await stat(file);
    if(!meta.isFile())return stop(404);
    let first=0,last=meta.size-1;
    res.setHeader('Content-Type',mime[extname(file).slice(1).toLowerCase()]||'application/octet-stream');
    res.setHeader('Accept-Ranges','bytes');
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){
      first=Number(range[1]);
      if(range[2])last=Math.min(last,Number(range[2]));
      if(first>last)return stop(416);
      res.statusCode=206;
      res.setHeader('Content-Range','bytes '+first+'-'+last+'/'+meta.size);
    }
    res.setHeader('Content-Length',last-first+1);
    if(req.method==='HEAD'||!meta.size)return res.end();
    const input=createReadStream(file,{start:first,end:last});
    res.on('close',()=>input.destroy());
    input.on('error',()=>res.destroy());
    input.pipe(res);
  }catch(err){
    if(err?.code!=='ENOENT' && err?.code!=='ENOTDIR')console.error('Server error:',err?.message||err);
    stop(404);
  }
});
const preferredPort=Number(process.env.PORT)||43817;
srv.on('error',err=>{
  if(err.code==='EADDRINUSE' && !process.env.PORT){
    console.warn('Порт '+preferredPort+' уже занят, выбираю свободный порт…');
    srv.listen(0,'127.0.0.1');
    return;
  }
  console.error('Не удалось запустить сервер:',err.message);
  process.exit(1);
});
srv.listen(preferredPort,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+srv.address().port+'/#/travel';
  console.log(url);
  console.log('ESTIEM • Оставьте окно открытым. Для остановки нажмите Ctrl+C.');
  if(process.argv.includes('--open') && process.platform==='darwin')spawn('/usr/bin/open',[url],{env:{PATH:'/usr/bin:/bin'}});
});
