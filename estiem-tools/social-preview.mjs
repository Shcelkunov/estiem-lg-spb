// Social link previews require a public, absolute image URL.
import {readFile,writeFile} from 'node:fs/promises';
const base=process.env.URL || process.env.DEPLOY_PRIME_URL;
if (base && new URL(base).protocol==='https:') {
  const path=new URL('../estiem-site/index.html',import.meta.url);
  const url=new URL('/img/brand/og-cover.jpg',base).href;
  const source=await readFile(path,'utf8');
  await writeFile(path,source.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+/g,'$1'+url));
}
