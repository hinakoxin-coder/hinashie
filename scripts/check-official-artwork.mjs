import fs from 'node:fs';
import { chromium } from 'playwright';
const file='fukuoka-trip-deploy/archive-song-meta.js';
const raw=fs.readFileSync(file,'utf8'),start=raw.indexOf('{'),end=raw.lastIndexOf('}')+1;
const data=JSON.parse(raw.slice(start,end));
const norm=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const missing=new Map(data.songs.filter(x=>!x.image).map(x=>[norm(x.title),x]));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
const results=[],matched=new Map();
const sources=[{name:'AWA',url:'https://s.awa.fm/artist/5987af9b5380a3c8f114',pattern:'/album/'},{name:'Official',url:'https://gakuen-label.idolmaster-official.jp/discography',pattern:'/discography/'}];
try{
 for(const source of sources){
  try{
   await page.goto(source.url,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForTimeout(2000);
   const links=await page.locator('a[href]').evaluateAll(els=>[...new Map(els.map(a=>[a.href,(a.innerText||'').trim()]).filter(x=>x[1])).entries()].map(([url,title])=>({url,title})));
   for(const link of links.filter(x=>x.url.includes(source.pattern)&&missing.has(norm(x.title)))){
    try{
     await page.goto(link.url,{waitUntil:'domcontentloaded',timeout:30000});
     const info=await page.evaluate(()=>({title:document.querySelector('h1')?.textContent?.trim()||'',og:document.querySelector('meta[property="og:image"]')?.content||''}));
     if(norm(info.title)!==norm(link.title)||!/^https:\/\//.test(info.og)){results.push({song:link.title,source:source.name,status:'not_exact'});continue}
     const response=await page.request.get(info.og,{timeout:18000});
     if(!response.ok()||!(response.headers()['content-type']||'').startsWith('image/')){results.push({song:link.title,source:source.name,status:'image_failed'});continue}
     if(!matched.has(norm(link.title)))matched.set(norm(link.title),{image:info.og,source:source.name,page:link.url});
    }catch(e){results.push({song:link.title,status:'error',message:String(e).slice(0,140)})}
   }
  }catch(e){results.push({source:source.name,status:'error',message:String(e).slice(0,140)})}
 }
}finally{await browser.close()}
for(const song of data.songs){const match=matched.get(norm(song.title));if(match&&!song.image){song.image=match.image;results.push({song:song.title,status:'added',...match})}}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/artwork-sync.json',JSON.stringify({checked:new Date().toISOString(),remaining:data.songs.filter(x=>!x.image).map(x=>x.title),results},null,2));
if(matched.size)fs.writeFileSync(file,raw.slice(0,start)+JSON.stringify(data,null,2)+raw.slice(end));
console.log('Added',matched.size,'Remaining',data.songs.filter(x=>!x.image).length);
