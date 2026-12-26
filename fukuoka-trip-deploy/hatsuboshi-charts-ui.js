(() => {
'use strict';
const C=window.HATSUBOSHI_CHART_CORE, D=window.HATSUBOSHI_CHART_DATA;
const $=id=>document.getElementById(id);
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
const archiveMembers=Object.entries(window.IDOL_ICON_DATA||{}).map(([name,m])=>({id:m.id,name,image:m.url}));
const extraMembers=[
 {id:'kanae',name:'氷渡香名江',image:'tier-assets/idol-kanae.png'}
];
const members=[...archiveMembers,...extraMembers.filter(m=>!archiveMembers.some(a=>a.id===m.id))];
const groupNames=archiveMembers.map(m=>m.name);
const selectedMembers=new Set();let selectedType='all';
let selectedSource=['overall',...C.IDS].includes(params.get('source'))?params.get('source'):'overall', selectedWeek=params.get('week')||'', selectedView=params.get('view')==='idols'?'idols':'songs', catalogLimit=12;
const realWeeks=Array.isArray(D?.weeks)?D.weeks.filter(w=>C.isMonday(w.week)):[];
// Officially listed songs not in the shared catalogue still remain visible.
for(const w of realWeeks)for(const record of C.IDS.map(id=>w.sources?.[id]).filter(Boolean))if(record.kind==='reference')for(const row of C.normalized(record))if(!songs.has(row.id)){
 const item={id:row.id,title:row.title,artist:'初星学園（楽曲マスター未登録）',compose:''};
 songs.set(item.id,item);catalog.push(item);
}
const weeks=()=>realWeeks;
function currentChoices(){const now=C.weekFor(), first=[...weeks().map(w=>w.week),now].sort()[0],list=[];for(let w=now;w>=first;w=C.shift(w,-7))list.push(w);return list;}
const current=()=>weeks().find(w=>w.week===selectedWeek)||{week:selectedWeek,sources:{}};
function setURL(){try{const url=new URL(location.href);url.searchParams.set('source',selectedSource);url.searchParams.set('week',selectedWeek);url.searchParams.delete('demo');if(selectedView==='idols')url.searchParams.set('view','idols');else url.searchParams.delete('view');history.replaceState(null,'',url);}catch{}}
function setSource(id){selectedSource=id;render();}
function jacket(s){let img=safeImage(s.image);
 return '<span class="jacket" aria-hidden="true">♪'+(img?'<img loading="lazy" decoding="async" alt="" src="'+esc(img)+'">':'')+'</span>';}
function track(s){return '<button type="button" class="track-button" data-song="'+esc(s.id)+'">'+jacket(s)+'<span class="track-text"><span class="track-title">'+esc(s.title)+'</span><span class="track-artist">'+esc(s.artist)+'</span></span></button>';}
function renderTabs(){const all=['overall',...C.IDS];$('tabs').innerHTML=all.map(id=>'<button type="button" role="tab" id="tab-'+id+'" aria-controls="chartPanel" aria-selected="'+(selectedSource===id)+'" tabindex="'+(selectedSource===id?0:-1)+'" class="tab" data-source="'+id+'"><span class="source-dot" style="--dot:'+(id==='overall'?'#edbf73':C.SOURCES[id].color)+'"></span>'+esc(sourceName(id))+'</button>').join('');$('chartPanel').setAttribute('aria-labelledby','tab-'+selectedSource);}
function renderWeek(){const choices=currentChoices();if(!choices.includes(selectedWeek))selectedWeek=realWeeks.map(w=>w.week).filter(w=>choices.includes(w)).sort().at(-1)||choices[0];const i=choices.indexOf(selectedWeek);$('weekSelect').innerHTML=choices.map(w=>'<option value="'+w+'" '+(w===selectedWeek?'selected':'')+'>'+range(w)+' / '+w.slice(0,4)+'</option>').join('');$('prevWeek').disabled=i===choices.length-1;$('nextWeek').disabled=i===0;const n=C.weekNumber(selectedWeek);$('editionYear').textContent=n.year;$('editionNum').textContent='W'+String(n.num).padStart(2,'0');$('editionDate').textContent=formatDate(selectedWeek)+' – '+shortDate(C.shift(selectedWeek,6));}
function movement(s){if(s.newEntry)return '<span class="movement new">NEW</span>';if(s.change===null)return '<span class="movement unknown">—</span>';if(s.change>0)return '<span class="movement up">▲ '+s.change+'</span>';if(s.change<0)return '<span class="movement down">▼ '+Math.abs(s.change)+'</span>';return '<span class="movement flat">— 0</span>';}
function value(row,id,record){if(id==='overall')return row.value.toFixed(2);return '<span>'+row.rank+'<small>'+(record?.display==='order'?'番目':'位')+'</small></span>';}
function matchesFilter(song){return C.matchesFilters(song,[...selectedMembers],selectedType==='allSongs'?'all-song':selectedType,groupNames);}
function filtered(rows){return rows.filter(r=>matchesFilter(byTitle(r)));}
function renderFilters(){
 const selected=selectedMembers.size;
 $('memberFilters').innerHTML='<button type="button" data-member="all" class="'+(!selected?'active':'')+'" aria-pressed="'+(!selected)+'"><span class="filter-all">ALL</span>指定なし</button>'+members.map(m=>'<button type="button" data-member="'+esc(m.id)+'" class="'+(selectedMembers.has(m.name)?'active':'')+'" aria-pressed="'+selectedMembers.has(m.name)+'"><img src="'+esc(m.image)+'" alt="" loading="lazy"><span>'+esc(m.name)+'</span></button>').join('');
 $('typeFilters').innerHTML=[['all','すべて'],['solo','ソロ'],['unit','ユニット'],['all-song','全体曲'],['other','その他']].map(([v,label])=>'<button type="button" data-type="'+v+'" class="'+((selectedType===v||(selectedType==='allSongs'&&v==='all-song'))?'active':'')+'" aria-pressed="'+(selectedType===v||(selectedType==='allSongs'&&v==='all-song'))+'">'+label+'</button>').join('');
 $('filterReset').disabled=!selected&&selectedType==='all';
}
function renderRows(){
 const w=current(), rows=C.rowsFor(w,selectedSource), source=w.sources?.[selectedSource], isReference=source?.kind==='reference'||(selectedSource==='overall'&&C.overallMode(w)==='reference'), visible=filtered(rows);
 $('tableWrap').classList.toggle('rank-only',['apple','joysound','dam'].includes(selectedSource));$('tableWrap').classList.toggle('reference-only',isReference);$('rankHeader').textContent=source?.display==='order'?'掲載順':'順位';
 $('tableCount').textContent=visible.length+' / '+rows.length+' 曲'+(source?.listingComplete?' · 元'+source.listedCount+'件'+(source.duplicateCount?'（重複'+source.duplicateCount+'件除外）':''):'')+(isReference?(source?.display==='order'?' · 参考掲載順':selectedSource==='overall'?' · 参考総合':' · 参考順位'):'');$('metricHeader').textContent=selectedSource==='overall'?'スコア':source?.display==='order'?'掲載順':C.SOURCES[selectedSource].metric;
 $('chartRows').innerHTML=visible.map(r=>{const s=byTitle(r), st=C.stats(weeks(),selectedWeek,selectedSource,r);return '<tr><td class="rank '+(r.rank===1?'first':'')+'">'+String(r.rank).padStart(2,'0')+'</td><td class="change-cell">'+movement(st)+'</td><td>'+track(s)+'</td><td class="metric">'+value(r,selectedSource,source)+'</td><td class="peak">'+(st.best??'—')+'</td><td class="weeks">'+(st.weeks??'—')+'</td><td class="arrow"><button type="button" data-song="'+esc(s.id)+'" aria-label="'+esc(s.title)+'の詳細">›</button></td></tr>';}).join('');
 $('emptySearch').hidden=visible.length>0;
}
function statusChip(label,cl=''){return '<span class="status-tag '+cl+'">'+esc(label)+'</span>';}
function renderChart(){
 const w=current(), source=w.sources?.[selectedSource], rows=C.rowsFor(w,selectedSource), mode=C.overallMode(w), ready=C.IDS.filter(id=>C.eligible(w.sources?.[id])).length;
 $('chartTitle').textContent=sourceName(selectedSource)+(selectedSource==='overall'?'チャート':' ランキング');
 $('chartCaption').textContent=selectedSource==='overall'?mode==='reference'?'各サービスの掲載順を組み合わせた参考ランキング（週間再生数ではありません）':'2つの指標を組み合わせた独自の人気ランキング':C.SOURCES[selectedSource].desc;
 $('sourceStatus').innerHTML=selectedSource==='overall'?(mode==='reference'&&rows.length?statusChip('参考総合・暫定','reference-tag')+'<span>'+esc(w.sources.apple.observedDate)+' 確認</span>':statusChip('週間データ '+ready+' / '+C.IDS.length,ready===C.IDS.length&&rows.length?'ok':'')+statusChip(ready===C.IDS.length&&rows.length?'集計済み':'集計準備中')):source?statusChip(source.kind==='reference'?(source.display==='order'?'参考掲載順':'参考順位'):source.kind==='baseline'?'初回計測':'取得済み',source.kind==='weekly'?'ok':'reference-tag')+'<span>'+esc(source.observedDate)+' 確認</span>':statusChip('未取得');
 if(source?.listingComplete)$('sourceStatus').innerHTML+=statusChip('全掲載確認','ok');else if(source?.observedViewOnly)$('sourceStatus').innerHTML+=statusChip('表示された100曲','reference-tag');
 const link=$('officialLink');link.hidden=!safeUrl(source?.url);if(!link.hidden)link.href=source.url;
 if(source?.kind==='reference')$('chartCaption').textContent=source.coverage;
 const showTable=rows.length>0;
 $('pending').hidden=showTable;$('tableToolbar').hidden=!showTable;$('tableWrap').hidden=!showTable;$('tableFootnote').hidden=!showTable;
 if(showTable){
   renderRows();
   $('tableFootnote').innerHTML=selectedSource==='overall'?mode==='reference'?'いずれかの一覧に掲載された曲が対象。Apple Musicの表示100曲外は順位不明として一律0点、JOYSOUND一覧にない曲も0点として暫定計算します。0点は実際の順位を示しません。各サービスの点数を均等平均した参考値です。':'全2指標に掲載された楽曲のみ対象。未取得・未掲載の楽曲は加算しません。':esc(source.listingComplete?'公式掲載順を保持しているため、重複の除外箇所では番号が飛びます。確認時点の参考情報です。':source.coverage)+(safeUrl(source.url)?' · <a class="source-link" href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">出典 ↗</a>':'');
 }else{
   const title=selectedSource==='overall'?'総合チャートは集計準備中':source?.kind==='baseline'?'初回の計測を保存済み':'この週のデータはまだありません';
   const desc=selectedSource==='overall'?'同じ確認日の2サービスの一覧がそろうと参考総合を表示します。取得済みの個別指標は各タブで確認できます。':source?.kind==='baseline'?'次回の同一音源の観測値との差分から週間再生増分を算出します。':C.SOURCES[selectedSource].desc;
   $('pending').innerHTML='<div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div>';
 }
 const refs=['joysound','apple'].map(id=>({id,record:w.sources?.[id],row:C.normalized(w.sources?.[id])[0]})).filter(x=>x.record?.kind==='reference'&&x.row);
 $('reference').hidden=selectedSource!=='overall'||showTable||!refs.length;
 if(!$('reference').hidden)$('reference').innerHTML='<div class="reference-head"><h3>取得済みの参考データ</h3></div><div class="reference-grid">'+refs.map(x=>'<div class="reference-block"><button class="reference-source" type="button" data-source="'+x.id+'"><span class="source-dot" style="--dot:'+C.SOURCES[x.id].color+'"></span>'+esc(sourceName(x.id))+'<span class="go">全'+x.record.rows.length+'曲 ›</span></button><div class="reference-item"><b>'+String(x.row.rank).padStart(2,'0')+'</b>'+track(byTitle(x.row))+'</div></div>').join('')+'</div><p class="footnote">公式ページでの取得時点の表示。更新時刻・集計期間は未確認。総合集計には使用していません。</p>';
}
function renderCatalog(){const matches=catalog.filter(song=>matchesFilter(song));
 $('catalogCaption').textContent='登録 '+catalog.length+' 曲 · '+matches.length+' 曲表示対象';const display=matches.slice(0,catalogLimit);
 $('catalogList').innerHTML=display.length?display.map(s=>'<div class="catalog-item">'+track(s)+'</div>').join(''):'<div class="catalog-none">一致する楽曲はありません。</div>';$('catalogMore').hidden=matches.length<=catalogLimit;}
function openDetail(id){const s=songs.get(id)||byTitle({id,title:id}),w=current();if(window.openSharedSongDialog){window.openSharedSongDialog(s.title,'ranking',selectedWeek);return;}
 const cells=['overall',...C.IDS].map(src=>{const row=C.rowsFor(w,src).find(r=>r.id===id), record=w.sources?.[src];const label=src==='overall'&&C.overallMode(w)==='reference'?'参考総合・暫定':record?.kind==='reference'?(record.display==='order'?'参考掲載順':'参考順位'):!record&&src!=='overall'?'未取得':row?'集計対象':'未掲載・未集計';
 return '<div class="detail-cell"><span>'+esc(sourceName(src))+'</span><strong>'+(!row?'—':src==='overall'?row.rank+'位 · '+row.value.toFixed(2):row.rank+(record?.display==='order'?'番目':'位'))+'</strong><small>'+esc(label)+'</small>'+(row?.sourceTitle&&C.key(row.sourceTitle)!==C.key(row.title)?'<small>掲載名：'+esc(row.sourceTitle)+'</small>':'')+'</div>';}).join('');
 const h=C.history(weeks(),selectedWeek,selectedSource,id);
 $('detailBody').innerHTML='<div class="dialog-content"><div class="detail-hero">'+jacket(s)+'<div><span class="detail-kicker">SONG CHART DETAILS</span><h2 id="detailTitle">'+esc(s.title)+'</h2><p>'+esc(s.artist)+'</p>'+(s.compose?'<p>作曲：'+esc(s.compose)+'</p>':'')+(safeUrl(s.streamUrl)?'<a href="'+esc(s.streamUrl)+'" target="_blank" rel="noopener noreferrer">配信情報 ↗</a>':'')+'</div></div><section class="detail-section"><h3>'+range(selectedWeek)+' の指標別結果'+'</h3><div class="detail-grid">'+cells+'</div></section><section class="detail-section"><h3>'+esc(sourceName(selectedSource))+'の週間推移</h3>'+(h.length?'<ul class="history-list">'+h.slice(-12).reverse().map(x=>'<li><span>'+esc(x.week)+' の週</span><b>'+(x.rank===null?'未掲載':x.rank+'位')+'</b></li>').join('')+'</ul>':'<p>比較可能な週間履歴はまだありません。</p>')+'</section></div>';
 $('detailDialog').showModal();
}
function renderMethod(){ $('methodSources').innerHTML=C.IDS.map(id=>{const s=C.SOURCES[id];return '<div class="method-source"><div><strong><span class="source-dot" style="display:inline-block;--dot:'+s.color+'"></span> '+esc(s.name)+'</strong><p>'+esc(s.desc)+'</p><a class="source-link" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">公式情報 ↗</a></div><span class="weight">均等</span></div>';}).join('');}
function render(){renderWeek();renderTabs();renderFilters();renderChart();$('songView').hidden=selectedView!=='songs';$('catalogView').hidden=true;$('idolView').hidden=selectedView!=='idols';if(selectedView==='idols')window.renderIdolRanking?.(selectedWeek);document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===selectedView)));setURL();}
$('tabs').addEventListener('keydown',e=>{const btn=e.target.closest('[data-source]');if(!btn)return;const all=['overall',...C.IDS];let i=all.indexOf(btn.dataset.source);if(e.key==='ArrowRight')i=(i+1)%all.length;else if(e.key==='ArrowLeft')i=(i+all.length-1)%all.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=all.length-1;else return;e.preventDefault();setSource(all[i]);$('tab-'+all[i]).focus();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.view){selectedView=b.dataset.view==='idols'?'idols':'songs';render();return;}if(b.dataset.member){if(b.dataset.member==='all')selectedMembers.clear();else{const m=members.find(x=>x.id===b.dataset.member);if(m){if(selectedMembers.has(m.name))selectedMembers.delete(m.name);else selectedMembers.add(m.name)}}catalogLimit=12;render();return;}if(b.dataset.type){selectedType=b.dataset.type==='all-song'?'allSongs':b.dataset.type;catalogLimit=12;render();return;}if(b.id==='filterReset'){selectedMembers.clear();selectedType='all';catalogLimit=12;render();return;}if(b.dataset.source){setSource(b.dataset.source);if(b.getAttribute('role')==='tab')$('tab-'+selectedSource).focus();return;}if(b.dataset.song){openDetail(b.dataset.song);return;}if(b.classList.contains('close'))b.closest('dialog').close();});
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.jacket'))e.target.remove();},true);
$('weekSelect').addEventListener('change',()=>{selectedWeek=$('weekSelect').value;render();});for(const [id,delta] of [['prevWeek',1],['nextWeek',-1]])$(id).addEventListener('click',()=>{const c=currentChoices();selectedWeek=c[c.indexOf(selectedWeek)+delta]||selectedWeek;render();});
$('catalogMore').addEventListener('click',()=>{catalogLimit+=12;renderCatalog();});$('methodBtn').addEventListener('click',()=>$('methodDialog').showModal());for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
const user=params.get('user');if(['hinako','shieba'].includes(user))$('homeLink').href='main.html?user='+user;
renderMethod();render();
})();
