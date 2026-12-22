import {ask,saveKey,looksLikeKey} from './macos-key.mjs';
import {quote} from '../server/prices.mjs';
async function check(){
  const value=ask();
  if(!value){console.log('Ввод отменён или окно недоступно.');return;}
  const key=value.key.trim();
  if(!looksLikeKey(key)){console.log('Неверный формат ключа. Данные не сохранены.');return;}
  const month=new Date(Date.now()+30*86400000).toISOString().slice(0,7);
  let reply;
  try{
    const response=await fetch('https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=LED&destination=IST&departure_at='+month+'&currency=rub&one_way=false&sorting=price&limit=10',{
      headers:{'X-Access-Token':key},redirect:'error',signal:AbortSignal.timeout(13000)
    });
    if(!response.ok){console.log('Travelpayouts HTTP '+response.status+'. Данные не сохранены.');return;}
    reply=await response.json();
    if(reply.success!==true||!Array.isArray(reply.data)){console.log('Ответ API не подтвердил доступ. Данные не сохранены.');return;}
  }catch{console.log('Не удалось связаться с Travelpayouts. Данные не сохранены.');return;}
  console.log('Travelpayouts подтвердил доступ к ценам. Получено вариантов:',reply.data.length);
  if(value.save)console.log(saveKey(key)?'Ключ сохранён в Связке ключей Mac.':'Не удалось сохранить ключ в Связке ключей.');
  else console.log('Разовая проверка. Ключ не сохранён.');
  const match=reply.data.find(x=>x.departure_at&&x.return_at&&(x.origin_airport||x.origin)==='LED'&&(x.destination_airport||x.destination)==='IST');
  if(match){
    const q={to:'IST',mode:'return',depart:match.departure_at.slice(0,10),back:match.return_at.slice(0,10)};
    const result=await quote(q,key);
    console.log('LED ⇄ IST',q.depart,q.back,result.rub || 'Нет совпадения');
  }
}
check().catch(()=>{console.log('Проверка прервана.');process.exitCode=1});
