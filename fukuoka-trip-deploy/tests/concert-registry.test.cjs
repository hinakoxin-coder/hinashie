// Run: node fukuoka-trip-deploy/tests/concert-registry.test.cjs
// No dependencies or browser required. Checks registry/data contracts only.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const context=vm.createContext({window:{},console,Intl,Date,Map,Set,Object});
for(const name of ['live-history-data.js','live-events-data.js','idol-icon-data.js','news-data.js']){
 vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
}
const {LIVE_HISTORY:history,LIVE_EVENT_REGISTRY:registry,IDOL_ICON_DATA:icons,HATSUBOSHI_INFO:news}=context.window;
const validation=registry.validate();
assert.equal(validation.ok,true,validation.errors.join('\n'));
assert.equal(registry.events.length,history.events.length+registry.upcoming.length);
assert.equal(new Set(registry.events.map(e=>e.id)).size,registry.events.length);
for(const event of history.events){
 const canonical=registry.get(event.id);
 assert.ok(canonical,'Missing historical concert: '+event.id);
 assert.equal(canonical.actualSetlistId,event.id);
 for(const key of ['series','day','date'])assert.equal(canonical[key],event[key],event.id+' '+key);
 assert.ok(Array.isArray(event.setlist),'Missing setlist: '+event.id);
}
for(const [name,icon] of Object.entries(icons)){
 assert.ok(icon.url,'Missing image path: '+name);
 assert.ok(fs.existsSync(path.join(root,icon.url)),'Missing image file: '+name+' '+icon.url);
}
const concertNews=news.filter(x=>x.category==='ライブ'&&x.eventDate);
for(const item of concertNews){
 const matches=registry.events.filter(e=>e.date===item.eventDate&&(
  (e.officialUrl&&item.url===e.officialUrl)||
  (e.series&&String(item.title||'').includes(e.series))||
  (e.series&&String(item.eventLabel||'').includes(e.series))
 ));
 assert.ok(matches.length<=1,'Ambiguous concert news: '+item.title);
}
for(const page of ['setlist-predict.html','live-archive.html','events.html','information.html']){
 const html=fs.readFileSync(path.join(root,page),'utf8');
 assert.ok(html.includes('live-events-data.js'),'Registry script missing: '+page);
 const historyPos=html.indexOf('live-history-data.js');
 const registryPos=html.indexOf('live-events-data.js');
 assert.ok(historyPos>=0&&historyPos<registryPos,'Wrong registry dependency order: '+page);
}
console.log('PASS registry='+registry.events.length+' archive='+history.events.length+
 ' setlistRows='+history.events.reduce((n,e)=>n+e.setlist.length,0)+
 ' icons='+Object.keys(icons).length+' news='+news.length);
