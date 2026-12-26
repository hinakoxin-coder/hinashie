(()=>{'use strict';
const C=window.HATSUBOSHI_CHART_CORE,D=window.HATSUBOSHI_CHART_DATA, icons=window.IDOL_ICON_DATA||{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const members=[...Object.entries(icons).map(([name,m])=>({name,image:m.url})),{name:'氷渡香名江',image:'tier-assets/idol-kanae.png'}];
const cat=C.catalog(window.ARCHIVE_SONG_META?.songs||[],window.SETLIST_SOURCE?.songs||[]),songs=new Map(cat.map(s=>[s.id,s]));
const weeks=(D.weeks||[]).filter(w=>C.overallMode(w)==='reference'||C.overallMode(w)==='weekly').sort((a,b)=>b.week.localeCompare(a.week));
const week=weeks[0], data=week?C.rowsFor(week,'overall'):[];
const joy=week?C.rowsFor(week,'joysound'):[],apple=week?C.rowsFor(week,'apple'):[];
const find=(a,id)=>a.find(r=>r.id===id);
document.getElementById('date').textContent=week?week.sources.apple.observedDate+' 確認':'データ未取得';
document.getElementById('cards').innerHTML=members.map(m=>{
 const rows=data.filter(r=>{const s=songs.get(r.id);return s&&C.songType(s)==='solo'&&C.matchesFilters(s,[m.name],'solo',[])}).sort((a,b)=>b.value-a.value);
 const score=rows.length?rows.reduce((sum,x)=>sum+x.value,0)/rows.length:null,top=rows[0],j=top&&find(joy,top.id),a=top&&find(apple,top.id);
 return '<article class="idol-card"><header><img src="'+esc(m.image)+'" alt="" loading="lazy"><div><small>SOLO SONG ANALYSIS</small><h3>'+esc(m.name)+'</h3></div><div class="idol-score">'+(score===null?'—':score.toFixed(1))+'<small>平均スコア</small></div></header><div class="idol-reason">'+(top?'<b>評価の根拠</b><p>対象ソロ曲 '+rows.length+'曲の平均。最も高い曲は <strong>'+esc(top.title)+'</strong>（総合 '+top.rank+'位）。</p><div class="idol-metrics"><span>Apple Music <b>'+a.rank+'番目</b></span><span>JOYSOUND <b>'+j.rank+'位</b></span></div>':'<b>データが足りません</b><p>両サービスで確認できるソロ曲がありません。</p>')+'</div></article>';
}).join('');
})();
