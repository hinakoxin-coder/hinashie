(() => {
'use strict';
const C=window.HATSUBOSHI_CHART_CORE, D=window.HATSUBOSHI_CHART_DATA;
const $=id=>document.getElementById(id), num=new Intl.NumberFormat('ja-JP');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>/^https:\/\//i.test(s||'')?s:'';
const safeImage=s=>/^(https:\/\/|song-jackets\/|data:image\/)/i.test(s||'')?s:'';
const catalog=C.catalog(window.ARCHIVE_SONG_META?.songs||[],window.SETLIST_SOURCE?.songs||[]);
const songs=new Map(catalog.map(x=>[x.id,x]));
const byTitle=r=>songs.get(r.id)||{id:r.id,title:r.title,artist:'初星学園'};
const sourceName=id=>id==='overall'?'総合':C.SOURCES[id].name;
const formatDate=s=>s.replaceAll('-','.');
const shortDate=s=>s.slice(5).replace('-','/');
const range=s=>shortDate(s)+' – '+shortDate(C.shift(s,6));
const params=new URLSearchParams(location.search);
let demo=params.has('demo')?params.get('demo')==='1':window.CHART_PREVIEW_DEFAULT===true, selectedSource=['overall',...C.IDS].includes(params.get('source'))?params.get('source'):'overall', selectedWeek=params.get('week')||'', catalogLimit=12;
const realWeeks=Array.isArray(D?.weeks)?D.weeks.filter(w=>C.isMonday(w.week)):[];
const sampleTitles=['メタモルフォーゼ','仮装狂騒曲','Agitato','神かわいい','慟哭のコンチェルト','Luna say maybe','海奏ララバイ','Star-mine','ORDER FAKE','Campus mode!!','サンフェーデッド','ガラクタロード','一体いつから','白線'];
const sampleWeek=C.weekFor();
function sampleData(){return [-14,-7,0].map((offset,wi)=>{
 const week=C.shift(sampleWeek,offset), sources={};
 C.IDS.forEach((id,si)=>{
  const order=sampleTitles.map((title,i)=>({title,sort:(i*5+si*7+wi*11)%sampleTitles.length+(i%4)*.01})).sort((a,b)=>a.sort-b.sort);
  sources[id]={kind:'weekly',complete:true,scopeKey:'sample-v1',combineAllowed:true,coverage:'UIサンプル（実測ではありません）',observedDate:C.shift(week,6),rows:order.map((r,i)=>({title:r.title,rank:i+1,...(['spotify','youtube'].includes(id)?{value:Math.round((order.length-i)**2*(si+1)*271.5+wi*137)}:{})}))};
 });return {week,sources};});}
const demoWeeks=sampleData();
const weeks=()=>demo?demoWeeks:realWeeks;
function currentChoices(){const now=C.weekFor(), first=[...weeks().map(w=>w.week),now].sort()[0],list=[];for(let w=now;w>=first;w=C.shift(w,-7))list.push(w);return list;}
const current=()=>weeks().find(w=>w.week===selectedWeek)||{week:selectedWeek,sources:{}};
function setURL(){try{const url=new URL(location.href);url.searchParams.set('source',selectedSource);url.searchParams.set('week',selectedWeek);if(demo)url.searchParams.set('demo','1');else if(window.CHART_PREVIEW_DEFAULT)url.searchParams.set('demo','0');else url.searchParams.delete('demo');history.replaceState(null,'',url);}catch{}}
function setMode(mode){demo=mode;selectedWeek='';$('songSearch').value='';render();}
function setSource(id){selectedSource=id;$('songSearch').value='';render();}
function jacket(s){let img=safeImage(s.image);if(img&&window.CHART_PREVIEW_ASSETS){img=window.CHART_PREVIEW_ASSETS[img]||(/^song-jackets\//.test(img)?'https://hinakoxin-coder.github.io/hinashie/fukuoka-trip-deploy/'+img:img);}
 return '<span class="jacket" aria-hidden="true">♪'+(img?'<img loading="lazy" decoding="async" alt="" src="'+esc(img)+'">':'')+'</span>';}
function track(s){return '<button type="button" class="track-button" data-song="'+esc(s.id)+'">'+jacket(s)+'<span class="track-text"><span class="track-title">'+esc(s.title)+'</span><span class="track-artist">'+esc(s.artist)+'</span></span></button>';}
function renderTabs(){const all=['overall',...C.IDS];$('tabs').innerHTML=all.map(id=>'<button type="button" role="tab" id="tab-'+id+'" aria-controls="chartPanel" aria-selected="'+(selectedSource===id)+'" tabindex="'+(selectedSource===id?0:-1)+'" class="tab" data-source="'+id+'"><span class="source-dot" style="--dot:'+(id==='overall'?'#edbf73':C.SOURCES[id].color)+'"></span>'+esc(sourceName(id))+'</button>').join('');$('chartPanel').setAttribute('aria-labelledby','tab-'+selectedSource);}
function renderWeek(){const choices=currentChoices();if(!choices.includes(selectedWeek))selectedWeek=choices[0];const i=choices.indexOf(selectedWeek);$('weekSelect').innerHTML=choices.map(w=>'<option value="'+w+'" '+(w===selectedWeek?'selected':'')+'>'+range(w)+' / '+w.slice(0,4)+'</option>').join('');$('prevWeek').disabled=i===choices.length-1;$('nextWeek').disabled=i===0;const n=C.weekNumber(selectedWeek);$('editionYear').textContent=n.year;$('editionNum').textContent='W'+String(n.num).padStart(2,'0');$('editionDate').textContent=formatDate(selectedWeek)+' – '+shortDate(C.shift(selectedWeek,6));}
function movement(s){if(s.newEntry)return '<span class="movement new">NEW</span>';if(s.change===null)return '<span class="movement unknown">—</span>';if(s.change>0)return '<span class="movement up">▲ '+s.change+'</span>';if(s.change<0)return '<span class="movement down">▼ '+Math.abs(s.change)+'</span>';return '<span class="movement flat">— 0</span>';}
function value(row,id,record){if(id==='overall')return row.value.toFixed(2);if(['spotify','youtube'].includes(id)&&typeof row.value==='number')return num.format(row.value)+'<small>再生</small>';return '<span>'+row.rank+'<small>'+(record?.display==='order'?'番目':'位')+'</small></span>';}
function filtered(rows,q){const x=C.key(q);return rows.filter(r=>{const s=byTitle(r);return C.key(s.title+' '+s.artist).includes(x);});}
function renderRows(){
 const w=current(), rows=C.rowsFor(w,selectedSource), source=w.sources?.[selectedSource], isReference=source?.kind==='reference', visible=filtered(rows,$('songSearch').value);
 $('tableWrap').classList.toggle('rank-only',['apple','joysound','dam'].includes(selectedSource));$('tableWrap').classList.toggle('reference-only',isReference);$('rankHeader').textContent=source?.display==='order'?'掲載順':'順位';
 $('tableCount').textContent=visible.length+' / '+rows.length+' 曲'+(isReference?(source.display==='order'?' · 参考掲載順':' · 参考順位'):'');$('metricHeader').textContent=selectedSource==='overall'?'スコア':source?.display==='order'?'掲載順':C.SOURCES[selectedSource].metric;
 $('chartRows').innerHTML=visible.map(r=>{const s=byTitle(r), st=C.stats(weeks(),selectedWeek,selectedSource,r);return '<tr><td class="rank '+(r.rank===1?'first':'')+'">'+String(r.rank).padStart(2,'0')+'</td><td class="change-cell">'+movement(st)+'</td><td>'+track(s)+'</td><td class="metric">'+value(r,selectedSource,source)+'</td><td class="peak">'+(st.best??'—')+'</td><td class="weeks">'+(st.weeks??'—')+'</td><td class="arrow"><button type="button" data-song="'+esc(s.id)+'" aria-label="'+esc(s.title)+'の詳細">›</button></td></tr>';}).join('');
 $('emptySearch').hidden=visible.length>0;
}
function statusChip(label,cl=''){return '<span class="status-tag '+cl+'">'+esc(label)+'</span>';}
function renderChart(){
 const w=current(), source=w.sources?.[selectedSource], rows=C.rowsFor(w,selectedSource), ready=C.IDS.filter(id=>C.eligible(w.sources?.[id])).length;
 $('chartTitle').textContent=sourceName(selectedSource)+(selectedSource==='overall'?'チャート':' ランキング');
 $('chartCaption').textContent=selectedSource==='overall'?'5つの指標を組み合わせた独自の人気ランキング':C.SOURCES[selectedSource].desc;
 $('demoBanner').hidden=!demo;$('demoBtn').hidden=demo;
 $('sourceStatus').innerHTML=demo?statusChip('サンプルデータ','sample'):selectedSource==='overall'?statusChip('週間データ '+ready+' / 5',ready===5&&rows.length?'ok':'')+statusChip(ready===5&&rows.length?'集計済み':'集計準備中'):source?statusChip(source.kind==='reference'?(source.display==='order'?'参考掲載順':'参考順位'):source.kind==='baseline'?'初回計測':'取得済み',source.kind==='weekly'?'ok':'reference-tag')+'<span>'+esc(source.observedDate)+' 確認</span>':statusChip('未取得');
 const showTable=rows.length>0;
 $('pending').hidden=showTable;$('tableToolbar').hidden=!showTable;$('tableWrap').hidden=!showTable;$('tableFootnote').hidden=!showTable;
 if(showTable){
   renderRows();
   $('tableFootnote').innerHTML=demo?'※ サンプル表示。実際の順位・再生数ではありません。':selectedSource==='overall'?'全5指標に掲載された楽曲のみ対象。未取得・未掲載の楽曲は加算しません。':esc(source.coverage)+(safeUrl(source.url)?' · <a class="source-link" href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">出典 ↗</a>':'');
 }else{
   const title=selectedSource==='overall'?'総合チャートは集計準備中':source?.kind==='baseline'?'初回の計測を保存済み':'この週のデータはまだありません';
   const desc=selectedSource==='overall'?'全5指標の比較可能かつ集計利用が許可されたデータがそろった時点で総合順位を公開します。取得済みの個別指標は各タブで確認できます。':source?.kind==='baseline'?'次回の同一音源の観測値との差分から週間再生増分を算出します。':C.SOURCES[selectedSource].desc;
   $('pending').innerHTML='<div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div>'+(demo?'':'<button class="primary" type="button" data-demo>サンプルを見る ↗</button>');
 }
 const refs=['joysound','dam','apple'].map(id=>({id,record:w.sources?.[id],row:C.normalized(w.sources?.[id])[0]})).filter(x=>x.record?.kind==='reference'&&x.row);
 $('reference').hidden=demo||selectedSource!=='overall'||showTable||!refs.length;
 if(!$('reference').hidden)$('reference').innerHTML='<div class="reference-head"><h3>取得済みの参考データ</h3></div><div class="reference-grid">'+refs.map(x=>'<div class="reference-block"><button class="reference-source" type="button" data-source="'+x.id+'"><span class="source-dot" style="--dot:'+C.SOURCES[x.id].color+'"></span>'+esc(sourceName(x.id))+'<span class="go">全'+x.record.rows.length+'曲 ›</span></button><div class="reference-item"><b>'+String(x.row.rank).padStart(2,'0')+'</b>'+track(byTitle(x.row))+'</div></div>').join('')+'</div><p class="footnote">公式ページでの取得時点の表示。更新時刻・集計期間は未確認。総合集計には使用していません。</p>';
}
function renderCatalog(){const query=C.key($('catalogSearch').value);const matches=catalog.filter(s=>C.key(s.title+' '+s.artist+' '+s.compose).includes(query));
 $('catalogCaption').textContent='登録 '+catalog.length+' 曲 · '+matches.length+' 曲表示対象';const display=matches.slice(0,catalogLimit);
 $('catalogList').innerHTML=display.length?display.map(s=>'<div class="catalog-item">'+track(s)+'</div>').join(''):'<div class="catalog-none">一致する楽曲はありません。</div>';$('catalogMore').hidden=matches.length<=catalogLimit;}
function openDetail(id){const s=songs.get(id)||byTitle({id,title:id}),w=current();
 const cells=['overall',...C.IDS].map(src=>{const row=C.rowsFor(w,src).find(r=>r.id===id), record=w.sources?.[src];const label=demo?'サンプル':record?.kind==='reference'?(record.display==='order'?'参考掲載順':'参考順位'):!record&&src!=='overall'?'未取得':row?'集計対象':'未掲載・未集計';
 return '<div class="detail-cell"><span>'+esc(sourceName(src))+'</span><strong>'+(!row?'—':src==='overall'?row.rank+'位 · '+row.value.toFixed(2):row.rank+(record?.display==='order'?'番目':'位'))+'</strong><small>'+esc(label)+(row&&['spotify','youtube'].includes(src)&&row.value!==undefined?' · '+num.format(row.value)+' 回':'')+'</small></div>';}).join('');
 const h=C.history(weeks(),selectedWeek,selectedSource,id);
 $('detailBody').innerHTML='<div class="dialog-content"><div class="detail-hero">'+jacket(s)+'<div><h2 id="detailTitle">'+esc(s.title)+'</h2><p>'+esc(s.artist)+'</p>'+(s.compose?'<p>作曲：'+esc(s.compose)+'</p>':'')+(safeUrl(s.streamUrl)?'<a href="'+esc(s.streamUrl)+'" target="_blank" rel="noopener noreferrer">配信情報 ↗</a>':'')+'</div></div><section class="detail-section"><h3>'+range(selectedWeek)+' の指標別結果'+(demo?'（サンプル）':'')+'</h3><div class="detail-grid">'+cells+'</div></section><section class="detail-section"><h3>'+esc(sourceName(selectedSource))+'の週間推移</h3>'+(h.length?'<ul class="history-list">'+h.slice(-12).reverse().map(x=>'<li><span>'+esc(x.week)+' の週</span><b>'+(x.rank===null?'未掲載':x.rank+'位')+'</b></li>').join('')+'</ul>':'<p>比較可能な週間履歴はまだありません。</p>')+'</section></div>';
 $('detailDialog').showModal();
}
function renderMethod(){ $('methodSources').innerHTML=C.IDS.map(id=>{const s=C.SOURCES[id];return '<div class="method-source"><div><strong><span class="source-dot" style="display:inline-block;--dot:'+s.color+'"></span> '+esc(s.name)+'</strong><p>'+esc(s.desc)+'</p><a class="source-link" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">公式情報 ↗</a></div><span class="weight">'+s.weight+'%</span></div>';}).join('');}
function render(){renderWeek();renderTabs();renderChart();setURL();}
$('tabs').addEventListener('keydown',e=>{const btn=e.target.closest('[data-source]');if(!btn)return;const all=['overall',...C.IDS];let i=all.indexOf(btn.dataset.source);if(e.key==='ArrowRight')i=(i+1)%all.length;else if(e.key==='ArrowLeft')i=(i+all.length-1)%all.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=all.length-1;else return;e.preventDefault();setSource(all[i]);$('tab-'+all[i]).focus();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.source){setSource(b.dataset.source);if(b.getAttribute('role')==='tab')$('tab-'+selectedSource).focus();return;}if(b.dataset.song){openDetail(b.dataset.song);return;}if(b.hasAttribute('data-demo'))setMode(true);if(b.classList.contains('close'))b.closest('dialog').close();});
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.jacket'))e.target.remove();},true);
$('weekSelect').addEventListener('change',()=>{selectedWeek=$('weekSelect').value;render();});for(const [id,delta] of [['prevWeek',1],['nextWeek',-1]])$(id).addEventListener('click',()=>{const c=currentChoices();selectedWeek=c[c.indexOf(selectedWeek)+delta]||selectedWeek;render();});
$('songSearch').addEventListener('input',renderRows);$('catalogSearch').addEventListener('input',()=>{catalogLimit=12;renderCatalog();});$('catalogMore').addEventListener('click',()=>{catalogLimit+=12;renderCatalog();});$('demoBtn').addEventListener('click',()=>setMode(true));$('exitDemo').addEventListener('click',()=>setMode(false));$('methodBtn').addEventListener('click',()=>$('methodDialog').showModal());for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
renderMethod();render();renderCatalog();
})();
