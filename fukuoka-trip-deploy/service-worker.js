/* BUILD: service-worker-v5-79-ainoshima-chapter5-20260904 */
const CACHE='fukuoka-v5.79';
const IMAGE_CACHE='fukuoka-image-assets-v1';
const CORE=[
 './','./main.html','./setlist-predict.html','./live-archive.html','./tier-maker.html','./schedule.html','./checklist.html','./risk.html','./map.html','./cast.html','./idol.html','./feature-ainoshima.html','./cast-relations.html','./producer-select.html','./producer-select.css','./producer-select.js',
 './idol-icon-data.js','./archive-song-meta.js','./setlist-style.css','./setlist-data.js','./setlist-app.js','./live-history-data.js','./live-archive.css','./live-archive.js','./tier-maker.css','./tier-maker.js','./site-nav.css','./site-nav.js','./site-ux.css','./site-ux.js','./site-config.js','./site-sync.js','./chatbot.css','./chatbot.js','./manifest.webmanifest','./app-icon.svg','./syugaku_ryokou_jacket.png',
 './tier-assets/idol-saki.jpg','./tier-assets/idol-temari.jpg','./tier-assets/idol-kotone.jpg','./tier-assets/idol-mao.jpg','./tier-assets/idol-lilja.jpg','./tier-assets/idol-china.png','./tier-assets/idol-sumika.png','./tier-assets/idol-hiro.jpg','./tier-assets/idol-rinami.jpg','./tier-assets/idol-ume.jpg','./tier-assets/idol-misuzu.png','./tier-assets/idol-sena.png','./tier-assets/idol-tsubame.jpg','./tier-assets/idol-rinwa.png','./tier-assets/idol-shion.jpg','./tier-assets/idol-nadeshiko.png','./tier-assets/idol-gekka.png','./tier-assets/idol-yu.png','./tier-assets/idol-kanae.png','./tier-assets/idol-asari.png','./tier-assets/cast-minami.webp','./tier-assets/cast-aoi-koga.jpg','./tier-assets/song-veil.webp',
 './schedule-style.css','./schedule-script.js','./checklist-style.css','./checklist-script.js','./risk-style.css','./risk-script.js','./hatsuboshi-archive.css','./hatsuboshi-archive.js','./feature-ainoshima-style.css','./feature-ainoshima-script.js','./cast-style.css','./cast-data.js','./cast-app.js','./cast-timeline.js','./cast-popup.js','./cast-extra.css','./relations-extra.css','./relations.js','./relations-data.js'
];
// Keep the existing asset filenames. Bypass the browser HTTP cache on install.
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE)
  .then(cache=>Promise.allSettled(CORE.map(path=>cache.add(
   new Request(new URL(path,self.location.href),{cache:'reload'})
  ))))
  .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(key=>key.startsWith('fukuoka-v')&&key!==CACHE)
   .map(key=>caches.delete(key))))
  .then(()=>self.clients.claim()));
});

async function cached_(name,request) {
 const cache=await caches.open(name);
 return cache.match(request);
}
function save_(event,name,request,response) {
 const copy=response.clone();
 event.waitUntil(caches.open(name).then(cache=>cache.put(request,copy)).catch(()=>{}));
}
async function networkFirst_(event,navigation) {
 const request=event.request;
 const fallback=async()=>await cached_(CACHE,request)
  || (navigation ? await cached_(CACHE,'./main.html') : undefined);
 try {
  // Revalidate HTTP caches too, so replacing chatbot.js/css under the same name works.
  const response=await fetch(request,{cache:'no-cache'});
  if(response.ok) save_(event,CACHE,request,response);
  else if(response.status>=500) return await fallback() || response;
  return response;
 } catch(error) {
  return await fallback() || Response.error();
 }
}
async function cacheFirst_(event,image) {
 const request=event.request;
 const cached=image
  ? await cached_(IMAGE_CACHE,request) || await cached_(CACHE,request)
  : await cached_(CACHE,request);
 if(cached) return cached;
 const response=await fetch(request);
 if(response.ok || (image && response.type==='opaque')) {
  save_(event,image?IMAGE_CACHE:CACHE,request,response);
 }
 return response;
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET') return;
 if(request.destination==='image') {
  event.respondWith(cacheFirst_(event,true));
  return;
 }
 const url=new URL(request.url);
 if(url.origin!==self.location.origin) return;
 if(request.mode==='navigate') {
  event.respondWith(networkFirst_(event,true));
  return;
 }
 // All same-origin scripts/styles, including query-string versions, update online.
 if(request.destination==='script' || request.destination==='style' || /\.(?:js|css)$/i.test(url.pathname)) {
  event.respondWith(networkFirst_(event,false));
  return;
 }
 event.respondWith(cacheFirst_(event,false));
});
self.addEventListener('message',event=>{
 if(event.data==='SKIP_WAITING') self.skipWaiting();
});
