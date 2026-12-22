import {json} from '../../server/data.mjs';
import {trends,validate,quote} from '../../server/prices.mjs';
export default async function handler(req) {
  if(req.method!=='GET')return json({},405);
  const params=new URL(req.url).searchParams;
  try {
    if(params.get('type')==='monthly')return json(await trends(),200,21600);
    const q=validate(params);
    if(!q)return json({},400);
    return json(await quote(q,process.env.TRAVELPAYOUTS_TOKEN?.trim()));
  } catch {return json({status:'unavailable'},503)}
}
