(()=>{
'use strict';
const data=Array.isArray(window.HATSUBOSHI_INFO)?window.HATSUBOSHI_INFO:[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{const u=new URL(s,document.baseURI);return u.protocol==='https:'?esc(u.href):'#'}catch(_){return '#'}};
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const events=data.filter(x=>datePattern.test(x.eventDate||'')).filter(x=>!x.eventEndDate||(datePattern.test(x.eventEndDate)&&x.eventEndDate>=x.eventDate));
const eventEnd=x=>x.eventEndDate||x.eventDate;
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const formatDate=s=>String(s).replaceAll('-','.');
const info=document.querySelector('[data-info-list]');
if(info){const items=[...data].sort((a,b)=>(b.date||'').localeCompare(a.date||''));const visible=document.body.classList.contains('home-page')?items.slice(0,4):items;info.innerHTML=visible.length?visible.map(x=>`<a class="news-row" href="${safeUrl(x.url)}" ${/^https?:\/\//i.test(x.url)?'target="_blank" rel="noopener noreferrer"':''}><span class="news-date">${esc(x.date).replaceAll('-','.')}</span><span class="news-tag">${esc(x.category)}</span><span class="news-title">${esc(x.title)}</span><span class="news-arrow">↗</span></a>`).join(''):'<p class="feed-empty">お知らせを確認中です。</p>'}
function rangeLabel(x){const start=`${formatDate(x.eventDate)}${x.eventTime?' '+x.eventTime:''}`;return x.eventEndDate?`${start} 〜 ${formatDate(x.eventEndDate)}${x.eventEndTime?' '+x.eventEndTime:''}`:start}
function eventCard(x,compact=false){return `<a class="event-row${compact?' is-compact':''}" href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer"><span class="event-date"><small>${esc(x.eventDate.slice(0,4))}</small><b>${esc(x.eventDate.slice(5).replace('-','.'))}</b></span><span class="event-copy"><span class="news-tag">${esc(x.category||'予定')}</span><strong>${esc(x.eventLabel||x.title)}</strong><small>${esc(rangeLabel(x))}</small>${x.eventDetail?`<small>${esc(x.eventDetail)}</small>`:''}</span><span class="news-arrow">↗</span></a>`}
const schedule=document.querySelector('[data-event-list]');
if(schedule){const list=events.filter(x=>eventEnd(x)>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)||(a.eventTime||'').localeCompare(b.eventTime||''));schedule.innerHTML=list.length?list.map(x=>eventCard(x)).join(''):'<p class="feed-empty">掲載中の予定はありません。</p>'}
const calendar=document.querySelector('[data-calendar]');
if(!calendar)return;
let year=Number(today.slice(0,4)),month=Number(today.slice(5,7))-1,selected=today;
const dateKey=(y,m,d)=>`${String(y).padStart(4,'0')}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const belongs=(x,key)=>x.eventDate<=key&&key<=eventEnd(x);
function render(){
 const first=new Date(Date.UTC(year,month,1)).getUTCDay(), days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 const monthStart=dateKey(year,month,1),monthEnd=dateKey(year,month,days);
 const count=events.filter(x=>x.eventDate<=monthEnd&&eventEnd(x)>=monthStart).length;
 let cells=Array.from({length:first},()=>'<span class="calendar-blank" aria-hidden="true"></span>').join('');
 for(let day=1;day<=days;day++){
  const key=dateKey(year,month,day), matched=events.filter(x=>belongs(x,key)),isSelected=key===selected,isToday=key===today;
  cells+=`<button type="button" class="calendar-day${isSelected?' is-selected':''}${isToday?' is-today':''}${matched.length?' has-events':''}" data-date="${key}" aria-pressed="${isSelected}" aria-label="${year}年${month+1}月${day}日${matched.length?'、予定'+matched.length+'件':''}${isToday?'、今日':''}"><span>${day}</span>${matched.length?`<i aria-hidden="true"></i><small>${matched.length}件</small>`:''}</button>`;
 }
 const selectedEvents=events.filter(x=>belongs(x,selected)).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
 calendar.innerHTML=`<div class="calendar-card"><div class="calendar-bar"><div class="calendar-title"><span>CALENDAR</span><h3>${year}<em>.</em>${String(month+1).padStart(2,'0')}</h3><p>${count?`今月 ${count} 件の予定`:'今月の予定はありません'}</p></div><div class="calendar-controls"><button type="button" data-calendar-prev aria-label="前の月">‹</button><button type="button" class="calendar-today" data-calendar-today>今日</button><button type="button" data-calendar-next aria-label="次の月">›</button></div></div><div class="calendar-week" aria-hidden="true"><span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span></div><div class="calendar-grid">${cells}</div><div class="calendar-selected" aria-live="polite"><div class="calendar-selected-head"><h4>${esc(formatDate(selected))}</h4><span>${selectedEvents.length} EVENTS</span></div><div>${selectedEvents.length?selectedEvents.map(x=>eventCard(x,true)).join(''):'<p class="calendar-empty">この日の予定はありません</p>'}</div></div></div>`;
}
calendar.addEventListener('click',e=>{
 const date=e.target.closest('[data-date]');if(date){selected=date.dataset.date;render();calendar.querySelector(`[data-date="${selected}"]`)?.focus();return}
 const previous=e.target.closest('[data-calendar-prev]'),next=e.target.closest('[data-calendar-next]'),goToday=e.target.closest('[data-calendar-today]');if(!previous&&!next&&!goToday)return;
 if(goToday){year=Number(today.slice(0,4));month=Number(today.slice(5,7))-1;selected=today}else{const d=new Date(Date.UTC(year,month+(previous?-1:1),1));year=d.getUTCFullYear();month=d.getUTCMonth();selected=dateKey(year,month,1)}
 render();calendar.querySelector(previous?'[data-calendar-prev]':next?'[data-calendar-next]':'[data-calendar-today]')?.focus();
});
render();
})();
