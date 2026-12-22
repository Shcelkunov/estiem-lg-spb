import {events,json} from '../../server/data.mjs';
export default async function handler(req) {
  if(req.method!=='GET')return json({},405);
  try{return json(await events(),200,900)}catch{return json({error:'calendar unavailable'},503)}
}
