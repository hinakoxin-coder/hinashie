// Discover official label artwork candidates. Never guess a match from artist alone.
import fs from 'node:fs';
import {chromium} from 'playwright';
const base='https://gakuen-label.idolmaster-official.jp/discography';
const file='fukuoka-trip-deploy/archive-song-meta.js';
const source=fs.readFileSync(file,'utf8');
const obj=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
const normalize=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const missing=obj.songs.filter(x=>!x.image);
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
const candidates=[];
try{
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForTimeout(3500);
 const urls=await page.locator('a[href*="/discography/"]').evaluateAll(els=>[...new Set(els.map(a=>a.href).filter(x=>/\/discography\/[^/?#]+/.test(x)))]);
 for(const url of urls){
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
   const info=await page.evaluate(()=>{
    const title=document.title;
    const text=document.body.innerText;
    const imgs=[...document.images].map(i=>({url:i.currentSrc||i.src,alt:i.alt||''})).filter(x=>x.url.includes('microcms-assets.io'));
    const og=document.querySelector('meta[property="og:image"]')?.content;
    return {title,text,imgs,og};
   });
   for(const song of missing){
    if(!normalize(info.text).includes(normalize(song.title)))continue;
    // An unambiguous detail page with exactly one cover is safe to propose,
    // but album pages with many tracks require manual verification.
    const images=[...new Set(info.imgs.map(x=>x.url).filter(Boolean))];
    candidates.push({song:song.title,page:url,images,og:info.og,confidence:images.length===1?'review':'ambiguous'});
   }
  }catch(e){console.error('Page failed:',url,e.message)}
 }
}finally{await browser.close()}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/official-artwork-candidates.json',JSON.stringify({checked:new Date().toISOString(),missing:missing.map(x=>x.title),candidates},null,2));
console.log('Missing:',missing.length,'Candidates:',candidates.length);
