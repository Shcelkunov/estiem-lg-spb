// Only this local preview uses the Mac login keychain. No secrets in site files.
import {spawnSync} from 'node:child_process';
const service='org.estiem.spb.local-preview.aviasales';
const account='Travelpayouts Data API';
export const looksLikeKey=s=>typeof s==='string' && /^[a-zA-Z0-9_.~-]{16,256}$/.test(s);
function run(cmd,args,input){
  return spawnSync(cmd,args,{encoding:'utf8',input,stdio:['pipe','pipe','ignore'],env:{PATH:'/usr/bin:/bin',HOME:process.env.HOME}});
}
export function readKey() {
  if(process.platform!=='darwin')return '';
  const result=run('/usr/bin/security',['find-generic-password','-a',account,'-s',service,'-w']);
  const key=result.status===0 ? result.stdout.trim():'';
  return looksLikeKey(key)?key:'';
}
export function saveKey(key){
  if(process.platform!=='darwin'||!looksLikeKey(key))return false;
  // Pipe the value to Security, keeping it out of process arguments and logs.
  const saved=run('/usr/bin/security',['-i'],'add-generic-password -U -s "'+service+'" -a "'+account+'" -l "ESTIEM SPb · Aviasales" -w "'+key+'"\n');
  return saved.status===0 && readKey()===key;
}
export function ask() {
  const script=`const app=Application.currentApplication();app.includeStandardAdditions=true;app.activate();
    const answer=app.displayDialog("Вставьте API-ключ из Travelpayouts → Profile → API token. Поле скрыто. Проверка отправит ключ только в API Travelpayouts.\\n\\n«Сохранить на Mac» запишет рабочий ключ в Связку ключей для локального сайта ESTIEM.",{withTitle:"ESTIEM SPb · Travelpayouts",defaultAnswer:"",hiddenAnswer:true,buttons:["Отмена","Только проверка","Сохранить на Mac"],defaultButton:"Сохранить на Mac",cancelButton:"Отмена"});
    JSON.stringify({save:answer.buttonReturned==="Сохранить на Mac",key:answer.textReturned})`;
  const res=run('/usr/bin/osascript',['-l','JavaScript','-e',script]);
  if(res.status!==0)return null;
  try {return JSON.parse(res.stdout)}catch{return null}
}
