/* Shared chart calculations; works in browser and Node. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HATSUBOSHI_CHART_CORE=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SOURCES={
  apple:{name:'Apple Music',color:'#b64b82',weight:1,metric:'人気曲順位',desc:'日本の公式アーティスト Top Songs。取得時点の掲載順であり、週間再生数ではない。',url:'https://developer.apple.com/documentation/applemusicapi/fetch-a-view-on-this-resource-by-name-4kow5'},
  joysound:{name:'JOYSOUND',color:'#c07920',weight:1,metric:'人気曲順位',desc:'初星学園の公式人気曲ランキング。公開順位のスナップショット。',url:'https://www.joysound.com/web/search/artist/429252/ranking'},
  dam:{name:'DAM',color:'#7156b2',weight:1,metric:'人気曲順位',desc:'初星学園の公式人気順一覧。取得時点の掲載順。曲別歌唱回数は未確認。',url:'https://www.clubdam.com/karaokesearch/artistleaf.html?artistCode=177279&contentsCode=&serviceCode=&serialNo=BA000001&sort=2'}
};
// DAM remains recognized for old snapshots but is no longer an active chart.
const IDS=['apple','joysound'];
const EXCLUDED=new Set(['ブランド越境','カバー・特典','カバー','ソロ曲(外部)','その他']);
function key(s){const k=String(s||'').normalize('NFKC').replace(/[‘’]/g,"'").toLowerCase().trim().replace(/\s+/g,'');return k==='「ねぇ、言っちゃうよ。」'?'「ねえ、言っちゃうよ。」':k;}
// Keep only the best original position of each song. Strip explicit version
// markers, not arbitrary parentheses (e.g. ミラクルナナウ(゜∀゜)！).
function baseTitle(title){return String(title||'').normalize('NFKC').trim()
 .replace(/^\[(?:サビカラ|生音)\]\s*/i,'')
 .replace(/\s*《(?:本人映像|生演奏|アニメ映像|ライブ映像)》$/i,'')
 .replace(/\s*\((?:Lyric Video|[^()]*\bver\.?|(?:Instrumental|Off Vocal|カラオケ))\)\s*$/i,'').trim();}
function prepareReferenceRecord(record,knownCatalogue){
 if(record?.kind!=='reference'||record.listingComplete!==true||!Array.isArray(record.rawRows))throw Error('Full reference listing and rawRows required');
 const raw=record.rawRows, count=record.listedCount;
 if(!Number.isSafeInteger(count)||count<1||raw.length!==count||!Number.isSafeInteger(record.pagesChecked)||record.pagesChecked<1)throw Error('Incomplete source listing: count or pages mismatch');
 const ordered=[...raw].sort((a,b)=>a.rank-b.rank);
 const known=new Map((knownCatalogue||[]).map(s=>[s.id,s.title]));
 const unique=new Map();
 ordered.forEach((r,i)=>{
  if(typeof r.title!=='string'||!r.title.trim()||r.rank!==i+1)throw Error('Missing/invalid source position: '+(i+1));
  const base=baseTitle(r.title),id=key(base);
  if(!id)throw Error('Empty song identity');
  if(unique.has(id))return;
  const title=known.get(id)||base;
  unique.set(id,{title,rank:r.rank,...(r.title!==title?{sourceTitle:r.title}:{}),...(!known.has(id)?{catalogueUnmatched:true}:{})});
 });
 const {rawRows, ...rest}=record;
 return {...rest,complete:false,duplicateCount:count-unique.size,rows:[...unique.values()]};
}
function catalog(archive=[],setlist=[],options={}){
 const map=new Map(), all=[...archive,...setlist];
 for(const row of all){if(!row.title||(!options.includeExcluded&&EXCLUDED.has(row.category)))continue;
  const id=key(row.title);let item=map.get(id);if(!item){item={id,title:row.title,artist:'',category:'',image:'',streamUrl:'',compose:'',versions:[],filterSingers:[],groupSingers:false};map.set(id,item);}
  for(const field of ['category','image','streamUrl','compose'])if(!item[field]&&row[field])item[field]=row[field];
  if(row.singer){item.filterSingers.push(String(row.singer));if(String(row.singer).trim()==='全員')item.groupSingers=true;}
  if(row.allMembers===true)item.groupSingers=true;
  if(Array.isArray(row.suggested)&&row.slotCount===row.suggested.length)item.filterSingers.push(...row.suggested);
  if(!item.artist){if(row.singer)item.artist=row.singer.replace(/\n/g,'・');else if(row.allMembers)item.artist='初星学園';else if(row.slotCount===1&&row.suggested?.length===1)item.artist=row.suggested[0];}
  if(Array.isArray(row.versions)){for(const v of row.versions){item.versions.push(v);if(v.singer)item.filterSingers.push(String(v.singer));if(!item.image&&v.image)item.image=v.image;if(!item.streamUrl&&v.streamUrl&&!/youtu(\.be|be\.com)/i.test(v.streamUrl))item.streamUrl=v.streamUrl;}}
 }
 return [...map.values()].map(x=>({...x,artist:(!x.artist||x.artist==='全員')?'初星学園':x.artist}));
}
// Song types follow the shared archive categories, not live performance counts.
function songType(song){
 const c=String(song?.category||'');
 if(/ソロ/.test(c))return 'solo';
 if(c==='全体'||c==='校歌')return 'all';
 if(/ユニット|シーズン|クラス|ツアー|音楽祭|コラボ/.test(c))return 'unit';
 return 'other';
}
function matchesFilters(song,selected,kind,groupNames){
 if(kind!=='all'&&songType(song)!==(kind==='all-song'?'all':kind))return false;
 if(!selected?.length)return true;
 const names=(song?.filterSingers||[]).map(key);
 return selected.every(name=>names.some(s=>s.includes(key(name)))||(song?.groupSingers===true&&groupNames.includes(name)));
}
const iso=d=>d.toISOString().slice(0,10);
const date=s=>new Date(s+'T00:00:00Z');
function shift(s,n){const d=date(s);d.setUTCDate(d.getUTCDate()+n);return iso(d);}
function monday(s){const d=date(s);return shift(s,-((d.getUTCDay()+6)%7));}
function weekFor(now=new Date()){return monday(iso(new Date(now.getTime()+9*3600000)));}
function weekNumber(s){const th=date(shift(s,3));const y=th.getUTCFullYear();const jan4=monday(y+'-01-04');return {year:y,num:1+Math.round((date(s)-date(jan4))/(7*86400000))};}
function isMonday(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(date(s).getTime())&&iso(date(s))===s&&monday(s)===s;}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(date(s).getTime())&&iso(date(s))===s;}
function normalized(source){if(!source||!Array.isArray(source.rows))return [];
 const byKey=new Map();for(const row of source.rows){const id=key(row.title);if(!id||!Number.isInteger(row.rank)||row.rank<1)continue;
  if(!byKey.has(id)||row.rank<byKey.get(id).rank)byKey.set(id,{...row,id});}
 return [...byKey.values()].sort((a,b)=>a.rank-b.rank||a.id.localeCompare(b.id,'ja'));
}
function eligible(source){return source?.kind==='weekly'&&source.complete===true&&normalized(source).length>0;}
function score(rank,max){return max===1?100:(max-rank)*100/(max-1);}
function overallMode(week){
 const sources=week?.sources||{};
 if(IDS.every(id=>eligible(sources[id])&&sources[id].combineAllowed===true))return 'weekly';
 if(IDS.every(id=>sources[id]?.kind==='reference'&&(sources[id].listingComplete===true||(id==='apple'&&sources[id].observedViewOnly===true))&&Number.isSafeInteger(sources[id].listedCount)&&sources[id].listedCount>0&&normalized(sources[id]).length>0&&normalized(sources[id]).every(r=>r.rank<=sources[id].listedCount)&&validDate(sources[id].observedDate))&&new Set(IDS.map(id=>sources[id].observedDate)).size===1)return 'reference';
 return null;
}
function overall(week){const sources=week?.sources||{},mode=overallMode(week);if(!mode)return [];
 const ranks=IDS.map(id=>normalized(sources[id]));const maps=ranks.map(rows=>new Map(rows.map(r=>[r.id,r])));
 const max=ranks.map((rows,i)=>mode==='reference'?sources[IDS[i]].listedCount:Math.max(...rows.map(r=>r.rank)));
 const candidates=mode==='reference'?[...new Map(ranks.flat().map(r=>[r.id,r])).values()]:ranks[0].filter(r=>maps.every(m=>m.has(r.id)));
 const rows=candidates.map(r=>({id:r.id,title:r.title,value:Math.round(100*IDS.reduce((sum,id,i)=>{const match=maps[i].get(r.id);return sum+(match?score(match.rank,max[i]):0)*SOURCES[id].weight/IDS.reduce((total,sourceId)=>total+SOURCES[sourceId].weight,0)},0))/100}));
 rows.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id,'ja'));
 return rows.map((r,i)=>({...r,rank:i>0&&r.value===rows[i-1].value?rows.findIndex(x=>x.value===r.value)+1:i+1}));
}
function rowsFor(week,id){return id==='overall'?overall(week):normalized(week?.sources?.[id]);}
function comparable(week,id){if(id==='overall')return overallMode(week)==='weekly'&&overall(week).length>0;return eligible(week?.sources?.[id]);}
function scope(week,id){if(id==='overall')return IDS.map(s=>week?.sources?.[s]?.scopeKey||'').join('|');return week?.sources?.[id]?.scopeKey||'';}
function history(weeks,selected,id,song){const expected=scope(weeks.find(w=>w.week===selected),id);return weeks.filter(w=>w.week<=selected&&comparable(w,id)&&scope(w,id)===expected).sort((a,b)=>a.week.localeCompare(b.week)).map(w=>({week:w.week,rank:rowsFor(w,id).find(r=>r.id===song)?.rank??null}));}
function stats(weeks,selected,id,row){const week=weeks.find(w=>w.week===selected);if(!comparable(week,id))return {change:null,best:null,weeks:null};
 const h=history(weeks,selected,id,row.id), appear=h.filter(x=>x.rank!==null);const prev=h.find(x=>x.week===shift(selected,-7));
 return {change:prev?.rank!=null?prev.rank-row.rank:null,newEntry:prev!=null&&prev.rank===null&&!appear.some(x=>x.week<selected),best:appear.length?Math.min(...appear.map(x=>x.rank)):null,weeks:appear.length};
}
function validateRecord(record,sourceId,known){
 if(!Object.hasOwn(SOURCES,sourceId))throw Error('Unknown source: '+sourceId);
 if(!['weekly','reference','baseline'].includes(record?.kind))throw Error('Invalid record kind');
 if(!validDate(record.observedDate))throw Error('observedDate must be YYYY-MM-DD');
 if(!record.url||!/^https:\/\//.test(record.url)||!record.coverage)throw Error('Missing source provenance');
 if(record.kind!=='weekly'&&(record.complete===true||record.combineAllowed===true))throw Error('Only weekly records may be complete or combined');
 if(record.kind==='weekly'&&(!record.scopeKey||record.historyAllowed!==true||!record.rightsNote))throw Error('Weekly record must have a stable scope and confirmed storage permission and rights provenance');
 if(record.kind==='weekly'&&record.combineAllowed===true&&!record.combineRightsNote)throw Error('Combination requires documented permission');
 if(!Array.isArray(record.rows))throw Error('rows must be an array');
 const seen=new Set();for(const r of record.rows){const id=key(r.title);if(!id||!Number.isInteger(r.rank)||r.rank<1||seen.has(id))throw Error('Invalid or duplicate ranked song: '+r.title);if(known&&!known.has(id)&&!(record.kind==='reference'&&record.listingComplete===true&&r.catalogueUnmatched===true))throw Error('Unknown catalogue song: '+r.title);if(r.value!==undefined&&(!Number.isFinite(r.value)||r.value<0))throw Error('Invalid value: '+r.title);seen.add(id);}
 if(record.kind==='reference'&&record.listingComplete===true){if(!Number.isSafeInteger(record.listedCount)||record.listedCount<1||!Number.isSafeInteger(record.pagesChecked)||record.pagesChecked<1||!Number.isSafeInteger(record.duplicateCount)||record.duplicateCount<0||record.rows.length+record.duplicateCount!==record.listedCount||record.rows.some(r=>r.rank>record.listedCount)||new Set(record.rows.map(r=>r.rank)).size!==record.rows.length||!record.rows.some(r=>r.rank===1))throw Error('Invalid full-list coverage metadata');}
 if(record.kind==='weekly'&&record.complete===true&&!record.rows.length)throw Error('Complete record must have rows');
 return true;
}
return {SOURCES,IDS,key,baseTitle,prepareReferenceRecord,catalog,songType,matchesFilters,shift,monday,weekFor,weekNumber,isMonday,normalized,eligible,overallMode,overall,rowsFor,comparable,history,stats,validateRecord};
});
