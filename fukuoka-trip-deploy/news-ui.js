(()=>{
'use strict';
const data=Array.isArray(window.HATSUBOSHI_INFO)?window.HATSUBOSHI_INFO:[];
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{const u=new URL(s);return ['https:'].includes(u.protocol)?esc(u.href):'#'}catch(_){return '#'}};
const info=document.querySelector('[data-info-list]');
if(info){const items=document.body.classList.contains('home-page')?data.slice(0,4):data;info.innerHTML=items.length?items.map(x=>`<a class="news-row" href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer"><span class="news-date">${esc(x.date).replaceAll('-','.')}</span><span class="news-tag">${esc(x.category)}</span><span class="news-title">${esc(x.title)}</span><span class="news-arrow">↗</span></a>`).join(''):'<p class="feed-empty">お知らせを確認中です。</p>'}
const schedule=document.querySelector('[data-event-list]');
if(schedule){const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const list=data.filter(x=>x.eventDate&&x.eventDate>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));schedule.innerHTML=list.length?list.map(x=>`<a class="event-row" href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer"><span class="event-date"><small>${esc(x.eventDate.slice(0,4))}</small><b>${esc(x.eventDate.slice(5).replace('-','.'))}</b></span><span><span class="news-tag">${esc(x.category)}</span><strong>${esc(x.eventLabel)}</strong><small>${esc(x.eventTime)}　${esc(x.eventDetail)}</small></span><span class="news-arrow">↗</span></a>`).join(''):'<p class="feed-empty">掲載中の予定はありません。</p>'}
})();
