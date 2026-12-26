const test=require('node:test'), assert=require('node:assert/strict');
const C=require('../../fukuoka-trip-deploy/hatsuboshi-charts-core.js');
const sample=(rows)=>({kind:'weekly',complete:true,scopeKey:'test-v1',historyAllowed:true,combineAllowed:true,rightsNote:'test only',combineRightsNote:'test only',observedDate:'2026-12-26',url:'https://example.test/',coverage:'test fixture',rows});
const rows=[{title:'A',rank:1,value:200},{title:'B',rank:2,value:100},{title:'C',rank:3,value:0}];
const week=(s)=>({week:'2026-12-21',sources:s});
test('canonical aliases and archive-first merge do not use arbitrary group suggestions',()=>{
 const list=C.catalog([{title:'Ａ',singer:'歌手',category:'ソロ'},{title:'「ねえ、言っちゃうよ。」',category:'ユニット'},{title:'外部',category:'カバー'}],[{title:'A',image:'jacket',suggested:['別人']},{title:'「ねぇ、言っちゃうよ。」',image:'jacket2'}]);
 assert.equal(list.length,2);assert.equal(list[0].artist,'歌手');assert.equal(list[0].image,'jacket');assert.equal(list[1].image,'jacket2');
});
test('missing source or unsupported permission never contributes a zero or composite score',()=>{
 const sources=Object.fromEntries(C.IDS.map(id=>[id,sample(rows)]));
 assert.equal(C.overall(week(sources))[0].value,100);
 sources.apple.combineAllowed=false;assert.deepEqual(C.overall(week(sources)),[]);
 delete sources.apple;assert.deepEqual(C.overall(week(sources)),[]);
});
test('reference is shown separately, no movements or best ranks',()=>{
 const s={kind:'reference',rows};const w=week({joysound:s});
 assert.equal(C.rowsFor(w,'joysound').length,3);assert.equal(C.stats([w],w.week,'joysound',C.rowsFor(w,'joysound')[0]).best,null);assert.deepEqual(C.overall(w),[]);
});
test('only songs common to every comparable source get overall score',()=>{
 const sources=Object.fromEntries(C.IDS.map(id=>[id,sample(rows)]));sources.joysound=sample(rows.slice(1));
 assert.deepEqual(C.overall(week(sources)).map(x=>x.title),['B','C']);
});
test('rank changes require immediately prior comparable week',()=>{
 const now=week({dam:sample(rows)}),old={week:'2026-12-14',sources:{dam:sample([{title:'A',rank:3},{title:'B',rank:2}])}};
 assert.equal(C.stats([old,now],now.week,'dam',C.rowsFor(now,'dam')[0]).change,2);
 old.week='2026-12-07';assert.equal(C.stats([old,now],now.week,'dam',C.rowsFor(now,'dam')[0]).change,null);
});
test('week boundaries use JST and ISO week-year',()=>{
 assert.equal(C.weekFor(new Date('2026-12-27T15:01:00Z')),'2026-12-28');assert.deepEqual(C.weekNumber('2020-12-28'),{year:2020,num:53});assert.equal(C.isMonday('2026-02-30'),false);
});
test('invalid ranks, unknown titles, duplicates, and unconfirmed rights are rejected',()=>{
 assert.throws(()=>C.validateRecord(sample([{title:'A',rank:0}]),'dam'));
 assert.throws(()=>C.validateRecord(sample([{title:'A',rank:1},{title:'Ａ',rank:2}]),'dam'));
 assert.throws(()=>C.validateRecord(sample(rows),'dam',new Set(['b'])));
 assert.throws(()=>C.validateRecord({...sample(rows),historyAllowed:false},'dam'));
 assert.throws(()=>C.validateRecord({...sample(rows),combineRightsNote:''},'dam'));
});

test('full source listing keeps only best original position and normalizes version suffixes',()=>{
 const titles=['曲A(Lyric Video)','ミラクルナナウ(゜∀゜)！','曲A','[サビカラ]曲A','修楽旅行 (花海咲季・月村手毬 ver.)','修楽旅行 (有村麻央 ver.)','初星体操第一'];
 const cats=['曲A','ミラクルナナウ(゜∀゜)！','修楽旅行'].map(title=>({title,id:C.key(title)}));
 const r=C.prepareReferenceRecord({kind:'reference',complete:false,listingComplete:true,listedCount:titles.length,pagesChecked:2,observedDate:'2026-12-26',url:'https://example.test/',coverage:'all',rawRows:titles.map((title,i)=>({title,rank:i+1}))},cats);
 assert.deepEqual(r.rows.map(x=>[x.title,x.rank]),[['曲A',1],['ミラクルナナウ(゜∀゜)！',2],['修楽旅行',5],['初星体操第一',7]]);
 assert.equal(r.duplicateCount,3);assert.equal(r.rows[0].sourceTitle,titles[0]);assert.equal(r.rows.at(-1).catalogueUnmatched,true);
 assert.equal(C.validateRecord(r,'joysound',new Set(cats.map(x=>x.id))),true);assert.equal(C.eligible(r),false);
 assert.equal(C.key("L’Espoir"),C.key("L'Espoir"));
 assert.throws(()=>C.prepareReferenceRecord({...r,rawRows:[{title:'曲A',rank:1}]},cats),/Incomplete/);
 assert.throws(()=>C.prepareReferenceRecord({...r,listedCount:2,rawRows:[{title:'曲A',rank:1},{title:'曲B',rank:3}]},cats),/Missing\/invalid/);
 assert.throws(()=>C.validateRecord({...r,duplicateCount:0},'joysound',new Set(cats.map(x=>x.id))),/coverage/);
});
test('published reference snapshots have full-list counts and original last rank',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../fukuoka-trip-deploy/hatsuboshi-charts-data.js'),'utf8'),sandbox);
 const w=sandbox.window.HATSUBOSHI_CHART_DATA.weeks.find(x=>x.week==='2026-12-21');
 for(const [id,total,unique,last] of [['joysound',128,114,128],['dam',115,113,115],['apple',100,100,100]]){
  const s=w.sources[id];assert.equal(s.listedCount,total);assert.equal(C.rowsFor(w,id).length,unique);assert.equal(C.rowsFor(w,id).at(-1).rank,last);assert.equal(C.eligible(s),false);
  assert.equal(C.validateRecord(s,id),true);
 }
});

test('overall uses the two remaining sources with equal weights',()=>{
 assert.deepEqual(C.IDS,['apple','joysound']);
 const src={apple:sample([{title:'A',rank:1},{title:'B',rank:2}]),joysound:sample([{title:'A',rank:2},{title:'B',rank:1}])};
 const result=C.overall(week(src));assert.equal(result[0].title,'A');assert.equal(result[0].value,50);assert.equal(result[1].value,50);
 delete src.joysound;assert.deepEqual(C.overall(week(src)),[]);
});

test('complete same-day two-source reference snapshots produce a provisional composite without weekly history',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../fukuoka-trip-deploy/hatsuboshi-charts-data.js'),'utf8'),box);
 const w=box.window.HATSUBOSHI_CHART_DATA.weeks[0],result=C.overall(w);
 assert.equal(C.overallMode(w),'reference');assert.ok(result.length>0);
 assert.equal(result[0].title,'メタモルフォーゼ');assert.equal(C.stats([w],w.week,'overall',result[0]).change,null);assert.deepEqual(C.history([w],w.week,'overall',result[0].id),[]);
 const broken=structuredClone(w);broken.sources.joysound.listingComplete=false;assert.deepEqual(C.overall(broken),[]);
 broken.sources.joysound.listingComplete=true;broken.sources.joysound.observedDate='2026-12-25';assert.deepEqual(C.overall(broken),[]);
});
test('idol and song type filters use shared metadata and combine without changing rank',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const box={window:{}};const dir=path.join(__dirname,'../../fukuoka-trip-deploy');
 for(const f of ['setlist-data.js','archive-song-meta.js','idol-icon-data.js','hatsuboshi-charts-data.js'])vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),box);
 const all=C.catalog(box.window.ARCHIVE_SONG_META.songs,box.window.SETLIST_SOURCE.songs);
 const group=Object.keys(box.window.IDOL_ICON_DATA),byName=n=>all.find(s=>s.title===n);
 assert.equal(C.songType(byName('メタモルフォーゼ')),'solo');
 assert.equal(C.songType(byName('仮装狂騒曲')),'unit');
 assert.equal(C.songType(byName('初')),'all');
 assert.equal(C.matchesFilters(byName('メタモルフォーゼ'),['氷渡香名江'],'solo',group),true);
 assert.equal(C.matchesFilters(byName('仮装狂騒曲'),['月村手毬','倉本千奈'],'unit',group),true);
 assert.equal(C.matchesFilters(byName('仮装狂騒曲'),['月村手毬','花海佑芽'],'unit',group),false);
 assert.equal(C.matchesFilters(byName('仮装狂騒曲'),['月村手毬'],'solo',group),false);
 assert.equal(C.matchesFilters(byName('初'),['月村手毬'],'all-song',group),true);
 assert.equal(C.matchesFilters(byName('メタモルフォーゼ'),['月村手毬'],'all',group),false);
 assert.equal(C.matchesFilters({title:'unknown',category:''},[],'other',group),true);
 const w=box.window.HATSUBOSHI_CHART_DATA.weeks[0],r=C.rowsFor(w,'overall'),index=new Map(all.map(x=>[x.id,x]));
 const matches=r.filter(x=>C.matchesFilters(index.get(x.id),['月村手毬'],'solo',group));
 assert.ok(matches.length>0);for(const row of matches)assert.equal(r.find(x=>x.id===row.id).rank,row.rank);
});
test('reference includes songs present in either source and assigns a missing listing zero',()=>{
 const source=rows=>({kind:'reference',listingComplete:true,listedCount:2,observedDate:'2026-12-26',rows});
 const w=week({apple:source([{title:'A',rank:1},{title:'B',rank:2}]),joysound:source([{title:'A',rank:1},{title:'C',rank:2}])});
 const result=C.overall(w);assert.deepEqual(result.map(x=>[x.title,x.value]),[['A',100],['B',0],['C',0]]);
 w.sources.apple.rows[1].rank=1;w.sources.joysound.rows[1].rank=1;
 assert.equal(C.overall(w).find(x=>x.title==='C').value,50);
 delete w.sources.apple;assert.deepEqual(C.overall(w),[]);
});
