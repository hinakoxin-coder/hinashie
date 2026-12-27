/* Shared adapter: derive upcoming setlist events from the canonical news/schedule feed.
   Do not duplicate event dates, venues or lineup here. */
window.SETLIST_EVENT_REGISTRY = (() => {
 const rows=window.HATSUBOSHI_INFO||[];
 const seen=new Set();
 const events=rows.filter(x=>x.category==='ライブ'&&x.eventDate&&x.eventLabel&&/^学園アイドルマスター\s/.test(x.title||'')&&/学マス公式|アイドルマスター公式/.test(x.source||''))
  .map(x=>{
   const day=(x.eventLabel.match(/DAY\s*[12]/i)||[])[0]||'';
   const series=x.eventLabel.replace(/\s*DAY\s*[12].*$/i,'').trim();
   const id='upcoming:'+x.eventDate+':'+series.replace(/\W+/g,'-').toLowerCase()+':'+day.replace(/\s+/g,'').toLowerCase();
   return {id,title:'学園アイドルマスター '+x.eventLabel,date:x.eventDate,venue:(x.eventDetail||'').split('・')[0],castIds:x.castIds||[],sourceUrl:x.url||'',series,day};
  }).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;})
  .filter(x=>{const cutoff=new Date();cutoff.setFullYear(cutoff.getFullYear()-1);return x.date>=cutoff.toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});})
  .sort((a,b)=>a.date.localeCompare(b.date));
 return {events};
})();
