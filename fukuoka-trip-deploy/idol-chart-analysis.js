(()=>{'use strict';
const C=window.HATSUBOSHI_CHART_CORE,D=window.HATSUBOSHI_CHART_DATA, icons=window.IDOL_ICON_DATA||{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const members=[...Object.entries(icons).map(([name,m])=>({name,image:m.url})),{name:'氷渡香名江',image:'tier-assets/idol-kanae.png'}];
const cat=C.catalog(window.ARCHIVE_SONG_META?.songs||[],window.SETLIST_SOURCE?.songs||[]),songs=new Map(cat.map(s=>[s.id,s]));
const weeks=(D.weeks||[]).filter(w=>C.overallMode(w)==='reference'||C.overallMode(w)==='weekly').sort((a,b)=>b.week.localeCompare(a.week));
function renderIdolRanking(selectedWeek){
const week=selectedWeek?(D.weeks||[]).find(w=>w.week===selectedWeek):weeks[0], data=week?C.rowsFor(week,'overall'):[];
const joy=week?C.rowsFor(week,'joysound'):[],apple=week?C.rowsFor(week,'apple'):[];
const find=(a,id)=>a.find(r=>r.id===id);
document.getElementById('date').textContent=week?.sources?.apple?.observedDate?week.sources.apple.observedDate+' 確認':'データ未取得';
const results=members.map((m,index)=>{
 const rows=data.filter(r=>{const s=songs.get(r.id);return s&&C.songType(s)==='solo'&&C.matchesFilters(s,[m.name],'solo',[])}).sort((a,b)=>b.value-a.value);
 const score=rows.length?rows.reduce((sum,x)=>sum+x.value,0)/rows.length:null,top=rows[0],j=top&&find(joy,top.id),a=top&&find(apple,top.id);
 return {m,rows,score,top,j,a,index};
}).sort((x,y)=>x.score===null?y.score===null?x.index-y.index:1:y.score===null?-1:Number(y.score.toFixed(1))-Number(x.score.toFixed(1))||x.index-y.index);
let last=null,rank=0;
document.getElementById('cards').innerHTML=results.map(({m,rows,score,top,j,a},index)=>{
 const shown=score===null?null:Number(score.toFixed(1));if(shown!==null&&shown!==last){rank=index+1;last=shown;}
 return '<article class="idol-card" data-rank="'+(shown===null?'':rank)+'"><header><span class="idol-rank">'+(shown===null?'—':String(rank).padStart(2,'0'))+'</span><img src="'+esc(m.image)+'" alt="" loading="lazy"><div><small>SOLO SONG ANALYSIS</small><h3>'+esc(m.name)+'</h3></div><div class="idol-score">'+(score===null?'—':score.toFixed(1))+'<small>平均スコア</small></div></header><div class="idol-reason">'+(top?'<b>評価の根拠</b><p>対象ソロ曲 '+rows.length+'曲の平均。最も高い曲は <strong>'+esc(top.title)+'</strong>（総合 '+top.rank+'位）。</p><div class="idol-metrics"><span>Apple Music <b>'+(a?a.rank+'番目':'100曲外・0点')+'</b></span><span>JOYSOUND <b>'+(j?j.rank+'位':'掲載なし・0点')+'</b></span></div>':'<b>データが足りません</b><p>両サービスの一覧に対象ソロ曲がありません。</p>')+'</div></article>';
}).join('');
}
window.renderIdolRanking=renderIdolRanking;
renderIdolRanking(new URLSearchParams(location.search).get('week')||'');
})();
