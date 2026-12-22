import {schedule,updated} from '../../server/calendar-data.mjs';
import calendar from '../../estiem-site/js/calendar.js';
const body=calendar(schedule,'ru',updated);
export default async function handler(req) {
  if(req.method!=='GET')return new Response(null,{status:405});
  return new Response(body,{headers:{'Content-Type':'text/calendar; charset=utf-8','Cache-Control':'public,max-age=900'}});
}
